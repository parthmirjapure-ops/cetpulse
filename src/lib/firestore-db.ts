import { adminDb } from "@/lib/firebase-admin";

function requireDb() {
  if (!adminDb) throw new Error("Firestore Admin is not configured. Check Firebase environment variables.");
  return adminDb;
}

function normalizeDoc(doc: any) {
  const data = doc.data() || {};
  return { id: doc.id, ...data };
}

async function getUserDocs(collectionName: string, userId: string) {
  const fs = requireDb();
  const snap = await fs.collection(collectionName).where("userId", "==", userId).get();
  return snap.docs.map(normalizeDoc);
}

async function deleteByUser(collectionName: string, userId: string) {
  const fs = requireDb();
  const snap = await fs.collection(collectionName).where("userId", "==", userId).get();
  if (snap.empty) return;
  const batch = fs.batch();
  snap.docs.forEach((doc: any) => batch.delete(doc.ref));
  await batch.commit();
}

// USERS
export async function getAllUsersFromStore() {
  const snap = await requireDb().collection("users").get();
  return snap.docs.map(normalizeDoc);
}

export async function getUserByIdFromStore(id: string) {
  const doc = await requireDb().collection("users").doc(id).get();
  return doc.exists ? normalizeDoc(doc) : null;
}

export async function upsertUserInStore(userData: any) {
  await requireDb().collection("users").doc(String(userData.id)).set(userData, { merge: true });
  return userData;
}

// STUDY LOGS
export async function getStudyLogsFromStore(userId: string) {
  const rows = await getUserDocs("studyLogs", userId);
  return rows.sort((a: any, b: any) => String(b.date || "").localeCompare(String(a.date || "")));
}

export async function addStudyLogToStore(data: any) {
  const fs = requireDb();
  const ref = fs.collection("studyLogs").doc();
  const inserted = { ...data, id: ref.id, createdAt: new Date() };
  await ref.set(inserted);

  const userRef = fs.collection("users").doc(data.userId);
  const userSnap = await userRef.get();
  if (userSnap.exists) {
    const oldHours = Number(userSnap.data()?.totalStudyHours || 0);
    await userRef.set({ totalStudyHours: oldHours + Number(data.durationMinutes || 0) / 60 }, { merge: true });
  }
  return inserted;
}

export async function updateStudyLogInStore(id: number | string, updateData: any) {
  const fs = requireDb();
  const ref = fs.collection("studyLogs").doc(String(id));
  const before = await ref.get();
  const oldData = before.data() || {};
  await ref.set(updateData, { merge: true });
  const after = await ref.get();

  if (oldData.userId && updateData.durationMinutes !== undefined) {
    const diff = (Number(updateData.durationMinutes) - Number(oldData.durationMinutes || 0)) / 60;
    const userRef = fs.collection("users").doc(oldData.userId);
    const userSnap = await userRef.get();
    if (userSnap.exists) {
      await userRef.set({ totalStudyHours: Math.max(0, Number(userSnap.data()?.totalStudyHours || 0) + diff) }, { merge: true });
    }
  }
  return normalizeDoc(after);
}

export async function deleteStudyLogFromStore(id: number | string, userId?: string) {
  await requireDb().collection("studyLogs").doc(String(id)).delete();
}

// REVISIONS
export async function getRevisionsFromStore(userId: string) {
  const rows = await getUserDocs("revisionItems", userId);
  return rows.sort((a: any, b: any) => String(a.nextRevisionDate || "").localeCompare(String(b.nextRevisionDate || "")));
}

export async function addRevisionItemToStore(data: any) {
  const ref = requireDb().collection("revisionItems").doc();
  const inserted = { ...data, id: ref.id, createdAt: new Date() };
  await ref.set(inserted);
  return inserted;
}

export async function updateRevisionItemInStore(id: number | string, updateData: any) {
  const ref = requireDb().collection("revisionItems").doc(String(id));
  await ref.set(updateData, { merge: true });
  const doc = await ref.get();
  return normalizeDoc(doc);
}

export async function deleteRevisionItemFromStore(id: number | string) {
  await requireDb().collection("revisionItems").doc(String(id)).delete();
}

// MOCK TESTS
export async function getMockTestsFromStore(userId: string) {
  const rows = await getUserDocs("mockTests", userId);
  return rows.sort((a: any, b: any) => String(b.date || "").localeCompare(String(a.date || "")));
}

export async function addMockTestToStore(data: any) {
  const ref = requireDb().collection("mockTests").doc();
  const inserted = { ...data, id: ref.id, createdAt: new Date() };
  await ref.set(inserted);
  return inserted;
}

export async function updateMockTestInStore(id: number | string, updateData: any) {
  const ref = requireDb().collection("mockTests").doc(String(id));
  await ref.set(updateData, { merge: true });
  const doc = await ref.get();
  return normalizeDoc(doc);
}

export async function deleteMockTestFromStore(id: number | string) {
  await requireDb().collection("mockTests").doc(String(id)).delete();
}

// DISTRACTIONS
export async function getDistractionLogsFromStore(userId: string) {
  const rows = await getUserDocs("distractionLogs", userId);
  return rows.sort((a: any, b: any) => String(b.date || "").localeCompare(String(a.date || "")));
}

export async function addDistractionLogToStore(data: any) {
  const fs = requireDb();
  const ref = fs.collection("distractionLogs").doc();
  const inserted = { ...data, id: ref.id, createdAt: new Date() };
  await ref.set(inserted);

  const userRef = fs.collection("users").doc(data.userId);
  const userSnap = await userRef.get();
  if (userSnap.exists) {
    const current = userSnap.data() || {};
    const patch: any = {};
    if (data.status === "completed") {
      patch.distractionLockHoursTotal = Number(current.distractionLockHoursTotal || 0) + Number(data.lockedDurationMinutes || 0) / 60;
      patch.focusScore = Math.min(100, Number(current.focusScore || 0) + 2);
    } else {
      patch.focusScore = Math.max(0, Number(current.focusScore || 0) - 3);
    }
    await userRef.set(patch, { merge: true });
  }
  return inserted;
}

export async function deleteDistractionLogFromStore(id: number | string) {
  await requireDb().collection("distractionLogs").doc(String(id)).delete();
}

// SYLLABUS
export async function getSyllabusProgressFromStore(userId: string) {
  return await getUserDocs("syllabusProgress", userId);
}

export async function updateSyllabusProgressInStore(id: number | string, updateData: any) {
  const ref = requireDb().collection("syllabusProgress").doc(String(id));
  await ref.set(updateData, { merge: true });
  const doc = await ref.get();
  return normalizeDoc(doc);
}

export async function addSyllabusProgressToStore(data: any) {
  const ref = requireDb().collection("syllabusProgress").doc();
  const inserted = { ...data, id: ref.id, createdAt: new Date() };
  await ref.set(inserted);
  return inserted;
}

export async function deleteSyllabusProgressFromStore(id: number | string) {
  await requireDb().collection("syllabusProgress").doc(String(id)).delete();
}

// CUSTOM FLASHCARDS
export async function getCustomFlashcardsFromStore(userId: string) {
  const rows = await getUserDocs("customFlashcards", userId);
  return rows.sort((a: any, b: any) => (b.createdAt?._seconds || 0) - (a.createdAt?._seconds || 0));
}

export async function addCustomFlashcardToStore(data: any) {
  const ref = requireDb().collection("customFlashcards").doc();
  const inserted = { ...data, id: ref.id, createdAt: new Date() };
  await ref.set(inserted);
  return inserted;
}

export async function deleteCustomFlashcardFromStore(id: number | string) {
  await requireDb().collection("customFlashcards").doc(String(id)).delete();
}

// CHAPTER NOTES
export async function getChapterNotesFromStore(userId: string) {
  const rows = await getUserDocs("chapterNotes", userId);
  return rows.sort((a: any, b: any) => (b.updatedAt?._seconds || 0) - (a.updatedAt?._seconds || 0));
}

export async function addChapterNoteToStore(data: any) {
  const ref = requireDb().collection("chapterNotes").doc();
  const inserted = { ...data, id: ref.id, createdAt: new Date(), updatedAt: new Date() };
  await ref.set(inserted);
  return inserted;
}

export async function updateChapterNoteInStore(id: number | string, data: any) {
  const ref = requireDb().collection("chapterNotes").doc(String(id));
  await ref.set({ ...data, updatedAt: new Date() }, { merge: true });
  const doc = await ref.get();
  return normalizeDoc(doc);
}

export async function deleteChapterNoteFromStore(id: number | string) {
  await requireDb().collection("chapterNotes").doc(String(id)).delete();
}

// PLANNER
export async function getPlannerSessionsFromStore(userId: string, date?: string) {
  let rows = await getUserDocs("plannerSessions", userId);
  if (date) rows = rows.filter((r: any) => r.date === date);
  return rows.sort((a: any, b: any) => String(a.date || "").localeCompare(String(b.date || "")) || String(a.startTime || "").localeCompare(String(b.startTime || "")));
}

export async function addPlannerSessionToStore(data: any) {
  const ref = requireDb().collection("plannerSessions").doc();
  const inserted = { ...data, id: ref.id, createdAt: new Date() };
  await ref.set(inserted);
  return inserted;
}

export async function updatePlannerSessionInStore(id: number | string, data: any) {
  const ref = requireDb().collection("plannerSessions").doc(String(id));
  await ref.set(data, { merge: true });
  const doc = await ref.get();
  return normalizeDoc(doc);
}

export async function deletePlannerSessionFromStore(id: number | string) {
  await requireDb().collection("plannerSessions").doc(String(id)).delete();
}

export async function resetUserDataInStore(userId: string) {
  await Promise.all([
    deleteByUser("studyLogs", userId),
    deleteByUser("revisionItems", userId),
    deleteByUser("mockTests", userId),
    deleteByUser("distractionLogs", userId),
    deleteByUser("customFlashcards", userId),
    deleteByUser("chapterNotes", userId),
    deleteByUser("plannerSessions", userId),
  ]);
  await requireDb().collection("users").doc(userId).set({
    currentStreak: 0,
    totalStudyHours: 0,
    focusScore: 0,
    distractionLockHoursTotal: 0,
  }, { merge: true });
}
