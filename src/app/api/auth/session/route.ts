import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminAuth, hasAdminConfig } from "@/lib/firebase-admin";

const hasFullAdminCredentials = hasAdminConfig;

/**
 * POST /api/auth/session
 * Create a session cookie from the Firebase ID token sent from the client.
 * Body: { idToken: string }
 */
export async function POST(request: NextRequest) {
  try {
    if (!hasAdminConfig || !adminAuth) {
      return NextResponse.json(
        { success: false, error: "Firebase Admin SDK not configured." },
        { status: 500 }
      );
    }

    const { idToken } = await request.json();
    if (!idToken) {
      return NextResponse.json(
        { success: false, error: "No ID token provided" },
        { status: 400 }
      );
    }

    let sessionCookie = idToken;
    let maxAgeSeconds = 60 * 60 * 24 * 7; // 7 days

    // If we have full service account credentials, create a formal 14-day session cookie
    if (hasFullAdminCredentials) {
      try {
        const expiresIn = 60 * 60 * 24 * 14 * 1000; // 14 days
        sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn });
        maxAgeSeconds = expiresIn / 1000;
      } catch (e) {
        // Fallback to idToken if custom session creation fails
        console.warn("Falling back to ID token cookie:", e);
      }
    }

    // Verify the token so we can extract user info
    let decoded: any;
    try {
      decoded = await adminAuth.verifyIdToken(idToken);
    } catch (e) {
      return NextResponse.json(
        { success: false, error: "Invalid ID token provided" },
        { status: 401 }
      );
    }

    // Set the session cookie - httpOnly, secure, sameSite
    const cookieOptions = {
      name: "session",
      value: sessionCookie,
      maxAge: maxAgeSeconds,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax" as const,
      path: "/",
    };

    const cookieStore = await cookies();
    cookieStore.set(cookieOptions);

    return NextResponse.json({
      success: true,
      user: {
        uid: decoded.uid,
        email: decoded.email || "user@cetpulse.app",
        name: decoded.name || decoded.email?.split("@")[0] || "Aspirant",
        picture: decoded.picture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${decoded.uid}`,
      },
    });
  } catch (error: any) {
    console.error("Session creation error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create session" },
      { status: 401 }
    );
  }
}

/**
 * GET /api/auth/session
 * Verify if the current session cookie is valid and return the user.
 */
export async function GET() {
  try {
    if (!hasAdminConfig || !adminAuth) {
      return NextResponse.json(
        { success: false, error: "Firebase Admin not configured" },
        { status: 200 }
      );
    }

    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("session")?.value;

    if (!sessionCookie) {
      return NextResponse.json(
        { success: false, error: "No session found" },
        { status: 401 }
      );
    }

    let decoded: any;
    try {
      decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    } catch (err) {
      // Fallback: verify as ID token if verifySessionCookie fails
      decoded = await adminAuth.verifyIdToken(sessionCookie);
    }

    return NextResponse.json({
      success: true,
      user: {
        uid: decoded.uid,
        email: decoded.email || "user@cetpulse.app",
        name: decoded.name || decoded.email?.split("@")[0] || "Aspirant",
        picture: decoded.picture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${decoded.uid}`,
      },
    });
  } catch (error: any) {
    console.error("Session verification error:", error);
    return NextResponse.json(
      { success: false, error: "Invalid or expired session" },
      { status: 401 }
    );
  }
}

/**
 * DELETE /api/auth/session
 * Sign out by clearing the session cookie.
 */
export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.set("session", "", {
    maxAge: 0,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  return NextResponse.json({ success: true, message: "Session cleared" });
}
