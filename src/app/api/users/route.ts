import { NextResponse } from "next/server";
import { getAllUsersFromStore, getUserByIdFromStore, upsertUserInStore } from "@/lib/firestore-db";

export async function GET() {
  try {
    const allUsers: any[] = await getAllUsersFromStore();
    return NextResponse.json({ success: true, data: allUsers });
  } catch (error: any) {
    console.error("Error fetching users:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      id,
      name,
      email,
      studentType = "fresher",
      targetCollege = "COEP Tech Pune - CSE",
      targetPercentile = "99.50",
      dailyTargetHours = 8,
    } = body;

    if (!name || !email) {
      return NextResponse.json({ success: false, error: "Name and email are required" }, { status: 400 });
    }

    const userId = id || `user-${Date.now()}`;

    const existing = await getUserByIdFromStore(userId);
    if (existing) {
      return NextResponse.json({ success: true, data: existing, existed: true });
    }

    const newUser = {
      id: userId,
      name,
      email,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${userId}`,
      studentType,
      targetExamYear: 2027,
      targetExamDateTime: "2027-05-10T09:00",
      targetCollege,
      targetPercentile,
      dailyTargetHours: Number(dailyTargetHours),
      currentStreak: 0,
      totalStudyHours: 0,
      focusScore: 0,
      distractionLockHoursTotal: 0,
    };

    await upsertUserInStore(newUser);

    return NextResponse.json({ success: true, data: newUser, seeded: false });
  } catch (error: any) {
    console.error("Error creating user:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
