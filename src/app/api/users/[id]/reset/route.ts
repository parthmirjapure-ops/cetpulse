import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { users, studyLogs, revisionItems, mockTests, distractionLogs, customFlashcards, chapterNotes, plannerSessions } from "@/db/schema";
import { eq } from "drizzle-orm";
import { adminDb } from "@/lib/firebase-admin";

async function deleteCollectionByUser(collectionName: string, userId: string) {
  try {
    const snap = await adminDb.collection(collectionName).where("userId", "==", userId).get();
    const batch = adminDb.batch();
    snap.docs.forEach((doc: any) => batch.delete(doc.ref));
    if (!snap.empty) await batch.commit();
  } catch (err) {
    console.warn(`Could not reset Firestore collection ${collectionName}:`, err);
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await db.delete(studyLogs).where(eq(studyLogs.userId, id));
    await db.delete(revisionItems).where(eq(revisionItems.userId, id));
    await db.delete(mockTests).where(eq(mockTests.userId, id));
    await db.delete(distractionLogs).where(eq(distractionLogs.userId, id));
    await db.delete(customFlashcards).where(eq(customFlashcards.userId, id));
    await db.delete(chapterNotes).where(eq(chapterNotes.userId, id));
    await db.delete(plannerSessions).where(eq(plannerSessions.userId, id));

    await db.update(users).set({
      currentStreak: 0, totalStudyHours: 0, focusScore: 0, distractionLockHoursTotal: 0,
    }).where(eq(users.id, id));

    await Promise.all([
      deleteCollectionByUser("studyLogs", id),
      deleteCollectionByUser("revisionItems", id),
      deleteCollectionByUser("mockTests", id),
      deleteCollectionByUser("distractionLogs", id),
      deleteCollectionByUser("customFlashcards", id),
      deleteCollectionByUser("chapterNotes", id),
      deleteCollectionByUser("plannerSessions", id),
    ]);

    try {
      await adminDb.collection("users").doc(id).set(
        { currentStreak: 0, totalStudyHours: 0, focusScore: 0, distractionLockHoursTotal: 0 },
        { merge: true }
      );
    } catch {}

    return NextResponse.json({ success: true, message: "All stats and tracker data reset to zero." });
  } catch (error: any) {
    console.error("Reset user data error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
