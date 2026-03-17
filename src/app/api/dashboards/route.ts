import { NextRequest, NextResponse } from "next/server";
import connectDb from "@/lib/mongoose";
import { DashboardModel } from "@/lib/models";
import { v4 as uuid } from "uuid";

export async function GET() {
  await connectDb();
  const dashboards = await DashboardModel.find({}).lean();
  return NextResponse.json(dashboards);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  await connectDb();
  
  const dashboard = await DashboardModel.create({
    id: `dash-${uuid().slice(0, 8)}`,
    client_name: body.client_name || "",
    contents: body.contents || [],
    status: body.status || "To Be Started",
    date_created: new Date().toISOString().split("T")[0],
    date_completed: body.date_completed || null,
    notes: body.notes || "",
  });
  
  return NextResponse.json(dashboard, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  if (!body.id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }
  
  await connectDb();
  
  // Update or insert based on the `id` field
  const saved = await DashboardModel.findOneAndUpdate(
    { id: body.id },
    body,
    { new: true, upsert: true }
  );
  
  return NextResponse.json(saved);
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }
  
  await connectDb();
  await DashboardModel.findOneAndDelete({ id });
  
  return NextResponse.json({ ok: true });
}
