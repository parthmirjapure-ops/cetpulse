import { NextResponse } from "next/server";
import { getUserByIdFromStore, upsertUserInStore } from "@/lib/firestore-db";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getUserByIdFromStore(id);
    if (!user) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: user });
  } catch (error: any) {
    console.error("Error fetching user:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const existingUser = await getUserByIdFromStore(id);
    if (!existingUser) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    const updatedData = { ...existingUser, ...body, id };
    if (body.dailyTargetHours !== undefined) updatedData.dailyTargetHours = Number(body.dailyTargetHours);
    if (body.currentStreak !== undefined) updatedData.currentStreak = Number(body.currentStreak);
    if (body.focusScore !== undefined) updatedData.focusScore = Number(body.focusScore);
    if (body.totalStudyHours !== undefined) updatedData.totalStudyHours = Number(body.totalStudyHours);
    if (body.distractionLockHoursTotal !== undefined) updatedData.distractionLockHoursTotal = Number(body.distractionLockHoursTotal);

    await upsertUserInStore(updatedData);
    return NextResponse.json({ success: true, data: updatedData });
  } catch (error: any) {
    console.error("Error updating user:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
