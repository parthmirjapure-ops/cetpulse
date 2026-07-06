// Centralized Firebase credentials with hardcoded fallbacks.
// The sandbox environment sometimes resets .env between sessions, so every
// value here has a safe fallback baked into the source code itself. This
// guarantees Firebase Auth + Firestore always work even if env vars vanish.

export const FIREBASE_CLIENT_CONFIG = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyBvMXJ8Xu3OMsXvUKNlcqxAW49moj7WkpY",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "cet2027-d2519.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "cet2027-d2519",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "cet2027-d2519.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "48720705256",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:48720705256:web:feb68cf2c9cddc8e0cbb5d",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-TR3SWWL595",
};

const FALLBACK_PRIVATE_KEY = `-----BEGIN PRIVATE KEY-----
MIIEvAIBADANBgkqhkiG9w0BAQEFAASCBKYwggSiAgEAAoIBAQDNnKDxo3f+fvoZ
+L7lSxOmd2BYfniL2aMhpCjtFrBLN6k9YNiLR4ii7epl4ULMnbaa+Ti09R5WUOM0
llg78yQ0g0jqxM12v01R11vjqEE2eK/1ttN9oErhOC3O1m8FxkZMmzn6NrpBTzNM
m6KqI8Mtr4D8u6rhhFwSBegusZ2P+mCiEMgur1CIgUNPS16GkcIsvHhCuz+2YI0d
zBKW6KwTpJr4ospEOwFXw5qakieUfWSOkQCha577L8CP/1FPVDVG9x1l+pGblNW2
aBhc4pDEWfgK4aB2Wd5LO/mq+GQPGahmxsosMHXZs84HNms/8CpJoPH64hhWzMcu
PcrXmBBHAgMBAAECggEASMlJsEDOGamZn9gOu9z399YKpUkgI2HH/gC+/C8r+XSa
1L+T6LpKBGN0ttwnaYfrPLE9AdJECwpXZCZU1eQczPoste81TPQryu0R+mV1sHLI
15MBC1fTKidZD/+ZDdJC0JuiypDVHomK/3OZAeHnFiUq5E0LEQpqDXdJ2j3GKVE2
pPplVyzS0oDgaFb0TMsZGm/X4B2BrDP+hD3XxGMps39W8BL3Y6Gi7SQgprj6ODCU
h43LkBBCDjW9Pwlkdm1whMdn/KdgF0b7fPc+4n27bVnUB93LmBtoJXk18YPhx+ql
Y0fv6J2GqvTDbiavrjHnUdn/2WyUO8dI7O/CXsbpAQKBgQDry10bUZCh+SFcebic
nl6UfCXNh1kJkvA7sS1V43UtIc1gMwpsiy/O+ersrDIn6X/gKzg3Gp69T8/1WR1z
cgxY9bYCyt8RGpOJKN4vU0ZvncBnU/QlEr9sUorPvce0nAjo9xq2V+xPOYjk5NZ7
d3xZh0l1Sv+OPfD8RFciVz5TewKBgQDfOyX3hx2DIsEmSou7goNElJg6+aWibx3t
OoUBLa5PBpL3KLU8/OqjjLs4OlzPdNinbp7YBwXiZH2uYj2ii4QqJviTrPI5i4Un
FJIT1QjoiCzLT5/wBk6GcRXZTPMITSVvIMh3kyWdhyXO+PM0aGQKoG3j7pmmQM8H
bKFH8ZgmpQKBgAb57lhHkoLoTw9gXpDrspqsDaZGEeFRop/xfwjigO4D6QKmn/FU
MObryAKWmalKpEjqnnAq7nVlbh6xM0jeH/Vl16u/etgTtDfDqMc3rIbS4QVtm3SZ
WGaJDqhU0hrK3wydewHYGhrB9gXnq1zdzSUM9qRswqDfvkiIcReIA0UPAoGAUOS5
RHLFIhFFFyAqdL+92+tRIwX2nN9RY/cx3ZR1NxP1y/UHgFtSmAPWkHCt00vPexUe
IMCixECQPtJA7ZdLRI8swy8H9Ax4KwpMST2I5eL7AI4RMkTGzfdK6Jz28Qorx5KE
srgzCFvCOreCQnqVzjgGunNrYJDZtSILa+vDrDUCgYBvGBa+bQfG23DBCLAFXO/H
3SiemvCINt+Tso3j4LIPDIouwVeZO2hhL4gjyDGLSz+Q7lPU39OO0wd8zqkYlgcQ
ulzcKuz8fuXZYJmcPClTQGlHnFshfFF8LmPZ/uYhazow/Hdx/8V3qN0KKWth5qU6
2EX3cv7yK2DbExZgVRkWEQ==
-----END PRIVATE KEY-----
`;

export const FIREBASE_ADMIN_CONFIG = {
  projectId: process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "cet2027-d2519",
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL || "firebase-adminsdk-fbsvc@cet2027-d2519.iam.gserviceaccount.com",
  privateKey: (process.env.FIREBASE_PRIVATE_KEY || FALLBACK_PRIVATE_KEY).replace(/\\n/g, "\n"),
};
