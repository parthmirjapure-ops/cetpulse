import { NextResponse } from "next/server";
import { getPlannerSessionsFromStore, addPlannerSessionToStore, updatePlannerSessionInStore, deletePlannerSessionFromStore } from "@/lib/firestore-db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || "user-dropper-1";
    const date = searchParams.get("date") || undefined;
    const sessions = await getPlannerSessionsFromStore(userId, date);
    return NextResponse.json({ success: true, data: sessions });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId, date, subject, chapter, plannedMinutes = 60, startTime = "09:00", sessionType = "Study" } = body;
    if (!userId || !date || !subject) return NextResponse.json({ success: false, error: "Missing fields" }, { status: 400 });
    const inserted = await addPlannerSessionToStore({ userId, date, subject, chapter: chapter || subject, plannedMinutes: Number(plannedMinutes), actualMinutes: 0, startTime, status: "planned", sessionType });
    return NextResponse.json({ success: true, data: inserted });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, ...updateData } = body;
    const updated = await updatePlannerSessionInStore(Number(id), updateData);
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ success: false, error: "Missing id" }, { status: 400 });
    await deletePlannerSessionFromStore(Number(id));
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
