import { NextResponse } from "next/server";
import { getMockTestsFromStore, addMockTestToStore } from "@/lib/firestore-db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || "user-dropper-1";

    const tests = await getMockTestsFromStore(userId);
    return NextResponse.json({ success: true, data: tests });
  } catch (error: any) {
    console.error("Error fetching mock tests:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      userId,
      testName,
      testType = "Full Length (PCM)",
      date = new Date().toISOString().split("T")[0],
      physicsScore = 0,
      chemistryScore = 0,
      mathsScore = 0,
      percentile = 0,
      rank = 0,
      timeTakenMinutes = 180,
      weakChapters = "",
      mistakesLog = "",
    } = body;

    if (!userId || !testName) {
      return NextResponse.json({ success: false, error: "User ID and test name are required" }, { status: 400 });
    }

    const totalScore = Number(physicsScore) + Number(chemistryScore) + Number(mathsScore);

    const newTest = {
      userId,
      testName,
      testType,
      date,
      physicsScore: Number(physicsScore),
      chemistryScore: Number(chemistryScore),
      mathsScore: Number(mathsScore),
      totalScore,
      percentile: Number(percentile),
      rank: Number(rank),
      timeTakenMinutes: Number(timeTakenMinutes),
      weakChapters,
      mistakesLog,
    };

    const inserted = await addMockTestToStore(newTest);
    return NextResponse.json({ success: true, data: inserted });
  } catch (error: any) {
    console.error("Error creating mock test:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
