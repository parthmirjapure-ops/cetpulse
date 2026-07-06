import { NextResponse } from "next/server";
import { updateRevisionItemInStore, deleteRevisionItemFromStore } from "@/lib/firestore-db";
import { adminDb } from "@/lib/firebase-admin";

const INTERVAL_SEQUENCE = [1, 3, 7, 21, 30, 45];

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { action } = body;

    const doc = await adminDb.collection("revisionItems").doc(String(id)).get();
    const item: any = doc.exists ? { id: doc.id, ...doc.data() } : {};
    const today = new Date().toISOString().split("T")[0];

    if (action === "advance") {
      const currentInt = Number(item.currentIntervalDay || 1);
      const completedList = item.completedIntervals ? `${item.completedIntervals},${currentInt}` : `${currentInt}`;
      const currentIndex = INTERVAL_SEQUENCE.indexOf(currentInt);
      let updateData: any = {};

      if (currentIndex === -1 || currentIndex === INTERVAL_SEQUENCE.length - 1) {
        updateData = { status: "completed", completedIntervals: completedList, nextRevisionDate: today };
      } else {
        const nextInt = INTERVAL_SEQUENCE[currentIndex + 1];
        const nextDateObj = new Date();
        nextDateObj.setDate(nextDateObj.getDate() + nextInt);
        updateData = {
          currentIntervalDay: nextInt,
          nextRevisionDate: nextDateObj.toISOString().split("T")[0],
          status: "pending",
          completedIntervals: completedList,
        };
      }

      if (body.selfRating) updateData.selfRating = body.selfRating;
      updateData.reviewCount = Number(item.reviewCount || 0) + 1;
      updateData.memoryStrength = Math.round((completedList.split(",").filter(Boolean).length / 6) * 100);

      const updated = await updateRevisionItemInStore(id, updateData);
      return NextResponse.json({ success: true, data: updated, advanced: true });
    }

    if (action === "reset") {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      const updated = await updateRevisionItemInStore(id, {
        currentIntervalDay: 1,
        nextRevisionDate: d.toISOString().split("T")[0],
        status: "pending",
        selfRating: body.selfRating || "forgot",
        memoryStrength: 0,
      });
      return NextResponse.json({ success: true, data: updated, reset: true });
    }

    const updateData: any = {};
    ["topicName", "subject", "chapter", "nextRevisionDate", "notes", "status", "formula", "keyPoints"].forEach((k) => {
      if (body[k] !== undefined) updateData[k] = body[k];
    });
    const updated = await updateRevisionItemInStore(id, updateData);
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    console.error("Error updating revision:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await deleteRevisionItemFromStore(id);
    return NextResponse.json({ success: true, message: "Deleted revision item" });
  } catch (error: any) {
    console.error("Error deleting revision:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
