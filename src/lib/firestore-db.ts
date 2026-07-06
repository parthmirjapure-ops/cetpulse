import { adminDb } from "@/lib/firebase-admin";
import { db } from "@/db/index";
import { users, studyLogs, revisionItems, mockTests, distractionLogs, syllabusProgress, customFlashcards, chapterNotes, plannerSessions } from "@/db/schema";
import { eq, desc, asc, sql } from "drizzle-orm";

let isFirestoreAvailable: boolean | null = null;

async function checkFirestore(): Promise<boolean> {
  if (!adminDb) return false;
  if (isFirestoreAvailable !== null) return isFirestoreAvailable;

  try {
    // Quick test ping
    await adminDb.collection("_health").doc("ping").get();
    isFirestoreAvailable = true;
    return true;
  } catch (err: any) {
    console.warn("Firestore not available (yet):", err.message || err);
    isFirestoreAvailable = false;
    return false;
  }
}

// -------------------------------------------------------------
// USERS
// -------------------------------------------------------------
export async function getAllUsersFromStore() {
  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try {
      const snap = await adminDb.collection("users").get();
      if (!snap.empty) {
        return snap.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
      }
    } catch (e) {
      console.error("Firestore error in getAllUsers:", e);
    }
  }
  // Fallback to PostgreSQL
  return await db.select().from(users).orderBy(desc(users.createdAt));
}

export async function getUserByIdFromStore(id: string) {
  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try {
      const doc = await adminDb.collection("users").doc(id).get();
      if (doc.exists) {
        return { id: doc.id, ...doc.data() };
      }
    } catch (e) {
      console.error("Firestore error in getUserById:", e);
    }
  }
  // Fallback to PostgreSQL
  const res = await db.select().from(users).where(eq(users.id, id));
  return res[0] || null;
}

export async function upsertUserInStore(userData: any) {
  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try {
      await adminDb.collection("users").doc(userData.id).set(userData, { merge: true });
    } catch (e) {
      console.error("Firestore error in upsertUser:", e);
    }
  }
  // Always keep PostgreSQL in sync
  const existing = await db.select().from(users).where(eq(users.id, userData.id));
  if (existing.length > 0) {
    await db.update(users).set(userData).where(eq(users.id, userData.id));
  } else {
    await db.insert(users).values(userData);
  }
  return userData;
}

// -------------------------------------------------------------
// STUDY LOGS
// -------------------------------------------------------------
export async function getStudyLogsFromStore(userId: string) {
  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try {
      const snap = await adminDb
        .collection("studyLogs")
        .where("userId", "==", userId)
        .get();
      if (!snap.empty) {
        const list = snap.docs.map((d: any) => ({ id: d.id, ...d.data() }));
        return list.sort((a: any, b: any) => (b.date || "").localeCompare(a.date || ""));
      }
    } catch (e) {
      console.error("Firestore error in getStudyLogs:", e);
    }
  }
  return await db
    .select()
    .from(studyLogs)
    .where(eq(studyLogs.userId, userId))
    .orderBy(desc(studyLogs.date), desc(studyLogs.createdAt));
}

export async function addStudyLogToStore(data: any) {
  const useFs = await checkFirestore();
  
  // Also save to Postgres for serial ID compatibility
  const [inserted] = await db.insert(studyLogs).values(data).returning();

  // Increment total study hours
  const hoursAdded = Number(data.durationMinutes) / 60;
  await db
    .update(users)
    .set({ totalStudyHours: sql`${users.totalStudyHours} + ${hoursAdded}` })
    .where(eq(users.id, data.userId));

  if (useFs && adminDb) {
    try {
      await adminDb.collection("studyLogs").doc(String(inserted.id)).set({
        ...inserted,
        id: String(inserted.id),
      });
      // Update user in Firestore
      const userDoc = await adminDb.collection("users").doc(data.userId).get();
      if (userDoc.exists) {
        const curHours = userDoc.data()?.totalStudyHours || 0;
        await adminDb.collection("users").doc(data.userId).update({
          totalStudyHours: curHours + hoursAdded,
        });
      }
    } catch (e) {
      console.error("Firestore error in addStudyLog:", e);
    }
  }

  return inserted;
}

export async function updateStudyLogInStore(id: number, updateData: any) {
  const existing = await db.select().from(studyLogs).where(eq(studyLogs.id, id));
  if (!existing.length) {
    throw new Error("Study log not found");
  }

  const oldMinutes = existing[0].durationMinutes;
  const newMinutes = updateData.durationMinutes !== undefined ? Number(updateData.durationMinutes) : oldMinutes;
  const diffHours = (newMinutes - oldMinutes) / 60;

  await db.update(studyLogs).set(updateData).where(eq(studyLogs.id, id));

  if (diffHours !== 0) {
    await db
      .update(users)
      .set({ totalStudyHours: sql`${users.totalStudyHours} + ${diffHours}` })
      .where(eq(users.id, existing[0].userId));
  }

  const [updated] = await db.select().from(studyLogs).where(eq(studyLogs.id, id));

  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try {
      await adminDb.collection("studyLogs").doc(String(id)).set({ ...updateData, id: String(id) }, { merge: true });
    } catch (e) {
      console.error("Firestore error in updateStudyLog:", e);
    }
  }

  return updated;
}

export async function deleteStudyLogFromStore(id: number, userId: string) {
  const existing = await db.select().from(studyLogs).where(eq(studyLogs.id, id));
  if (existing.length > 0) {
    const hoursToRemove = existing[0].durationMinutes / 60;
    await db.delete(studyLogs).where(eq(studyLogs.id, id));
    await db
      .update(users)
      .set({ totalStudyHours: sql`GREATEST(0, ${users.totalStudyHours} - ${hoursToRemove})` })
      .where(eq(users.id, userId));
  }

  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try {
      await adminDb.collection("studyLogs").doc(String(id)).delete();
    } catch (e) {
      console.error("Firestore error in deleteStudyLog:", e);
    }
  }
}

// -------------------------------------------------------------
// SPACED REPETITION REVISION ITEMS
// -------------------------------------------------------------
export async function getRevisionsFromStore(userId: string) {
  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try {
      const snap = await adminDb
        .collection("revisionItems")
        .where("userId", "==", userId)
        .get();
      if (!snap.empty) {
        const list = snap.docs.map((d: any) => ({ id: d.id, ...d.data() }));
        return list.sort((a: any, b: any) => (a.nextRevisionDate || "").localeCompare(b.nextRevisionDate || ""));
      }
    } catch (e) {
      console.error("Firestore error in getRevisions:", e);
    }
  }
  return await db
    .select()
    .from(revisionItems)
    .where(eq(revisionItems.userId, userId))
    .orderBy(revisionItems.nextRevisionDate);
}

export async function addRevisionItemToStore(data: any) {
  const [inserted] = await db.insert(revisionItems).values(data).returning();

  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try {
      await adminDb.collection("revisionItems").doc(String(inserted.id)).set({
        ...inserted,
        id: String(inserted.id),
      });
    } catch (e) {
      console.error("Firestore error in addRevisionItem:", e);
    }
  }
  return inserted;
}

export async function updateRevisionItemInStore(id: number, updateData: any) {
  await db.update(revisionItems).set(updateData).where(eq(revisionItems.id, id));
  const [updated] = await db.select().from(revisionItems).where(eq(revisionItems.id, id));

  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try {
      await adminDb.collection("revisionItems").doc(String(id)).set(updateData, { merge: true });
    } catch (e) {
      console.error("Firestore error in updateRevisionItem:", e);
    }
  }
  return updated;
}

export async function deleteRevisionItemFromStore(id: number) {
  await db.delete(revisionItems).where(eq(revisionItems.id, id));

  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try {
      await adminDb.collection("revisionItems").doc(String(id)).delete();
    } catch (e) {
      console.error("Firestore error in deleteRevisionItem:", e);
    }
  }
}

// -------------------------------------------------------------
// MOCK TESTS
// -------------------------------------------------------------
export async function getMockTestsFromStore(userId: string) {
  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try {
      const snap = await adminDb
        .collection("mockTests")
        .where("userId", "==", userId)
        .get();
      if (!snap.empty) {
        const list = snap.docs.map((d: any) => ({ id: d.id, ...d.data() }));
        return list.sort((a: any, b: any) => (b.date || "").localeCompare(a.date || ""));
      }
    } catch (e) {
      console.error("Firestore error in getMockTests:", e);
    }
  }
  return await db
    .select()
    .from(mockTests)
    .where(eq(mockTests.userId, userId))
    .orderBy(desc(mockTests.date), desc(mockTests.createdAt));
}

export async function addMockTestToStore(data: any) {
  const [inserted] = await db.insert(mockTests).values(data).returning();

  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try {
      await adminDb.collection("mockTests").doc(String(inserted.id)).set({
        ...inserted,
        id: String(inserted.id),
      });
    } catch (e) {
      console.error("Firestore error in addMockTest:", e);
    }
  }
  return inserted;
}

export async function updateMockTestInStore(id: number, updateData: any) {
  await db.update(mockTests).set(updateData).where(eq(mockTests.id, id));
  const [updated] = await db.select().from(mockTests).where(eq(mockTests.id, id));

  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try {
      await adminDb.collection("mockTests").doc(String(id)).set(updateData, { merge: true });
    } catch (e) {
      console.error("Firestore error in updateMockTest:", e);
    }
  }
  return updated;
}

export async function deleteMockTestFromStore(id: number) {
  await db.delete(mockTests).where(eq(mockTests.id, id));

  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try {
      await adminDb.collection("mockTests").doc(String(id)).delete();
    } catch (e) {
      console.error("Firestore error in deleteMockTest:", e);
    }
  }
}

// -------------------------------------------------------------
// PHONE DETOX & DISTRACTION LOGS
// -------------------------------------------------------------
export async function getDistractionLogsFromStore(userId: string) {
  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try {
      const snap = await adminDb
        .collection("distractionLogs")
        .where("userId", "==", userId)
        .get();
      if (!snap.empty) {
        const list = snap.docs.map((d: any) => ({ id: d.id, ...d.data() }));
        return list.sort((a: any, b: any) => (b.date || "").localeCompare(a.date || ""));
      }
    } catch (e) {
      console.error("Firestore error in getDistractionLogs:", e);
    }
  }
  return await db
    .select()
    .from(distractionLogs)
    .where(eq(distractionLogs.userId, userId))
    .orderBy(desc(distractionLogs.date), desc(distractionLogs.createdAt));
}

export async function addDistractionLogToStore(data: any) {
  const [inserted] = await db.insert(distractionLogs).values(data).returning();

  if (data.status === "completed") {
    const hours = Number(data.lockedDurationMinutes) / 60;
    await db
      .update(users)
      .set({
        distractionLockHoursTotal: sql`${users.distractionLockHoursTotal} + ${hours}`,
        focusScore: sql`LEAST(100, ${users.focusScore} + 2)`,
      })
      .where(eq(users.id, data.userId));
  } else {
    await db
      .update(users)
      .set({
        focusScore: sql`GREATEST(0, ${users.focusScore} - 3)`,
      })
      .where(eq(users.id, data.userId));
  }

  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try {
      await adminDb.collection("distractionLogs").doc(String(inserted.id)).set({
        ...inserted,
        id: String(inserted.id),
      });
    } catch (e) {
      console.error("Firestore error in addDistractionLog:", e);
    }
  }

  return inserted;
}

export async function deleteDistractionLogFromStore(id: number) {
  await db.delete(distractionLogs).where(eq(distractionLogs.id, id));

  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try {
      await adminDb.collection("distractionLogs").doc(String(id)).delete();
    } catch (e) {
      console.error("Firestore error in deleteDistractionLog:", e);
    }
  }
}

// -------------------------------------------------------------
// SYLLABUS PROGRESS
// -------------------------------------------------------------
export async function getSyllabusProgressFromStore(userId: string) {
  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try {
      const snap = await adminDb
        .collection("syllabusProgress")
        .where("userId", "==", userId)
        .get();
      if (!snap.empty) {
        return snap.docs.map((d: any) => ({ id: d.id, ...d.data() }));
      }
    } catch (e) {
      console.error("Firestore error in getSyllabusProgress:", e);
    }
  }
  return await db
    .select()
    .from(syllabusProgress)
    .where(eq(syllabusProgress.userId, userId))
    .orderBy(asc(syllabusProgress.subject), asc(syllabusProgress.id));
}

export async function updateSyllabusProgressInStore(id: number, updateData: any) {
  await db.update(syllabusProgress).set(updateData).where(eq(syllabusProgress.id, id));
  const [updated] = await db.select().from(syllabusProgress).where(eq(syllabusProgress.id, id));

  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try {
      await adminDb.collection("syllabusProgress").doc(String(id)).set(updateData, { merge: true });
    } catch (e) {
      console.error("Firestore error in updateSyllabusProgress:", e);
    }
  }
  return updated;
}

// -------------------------------------------------------------
// CUSTOM FLASHCARDS (user-created)
// -------------------------------------------------------------
export async function getCustomFlashcardsFromStore(userId: string) {
  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try {
      const snap = await adminDb
        .collection("customFlashcards")
        .where("userId", "==", userId)
        .get();
      if (!snap.empty) {
        const list = snap.docs.map((d: any) => ({ id: d.id, ...d.data() }));
        return list.sort((a: any, b: any) => (b.createdAt?._seconds || 0) - (a.createdAt?._seconds || 0));
      }
    } catch (e) {
      console.error("Firestore error in getCustomFlashcards:", e);
    }
  }
  return await db
    .select()
    .from(customFlashcards)
    .where(eq(customFlashcards.userId, userId))
    .orderBy(desc(customFlashcards.createdAt));
}

export async function addCustomFlashcardToStore(data: any) {
  const [inserted] = await db.insert(customFlashcards).values(data).returning();

  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try {
      await adminDb.collection("customFlashcards").doc(String(inserted.id)).set({
        ...inserted,
        id: String(inserted.id),
      });
    } catch (e) {
      console.error("Firestore error in addCustomFlashcard:", e);
    }
  }
  return inserted;
}

export async function deleteCustomFlashcardFromStore(id: number) {
  await db.delete(customFlashcards).where(eq(customFlashcards.id, id));

  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try {
      await adminDb.collection("customFlashcards").doc(String(id)).delete();
    } catch (e) {
      console.error("Firestore error in deleteCustomFlashcard:", e);
    }
  }
}

// -------------------------------------------------------------
// CHAPTER NOTES (quick formula/note bank)
// -------------------------------------------------------------
export async function getChapterNotesFromStore(userId: string) {
  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try {
      const snap = await adminDb.collection("chapterNotes").where("userId", "==", userId).get();
      if (!snap.empty) {
        return snap.docs.map((d: any) => ({ id: d.id, ...d.data() }));
      }
    } catch (e) { console.error("Firestore error in getChapterNotes:", e); }
  }
  return db.select().from(chapterNotes).where(eq(chapterNotes.userId, userId)).orderBy(desc(chapterNotes.updatedAt));
}

export async function addChapterNoteToStore(data: any) {
  const [ins] = await db.insert(chapterNotes).values(data).returning();
  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try { await adminDb.collection("chapterNotes").doc(String(ins.id)).set({ ...ins, id: String(ins.id) }); }
    catch (e) { console.error(e); }
  }
  return ins;
}

export async function updateChapterNoteInStore(id: number, data: any) {
  await db.update(chapterNotes).set(data).where(eq(chapterNotes.id, id));
  const [upd] = await db.select().from(chapterNotes).where(eq(chapterNotes.id, id));
  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try { await adminDb.collection("chapterNotes").doc(String(id)).set(data, { merge: true }); }
    catch (e) { console.error(e); }
  }
  return upd;
}

export async function deleteChapterNoteFromStore(id: number) {
  await db.delete(chapterNotes).where(eq(chapterNotes.id, id));
  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try { await adminDb.collection("chapterNotes").doc(String(id)).delete(); }
    catch (e) { console.error(e); }
  }
}

// -------------------------------------------------------------
// DAILY PLANNER SESSIONS
// -------------------------------------------------------------
export async function getPlannerSessionsFromStore(userId: string, date?: string) {
  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try {
      let q = adminDb.collection("plannerSessions").where("userId", "==", userId) as any;
      if (date) q = q.where("date", "==", date);
      const snap = await q.get();
      if (!snap.empty) {
        return snap.docs.map((d: any) => ({ id: d.id, ...d.data() }));
      }
    } catch (e) { console.error(e); }
  }
  const rows = await db.select().from(plannerSessions).where(eq(plannerSessions.userId, userId)).orderBy(plannerSessions.date, plannerSessions.startTime);
  return date ? rows.filter((r) => r.date === date) : rows;
}

export async function addPlannerSessionToStore(data: any) {
  const [ins] = await db.insert(plannerSessions).values(data).returning();
  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try { await adminDb.collection("plannerSessions").doc(String(ins.id)).set({ ...ins, id: String(ins.id) }); }
    catch (e) { console.error(e); }
  }
  return ins;
}

export async function updatePlannerSessionInStore(id: number, data: any) {
  await db.update(plannerSessions).set(data).where(eq(plannerSessions.id, id));
  const [upd] = await db.select().from(plannerSessions).where(eq(plannerSessions.id, id));
  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try { await adminDb.collection("plannerSessions").doc(String(id)).set(data, { merge: true }); }
    catch (e) { console.error(e); }
  }
  return upd;
}

export async function deletePlannerSessionFromStore(id: number) {
  await db.delete(plannerSessions).where(eq(plannerSessions.id, id));
  const useFs = await checkFirestore();
  if (useFs && adminDb) {
    try { await adminDb.collection("plannerSessions").doc(String(id)).delete(); }
    catch (e) { console.error(e); }
  }
}
