import { NextResponse } from "next/server";
import { updateRevisionItemInStore, deleteRevisionItemFromStore } from "@/lib/firestore-db";
import { db } from "@/db/index";
import { revisionItems, users } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

const INTERVAL_SEQUENCE = [1, 3, 7, 21, 30, 45];

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const numId = Number(id);
    const body = await req.json();
    const { action } = body;

    const existing = await db.select().from(revisionItems).where(eq(revisionItems.id, numId));
    if (existing.length === 0) {
      return NextResponse.json({ success: false, error: "Revision item not found" }, { status: 404 });
    }

    const item = existing[0];
    const today = new Date().toISOString().split("T")[0];

    if (action === "advance") {
      const currentInt = item.currentIntervalDay;
      const completedList = item.completedIntervals
        ? `${item.completedIntervals},${currentInt}`
        : `${currentInt}`;

      const currentIndex = INTERVAL_SEQUENCE.indexOf(currentInt);

      let updateData: any = {};
      if (currentIndex === -1 || currentIndex === INTERVAL_SEQUENCE.length - 1) {
        updateData = {
          status: "completed",
          completedIntervals: completedList,
          nextRevisionDate: today,
        };
      } else {
        const nextInt = INTERVAL_SEQUENCE[currentIndex + 1];
        const nextDateObj = new Date();
        nextDateObj.setDate(nextDateObj.getDate() + nextInt);
        const nextDateStr = nextDateObj.toISOString().split("T")[0];

        updateData = {
          currentIntervalDay: nextInt,
          nextRevisionDate: nextDateStr,
          status: "pending",
          completedIntervals: completedList,
        };
      }

      if (body.selfRating) updateData.selfRating = body.selfRating;
      updateData.reviewCount = (item.reviewCount || 0) + 1;
      // memory strength: percentage of intervals completed
      const doneIntervals = completedList.split(",").filter(Boolean).length;
      updateData.memoryStrength = Math.round((doneIntervals / 6) * 100);

      const updated = await updateRevisionItemInStore(numId, updateData);

      await db.update(users)
        .set({ focusScore: sql`LEAST(100, ${users.focusScore} + 1)` })
        .where(eq(users.id, item.userId));

      return NextResponse.json({ success: true, data: updated, advanced: true });
    } else if (action === "reset") {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      const nextRevDate = d.toISOString().split("T")[0];

      const updateData = {
        currentIntervalDay: 1,
        nextRevisionDate: nextRevDate,
        status: "pending",
      };

      const updated = await updateRevisionItemInStore(numId, updateData);
      return NextResponse.json({ success: true, data: updated, reset: true });
    } else {
      const updateData: any = {};
      if (body.topicName !== undefined) updateData.topicName = body.topicName;
      if (body.subject !== undefined) updateData.subject = body.subject;
      if (body.chapter !== undefined) updateData.chapter = body.chapter;
      if (body.nextRevisionDate !== undefined) updateData.nextRevisionDate = body.nextRevisionDate;
      if (body.notes !== undefined) updateData.notes = body.notes;
      if (body.status !== undefined) updateData.status = body.status;
      if (body.formula !== undefined) updateData.formula = body.formula;
      if (body.keyPoints !== undefined) updateData.keyPoints = body.keyPoints;

      const updated = await updateRevisionItemInStore(numId, updateData);
      return NextResponse.json({ success: true, data: updated });
    }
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
    await deleteRevisionItemFromStore(Number(id));
    return NextResponse.json({ success: true, message: "Deleted revision item" });
  } catch (error: any) {
    console.error("Error deleting revision:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
