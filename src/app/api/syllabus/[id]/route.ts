import { NextResponse } from "next/server";
import { updateSyllabusProgressInStore } from "@/lib/firestore-db";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const numId = Number(id);
    const body = await req.json();

    const updateData: any = {};
    if (body.status !== undefined) updateData.status = body.status;
    if (body.pyqCount !== undefined) updateData.pyqCount = Number(body.pyqCount);
    if (body.confidenceLevel !== undefined) updateData.confidenceLevel = Number(body.confidenceLevel);
    if (body.weightage !== undefined) updateData.weightage = body.weightage;

    const updated = await updateSyllabusProgressInStore(numId, updateData);
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    console.error("Error updating syllabus item:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
