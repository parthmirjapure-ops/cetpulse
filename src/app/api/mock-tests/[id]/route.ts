import { NextResponse } from "next/server";
import { updateMockTestInStore, deleteMockTestFromStore } from "@/lib/firestore-db";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const p = body.physicsScore !== undefined ? Number(body.physicsScore) : 0;
    const c = body.chemistryScore !== undefined ? Number(body.chemistryScore) : 0;
    const m = body.mathsScore !== undefined ? Number(body.mathsScore) : 0;
    const updateData: any = { physicsScore: p, chemistryScore: c, mathsScore: m, totalScore: p + c + m };

    if (body.testName !== undefined) updateData.testName = body.testName;
    if (body.testType !== undefined) updateData.testType = body.testType;
    if (body.date !== undefined) updateData.date = body.date;
    if (body.percentile !== undefined) updateData.percentile = Number(body.percentile);
    if (body.rank !== undefined) updateData.rank = Number(body.rank);
    if (body.timeTakenMinutes !== undefined) updateData.timeTakenMinutes = Number(body.timeTakenMinutes);
    if (body.weakChapters !== undefined) updateData.weakChapters = body.weakChapters;
    if (body.mistakesLog !== undefined) updateData.mistakesLog = body.mistakesLog;

    const updated = await updateMockTestInStore(id, updateData);
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    console.error("Error updating mock test:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await deleteMockTestFromStore(id);
    return NextResponse.json({ success: true, message: "Deleted mock test" });
  } catch (error: any) {
    console.error("Error deleting mock test:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
