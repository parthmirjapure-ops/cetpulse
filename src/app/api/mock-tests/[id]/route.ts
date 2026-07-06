import { NextResponse } from "next/server";
import { updateMockTestInStore, deleteMockTestFromStore } from "@/lib/firestore-db";
import { db } from "@/db/index";
import { mockTests } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const numId = Number(id);
    const body = await req.json();

    const existing = await db.select().from(mockTests).where(eq(mockTests.id, numId));
    if (existing.length === 0) {
      return NextResponse.json({ success: false, error: "Mock test not found" }, { status: 404 });
    }

    const p = body.physicsScore !== undefined ? Number(body.physicsScore) : existing[0].physicsScore;
    const c = body.chemistryScore !== undefined ? Number(body.chemistryScore) : existing[0].chemistryScore;
    const m = body.mathsScore !== undefined ? Number(body.mathsScore) : existing[0].mathsScore;
    const totalScore = p + c + m;

    const updateData: any = {
      physicsScore: p,
      chemistryScore: c,
      mathsScore: m,
      totalScore,
    };

    if (body.testName !== undefined) updateData.testName = body.testName;
    if (body.testType !== undefined) updateData.testType = body.testType;
    if (body.date !== undefined) updateData.date = body.date;
    if (body.percentile !== undefined) updateData.percentile = Number(body.percentile);
    if (body.rank !== undefined) updateData.rank = Number(body.rank);
    if (body.timeTakenMinutes !== undefined) updateData.timeTakenMinutes = Number(body.timeTakenMinutes);
    if (body.weakChapters !== undefined) updateData.weakChapters = body.weakChapters;
    if (body.mistakesLog !== undefined) updateData.mistakesLog = body.mistakesLog;

    const updated = await updateMockTestInStore(numId, updateData);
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
    await deleteMockTestFromStore(Number(id));
    return NextResponse.json({ success: true, message: "Deleted mock test" });
  } catch (error: any) {
    console.error("Error deleting mock test:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
