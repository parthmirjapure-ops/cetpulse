import { NextRequest, NextResponse } from "next/server";
import { GoogleAuth } from "google-auth-library";
import { FIREBASE_ADMIN_CONFIG } from "@/lib/firebase-credentials";

const PROJECT_ID = FIREBASE_ADMIN_CONFIG.projectId;
const CLIENT_EMAIL = FIREBASE_ADMIN_CONFIG.clientEmail;
const PRIVATE_KEY = FIREBASE_ADMIN_CONFIG.privateKey;

function normalizeHost(host: string | null) {
  if (!host) return "";
  return host.replace(/^https?:\/\//, "").split(":")[0].trim().toLowerCase();
}

async function getAccessToken() {
  const auth = new GoogleAuth({
    credentials: {
      client_email: CLIENT_EMAIL,
      private_key: PRIVATE_KEY,
    },
    projectId: PROJECT_ID,
    scopes: [
      "https://www.googleapis.com/auth/cloud-platform",
      "https://www.googleapis.com/auth/firebase",
      "https://www.googleapis.com/auth/identitytoolkit",
    ],
  });

  const client = await auth.getClient();
  const token = await client.getAccessToken();
  if (!token.token) {
    throw new Error("Failed to get Google access token.");
  }
  return token.token;
}

async function getCurrentConfig(accessToken: string) {
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/admin/v2/projects/${PROJECT_ID}/config`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "X-Goog-User-Project": PROJECT_ID,
        Accept: "application/json",
      },
      cache: "no-store",
    }
  );

  if (!res.ok) {
    throw new Error(`Failed to read Firebase Auth config (${res.status})`);
  }

  return (await res.json()) as { authorizedDomains?: string[] };
}

async function patchAuthorizedDomains(accessToken: string, authorizedDomains: string[]) {
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/admin/v2/projects/${PROJECT_ID}/config?updateMask=authorizedDomains`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "X-Goog-User-Project": PROJECT_ID,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ authorizedDomains }),
    }
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to update authorized domains (${res.status}): ${text}`);
  }

  return res.json();
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const requestHost = normalizeHost(
      body?.host || request.headers.get("x-forwarded-host") || request.headers.get("host")
    );

    if (!requestHost) {
      return NextResponse.json(
        { success: false, error: "Could not determine current host." },
        { status: 400 }
      );
    }

    const accessToken = await getAccessToken();
    const config = await getCurrentConfig(accessToken);
    const existing = Array.from(new Set(config.authorizedDomains || [])).filter(Boolean);

    if (existing.includes(requestHost)) {
      return NextResponse.json({
        success: true,
        host: requestHost,
        alreadyAuthorized: true,
        authorizedDomains: existing,
      });
    }

    const updatedDomains = Array.from(new Set([...existing, requestHost]));
    const updated = await patchAuthorizedDomains(accessToken, updatedDomains);

    return NextResponse.json({
      success: true,
      host: requestHost,
      added: true,
      authorizedDomains: updated.authorizedDomains || updatedDomains,
    });
  } catch (error: any) {
    console.error("Authorized domain sync error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to sync authorized domain." },
      { status: 500 }
    );
  }
}
