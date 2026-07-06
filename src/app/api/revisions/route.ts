import { NextResponse } from "next/server";
import { getRevisionsFromStore, addRevisionItemToStore } from "@/lib/firestore-db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || "user-dropper-1";
    const filter = searchParams.get("filter") || "all";
    const subject = searchParams.get("subject");

    const allItems: any[] = await getRevisionsFromStore(userId);
    const today = new Date().toISOString().split("T")[0];

    const updatedItems = allItems.map((item: any) => {
      if (item.status !== "completed" && item.nextRevisionDate < today) {
        return { ...item, status: "overdue" };
      } else if (item.status === "overdue" && item.nextRevisionDate >= today) {
        return { ...item, status: "pending" };
      }
      return item;
    });

    let filtered = updatedItems;
    if (subject && subject !== "All") {
      filtered = filtered.filter((item: any) => item.subject === subject);
    }

    if (filter === "due_today") {
      filtered = filtered.filter((item: any) => item.status !== "completed" && item.nextRevisionDate === today);
    } else if (filter === "overdue") {
      filtered = filtered.filter((item: any) => item.status !== "completed" && item.nextRevisionDate < today);
    } else if (filter === "due_or_overdue") {
      filtered = filtered.filter((item: any) => item.status !== "completed" && item.nextRevisionDate <= today);
    } else if (filter === "upcoming") {
      filtered = filtered.filter((item: any) => item.status !== "completed" && item.nextRevisionDate > today);
    } else if (filter === "completed") {
      filtered = filtered.filter((item: any) => item.status === "completed");
    }

    const counts = {
      dueToday: updatedItems.filter((i: any) => i.status !== "completed" && i.nextRevisionDate === today).length,
      overdue: updatedItems.filter((i: any) => i.status !== "completed" && i.nextRevisionDate < today).length,
      upcoming: updatedItems.filter((i: any) => i.status !== "completed" && i.nextRevisionDate > today).length,
      completed: updatedItems.filter((i: any) => i.status === "completed").length,
      total: updatedItems.length,
    };

    return NextResponse.json({ success: true, data: filtered, counts });
  } catch (error: any) {
    console.error("Error fetching revisions:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      userId,
      subject,
      chapter,
      topicName,
      formula = "",
      keyPoints = "",
      initialStudyDate = new Date().toISOString().split("T")[0],
      notes = "",
    } = body;

    if (!userId || !subject || !chapter || !topicName) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    const d = new Date(initialStudyDate);
    d.setDate(d.getDate() + 1);
    const nextRevisionDate = d.toISOString().split("T")[0];

    const newItem = {
      userId,
      subject,
      chapter,
      topicName,
      formula,
      keyPoints,
      initialStudyDate,
      currentIntervalDay: 1,
      nextRevisionDate,
      status: "pending",
      completedIntervals: "",
      selfRating: "not_rated",
      memoryStrength: 0,
      reviewCount: 0,
      notes,
    };

    const inserted = await addRevisionItemToStore(newItem);
    return NextResponse.json({ success: true, data: inserted });
  } catch (error: any) {
    console.error("Error creating revision:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
