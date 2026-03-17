import mongoose, { Schema, Document } from "mongoose";
import { DashboardStatus, TicketStatus, TicketPriority } from "./types";

// ─── Dashboard Schema ───────────────────────────────────────────
export interface IDashboard extends Document {
  id: string; // Keep string ID for frontend compatibility
  client_name: string;
  contents: string[];
  status: DashboardStatus;
  date_created: string;
  date_completed: string | null;
  notes: string;
}

const dashboardSchema = new Schema<IDashboard>({
  id: { type: String, required: true, unique: true },
  client_name: { type: String, required: true },
  contents: { type: [String], default: [] },
  status: { 
    type: String, 
    required: true,
    enum: ["To Be Started", "In Progress", "Near Completion", "Completed", "Maintenance"]
  },
  date_created: { type: String, required: true },
  date_completed: { type: String, default: null },
  notes: { type: String, default: "" },
});

export const DashboardModel = mongoose.models.Dashboard || mongoose.model<IDashboard>("Dashboard", dashboardSchema);

// ─── Ticket Schema ──────────────────────────────────────────────
export interface ITicket extends Document {
  id: string;
  related_dashboard: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  assigned_to: string;
  created_at: string;
  updated_at: string;
  order_index: number;
}

const ticketSchema = new Schema<ITicket>({
  id: { type: String, required: true, unique: true },
  related_dashboard: { type: String, default: "" },
  title: { type: String, required: true },
  description: { type: String, default: "" },
  status: { 
    type: String, 
    required: true,
    enum: ["Open", "In Progress", "Review", "Completed"]
  },
  priority: { 
    type: String, 
    required: true,
    enum: ["Low", "Medium", "High", "Urgent"]
  },
  assigned_to: { type: String, required: true },
  created_at: { type: String, required: true },
  updated_at: { type: String, required: true },
  order_index: { type: Number, required: true },
});

export const TicketModel = mongoose.models.Ticket || mongoose.model<ITicket>("Ticket", ticketSchema);

// ─── Suggestion Schema ──────────────────────────────────────────
export interface ISuggestion extends Document {
  id: string;
  author: string;
  message: string;
  created_at: string;
}

const suggestionSchema = new Schema<ISuggestion>({
  id: { type: String, required: true, unique: true },
  author: { type: String, required: true },
  message: { type: String, required: true },
  created_at: { type: String, required: true },
});

export const SuggestionModel = mongoose.models.Suggestion || mongoose.model<ISuggestion>("Suggestion", suggestionSchema);
