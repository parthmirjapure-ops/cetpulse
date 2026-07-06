import { NextResponse } from "next/server";
import { getUserByIdFromStore, upsertUserInStore } from "@/lib/firestore-db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const partnerId = searchParams.get("partnerId");

    if (!userId || !partnerId) {
      return NextResponse.json({ success: false, error: "Missing IDs" }, { status: 400 });
    }

    const partner = await getUserByIdFromStore(partnerId);
    if (!partner) {
      return NextResponse.json({ success: false, error: "Partner not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: partner });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId, partnerCode, action } = body;

    if (!userId) return NextResponse.json({ success: false, error: "Missing user ID" }, { status: 400 });

    const currentUser = await getUserByIdFromStore(userId);
    if (!currentUser) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });

    if (action === "unlink") {
      // Remove partner from current user
      await upsertUserInStore({ ...currentUser, partnerId: null });
      // Remove current user from partner
      if (currentUser.partnerId) {
        const partner = await getUserByIdFromStore(currentUser.partnerId);
        if (partner) await upsertUserInStore({ ...partner, partnerId: null });
      }
      return NextResponse.json({ success: true, message: "Unlinked successfully" });
    }

    if (action === "link") {
      if (!partnerCode || partnerCode === userId) {
        return NextResponse.json({ success: false, error: "Invalid partner code" }, { status: 400 });
      }

      const partner = await getUserByIdFromStore(partnerCode);
      if (!partner) {
        return NextResponse.json({ success: false, error: "No user found with that code" }, { status: 404 });
      }

      // Mutual link
      await upsertUserInStore({ ...currentUser, partnerId: partner.id });
      await upsertUserInStore({ ...partner, partnerId: currentUser.id });

      return NextResponse.json({ success: true, data: partner });
    }

    return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
