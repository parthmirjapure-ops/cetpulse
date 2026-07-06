import { NextResponse } from "next/server";
import { deleteCustomFlashcardFromStore } from "@/lib/firestore-db";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await deleteCustomFlashcardFromStore(Number(id));
    return NextResponse.json({ success: true, message: "Deleted successfully" });
  } catch (error: any) {
    console.error("Error deleting custom flashcard:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
