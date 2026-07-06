import { NextResponse } from "next/server";
import { deleteDistractionLogFromStore } from "@/lib/firestore-db";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await deleteDistractionLogFromStore(Number(id));
    return NextResponse.json({ success: true, message: "Deleted distraction log" });
  } catch (error: any) {
    console.error("Error deleting distraction log:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
