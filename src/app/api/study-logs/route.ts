import { NextResponse } from "next/server";
import { getStudyLogsFromStore, addStudyLogToStore, addRevisionItemToStore } from "@/lib/firestore-db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || "user-dropper-1";
    const subject = searchParams.get("subject");
    const classGrade = searchParams.get("classGrade");

    const logs: any[] = await getStudyLogsFromStore(userId);
    let filtered = logs;
    if (subject && subject !== "All") {
      filtered = filtered.filter((l: any) => l.subject === subject);
    }
    if (classGrade && classGrade !== "All") {
      filtered = filtered.filter((l: any) => l.classGrade === classGrade);
    }

    return NextResponse.json({ success: true, data: filtered });
  } catch (error: any) {
    console.error("Error fetching study logs:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      userId,
      date,
      subject,
      chapter,
      classGrade = "Class 12",
      topicStatus = "Learning",
      durationMinutes = 60,
      pyqSolvedCount = 0,
      focusRating = 5,
      notes = "",
      createRevision = true,
    } = body;

    if (!userId || !subject || !chapter || !date) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    const newLog = {
      userId,
      date,
      subject,
      chapter,
      classGrade,
      topicStatus,
      durationMinutes: Number(durationMinutes),
      pyqSolvedCount: Number(pyqSolvedCount),
      focusRating: Number(focusRating),
      notes,
    };

    const insertedLog = await addStudyLogToStore(newLog);

    // If createRevision is true, create a revision item starting at Day 1 interval!
    if (createRevision) {
      const d = new Date(date);
      d.setDate(d.getDate() + 1); // 1 day interval for step 1
      const nextRevDate = d.toISOString().split("T")[0];

      await addRevisionItemToStore({
        userId,
        subject,
        chapter,
        topicName: `${chapter} (${topicStatus} - ${pyqSolvedCount} PYQs)`,
        initialStudyDate: date,
        currentIntervalDay: 1,
        nextRevisionDate: nextRevDate,
        status: "pending",
        completedIntervals: "",
        notes: `Enrolled from daily study log on ${date}. Initial study: ${durationMinutes} mins.`,
      });
    }

    return NextResponse.json({ success: true, data: insertedLog });
  } catch (error: any) {
    console.error("Error creating study log:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
