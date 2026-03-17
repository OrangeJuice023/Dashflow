export type DashboardStatus =
  | "To Be Started"
  | "In Progress"
  | "Near Completion"
  | "Completed"
  | "Maintenance";

export type TicketStatus = "Open" | "In Progress" | "Review" | "Completed";

export type TicketPriority = "Low" | "Medium" | "High" | "Urgent";

export interface Dashboard {
  id: string;
  client_name: string;
  contents: string[];
  status: DashboardStatus;
  date_created: string;
  date_completed: string | null;
  notes: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  requested_by: string;
  assigned_to: string;
  priority: TicketPriority;
  status: TicketStatus;
  related_dashboard: string;
  order_index: number;
  date_created: string;
  updated_at: string;
}

export interface Suggestion {
  id: string;
  author: string;
  message: string;
  created_at: string;
}

export interface DbData {
  dashboards: Dashboard[];
  tickets: Ticket[];
  suggestions: Suggestion[];
}
