import { NextRequest, NextResponse } from "next/server";
import connectDb from "@/lib/mongoose";
import { SuggestionModel } from "@/lib/models";
import { v4 as uuid } from "uuid";

export async function GET() {
  await connectDb();
  // Sort descending to show newest first
  const suggestions = await SuggestionModel.find({}).sort({ created_at: -1 }).lean();
  return NextResponse.json(suggestions);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  await connectDb();
  
  const suggestion = await SuggestionModel.create({
    id: `sug-${uuid().slice(0, 8)}`,
    author: body.author || "Anonymous",
    message: body.message || "",
    created_at: new Date().toISOString(),
  });
  
  return NextResponse.json(suggestion, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }
  
  await connectDb();
  await SuggestionModel.findOneAndDelete({ id });
  
  return NextResponse.json({ ok: true });
}
