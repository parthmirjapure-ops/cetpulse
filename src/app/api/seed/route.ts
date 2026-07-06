import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({ success: true, message: "Demo seeding disabled. New users start from zero." });
}

export async function GET() {
  return NextResponse.json({ success: true, message: "Demo seeding disabled. New users start from zero." });
}
