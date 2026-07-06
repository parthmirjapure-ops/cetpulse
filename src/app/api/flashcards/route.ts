import { NextResponse } from "next/server";
import { getCustomFlashcardsFromStore, addCustomFlashcardToStore } from "@/lib/firestore-db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || "user-dropper-1";
    const cards = await getCustomFlashcardsFromStore(userId);
    return NextResponse.json({ success: true, data: cards });
  } catch (error: any) {
    console.error("Error fetching custom flashcards:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId, subject, chapter, question, formula, explanation, tip = "" } = body;

    if (!userId || !subject || !chapter || !question || !formula) {
      return NextResponse.json(
        { success: false, error: "Missing required fields (subject, chapter, question, formula)" },
        { status: 400 }
      );
    }

    const newCard = {
      userId,
      subject,
      chapter,
      question,
      formula,
      explanation: explanation || "",
      tip,
    };

    const inserted = await addCustomFlashcardToStore(newCard);
    return NextResponse.json({ success: true, data: inserted });
  } catch (error: any) {
    console.error("Error creating custom flashcard:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
