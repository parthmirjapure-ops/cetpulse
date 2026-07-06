import { NextResponse } from "next/server";
import { getChapterNotesFromStore, addChapterNoteToStore, updateChapterNoteInStore, deleteChapterNoteFromStore } from "@/lib/firestore-db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || "user-dropper-1";
    const notes = await getChapterNotesFromStore(userId);
    return NextResponse.json({ success: true, data: notes });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId, subject, chapter, classGrade = "Class 12", content, color = "indigo" } = body;
    if (!userId || !subject || !content) return NextResponse.json({ success: false, error: "Missing fields" }, { status: 400 });
    const inserted = await addChapterNoteToStore({ userId, subject, chapter: chapter || subject, classGrade, content, pinned: 0, color });
    return NextResponse.json({ success: true, data: inserted });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, ...updateData } = body;
    updateData.updatedAt = new Date();
    const updated = await updateChapterNoteInStore(Number(id), updateData);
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
    await deleteChapterNoteFromStore(Number(id));
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
