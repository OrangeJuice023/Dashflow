import { promises as fs } from "fs";
import path from "path";
import { DbData, Dashboard, Ticket, Suggestion } from "./types";
import seedData from "@/data/seed.json";

const DB_PATH = path.join(process.cwd(), "src", "data", "db.json");

async function readDb(): Promise<DbData> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(raw) as DbData;
  } catch {
    // If db.json doesn't exist, seed it
    await writeDb(seedData as DbData);
    return seedData as DbData;
  }
}

async function writeDb(data: DbData): Promise<void> {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

// ─── Dashboards ───────────────────────────────────────────
export async function getDashboards(): Promise<Dashboard[]> {
  const db = await readDb();
  return db.dashboards;
}

export async function getDashboardById(id: string): Promise<Dashboard | undefined> {
  const db = await readDb();
  return db.dashboards.find((d) => d.id === id);
}

export async function upsertDashboard(dashboard: Dashboard): Promise<Dashboard> {
  const db = await readDb();
  const idx = db.dashboards.findIndex((d) => d.id === dashboard.id);
  if (idx >= 0) {
    db.dashboards[idx] = dashboard;
  } else {
    db.dashboards.push(dashboard);
  }
  await writeDb(db);
  return dashboard;
}

export async function deleteDashboard(id: string): Promise<void> {
  const db = await readDb();
  db.dashboards = db.dashboards.filter((d) => d.id !== id);
  await writeDb(db);
}

// ─── Tickets ──────────────────────────────────────────────
export async function getTickets(): Promise<Ticket[]> {
  const db = await readDb();
  return db.tickets;
}

export async function getTicketById(id: string): Promise<Ticket | undefined> {
  const db = await readDb();
  return db.tickets.find((t) => t.id === id);
}

export async function upsertTicket(ticket: Ticket): Promise<Ticket> {
  const db = await readDb();
  const idx = db.tickets.findIndex((t) => t.id === ticket.id);
  if (idx >= 0) {
    db.tickets[idx] = { ...ticket, updated_at: new Date().toISOString().split("T")[0] };
  } else {
    db.tickets.push(ticket);
  }
  await writeDb(db);
  return ticket;
}

export async function updateTicketStatus(
  id: string,
  status: Ticket["status"],
  order_index: number
): Promise<Ticket | null> {
  const db = await readDb();
  const ticket = db.tickets.find((t) => t.id === id);
  if (!ticket) return null;
  ticket.status = status;
  ticket.order_index = order_index;
  ticket.updated_at = new Date().toISOString().split("T")[0];
  await writeDb(db);
  return ticket;
}

export async function deleteTicket(id: string): Promise<void> {
  const db = await readDb();
  db.tickets = db.tickets.filter((t) => t.id !== id);
  await writeDb(db);
}

// ─── Suggestions ──────────────────────────────────────────
export async function getSuggestions(): Promise<Suggestion[]> {
  const db = await readDb();
  return db.suggestions;
}

export async function addSuggestion(suggestion: Suggestion): Promise<Suggestion> {
  const db = await readDb();
  db.suggestions.push(suggestion);
  await writeDb(db);
  return suggestion;
}
