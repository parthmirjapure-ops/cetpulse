import { NextResponse } from "next/server";
import { deleteStudyLogFromStore, updateStudyLogInStore } from "@/lib/firestore-db";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const updateData: any = {};
    if (body.date !== undefined) updateData.date = body.date;
    if (body.subject !== undefined) updateData.subject = body.subject;
    if (body.chapter !== undefined) updateData.chapter = body.chapter;
    if (body.classGrade !== undefined) updateData.classGrade = body.classGrade;
    if (body.topicStatus !== undefined) updateData.topicStatus = body.topicStatus;
    if (body.durationMinutes !== undefined) updateData.durationMinutes = Number(body.durationMinutes);
    if (body.pyqSolvedCount !== undefined) updateData.pyqSolvedCount = Number(body.pyqSolvedCount);
    if (body.focusRating !== undefined) updateData.focusRating = Number(body.focusRating);
    if (body.notes !== undefined) updateData.notes = body.notes;
    const updated = await updateStudyLogInStore(id, updateData);
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    console.error("Error updating study log:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await deleteStudyLogFromStore(id);
    return NextResponse.json({ success: true, message: "Deleted successfully" });
  } catch (error: any) {
    console.error("Error deleting study log:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
