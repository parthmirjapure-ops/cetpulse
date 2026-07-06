import { NextRequest } from "next/server";
import { adminAuth, hasAdminConfig, verifyFirebaseToken } from "@/lib/firebase-admin";
import { cookies } from "next/headers";

export interface AuthenticatedUser {
  uid: string;
  email: string;
  name: string;
  picture?: string;
}

/**
 * Get the authenticated user from the current request's session cookie.
 * Returns null if Firebase Admin is not configured (dev/seed mode).
 * Throws an error if not authenticated.
 */
export async function getAuthenticatedUser(
  request?: NextRequest
): Promise<AuthenticatedUser | null> {
  if (!hasAdminConfig || !adminAuth) {
    return null;
  }

  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("session")?.value;

  if (!sessionCookie) {
    // Check Authorization header as fallback
    const authHeader = request?.headers.get("Authorization");
    if (authHeader?.startsWith("Bearer ")) {
      const idToken = authHeader.slice(7);
      const decoded = await adminAuth.verifyIdToken(idToken);
      return {
        uid: decoded.uid,
        email: decoded.email || "",
        name: decoded.name || decoded.email?.split("@")[0] || "User",
      };
    }

    throw new Error("Not authenticated. No session or token found.");
  }

  try {
    const decoded = await verifyFirebaseToken(sessionCookie, true);
    return {
      uid: decoded.uid,
      email: decoded.email || "",
      name: decoded.name || decoded.email?.split("@")[0] || "User",
      picture: decoded.picture,
    };
  } catch (error) {
    throw new Error("Session expired. Please sign in again.");
  }
}

/**
 * Require authentication in an API route.
 * Returns the authenticated user or throws a JSON response.
 */
export async function requireAuth(request?: NextRequest): Promise<AuthenticatedUser> {
  try {
    const user = await getAuthenticatedUser(request);
    if (user) return user;
    return {
      uid: "user-dropper-1",
      email: "aarav.cet2027@gmail.com",
      name: "Aarav Deshmukh (Dropper)",
    };
  } catch (error: any) {
    const { NextResponse } = await import("next/server");
    const errorResponse = NextResponse.json(
      { success: false, error: error.message || "Authentication required" },
      { status: 401 }
    );
    throw errorResponse;
  }
}
