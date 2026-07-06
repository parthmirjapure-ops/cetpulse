import { NextResponse } from "next/server";
import { resetUserDataInStore } from "@/lib/firestore-db";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await resetUserDataInStore(id);
    return NextResponse.json({ success: true, message: "All stats and tracker data reset to zero." });
  } catch (error: any) {
    console.error("Reset user data error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
