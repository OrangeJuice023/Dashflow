import { NextRequest, NextResponse } from "next/server";
import connectDb from "@/lib/mongoose";
import { TicketModel } from "@/lib/models";
import { v4 as uuid } from "uuid";

export async function GET() {
  await connectDb();
  // Sort by order_index so the Kanban board renders correctly
  const tickets = await TicketModel.find({}).sort({ order_index: 1 }).lean();
  return NextResponse.json(tickets);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  await connectDb();

  // Handle status-only update (drag and drop)
  if (body.action === "move") {
    const result = await TicketModel.findOneAndUpdate(
      { id: body.id },
      { 
        status: body.status, 
        order_index: body.order_index ?? 0,
        updated_at: new Date().toISOString().split("T")[0]
      },
      { new: true }
    );
    if (!result) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }
    return NextResponse.json(result);
  }

  // Create new ticket
  const ticket = await TicketModel.create({
    id: `TKT-${uuid().slice(0, 6).toUpperCase()}`,
    title: body.title || "",
    description: body.description || "",
    assigned_to: body.assigned_to || "",
    priority: body.priority || "Medium",
    status: body.status || "Open",
    related_dashboard: body.related_dashboard || "",
    order_index: body.order_index ?? 0,
    created_at: new Date().toISOString().split("T")[0],
    updated_at: new Date().toISOString().split("T")[0],
  });
  
  return NextResponse.json(ticket, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  if (!body.id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }
  
  await connectDb();
  body.updated_at = new Date().toISOString().split("T")[0];
  
  const saved = await TicketModel.findOneAndUpdate(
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
  const deleted = await TicketModel.findOneAndDelete({ id });
  
  if (!deleted) {
    return NextResponse.json({ error: "Ticket not found or already deleted", id }, { status: 404 });
  }
  
  return NextResponse.json({ ok: true, id });
}
