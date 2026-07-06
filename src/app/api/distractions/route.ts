import { NextResponse } from "next/server";
import { getDistractionLogsFromStore, addDistractionLogToStore } from "@/lib/firestore-db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || "user-dropper-1";

    const logs = await getDistractionLogsFromStore(userId);
    return NextResponse.json({ success: true, data: logs });
  } catch (error: any) {
    console.error("Error fetching distraction logs:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      userId,
      date = new Date().toISOString().split("T")[0],
      lockedDurationMinutes = 60,
      appDistractedBy = "None (Successful Detox)",
      status = "completed",
      reflection = "",
    } = body;

    if (!userId) {
      return NextResponse.json({ success: false, error: "User ID is required" }, { status: 400 });
    }

    const newLog = {
      userId,
      date,
      lockedDurationMinutes: Number(lockedDurationMinutes),
      appDistractedBy,
      status,
      reflection,
    };

    const inserted = await addDistractionLogToStore(newLog);
    return NextResponse.json({ success: true, data: inserted });
  } catch (error: any) {
    console.error("Error creating distraction log:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
