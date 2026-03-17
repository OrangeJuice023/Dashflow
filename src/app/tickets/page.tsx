"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Plus, GripVertical, Calendar, User, Flag, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import type { Ticket, TicketStatus, TicketPriority } from "@/lib/types";

const COLUMNS: { id: TicketStatus; label: string; color: string; bg: string }[] = [
  { id: "Open", label: "Open", color: "text-gray-400", bg: "bg-gray-500/15" },
  { id: "In Progress", label: "In Progress", color: "text-blue-400", bg: "bg-blue-500/15" },
  { id: "Review", label: "Review", color: "text-yellow-400", bg: "bg-yellow-500/15" },
  { id: "Completed", label: "Completed", color: "text-green-400", bg: "bg-green-500/15" },
];

const PRIORITY_CONFIG: Record<TicketPriority, { color: string; bg: string }> = {
  Low: { color: "text-gray-400", bg: "bg-gray-500/15" },
  Medium: { color: "text-blue-400", bg: "bg-blue-500/15" },
  High: { color: "text-orange-400", bg: "bg-orange-500/15" },
  Urgent: { color: "text-red-400", bg: "bg-red-500/15" },
};

const emptyTicket: Partial<Ticket> = {
  title: "",
  description: "",
  requested_by: "",
  assigned_to: "",
  priority: "Medium",
  status: "Open",
  related_dashboard: "",
};

// ─── Sortable Ticket Card ───────────────────────────────
function SortableTicketCard({
  ticket,
  onClick,
}: {
  ticket: Ticket;
  onClick: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: ticket.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const pcfg = PRIORITY_CONFIG[ticket.priority];

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <Card
        className={`cursor-pointer border-border/50 hover:border-border/80 transition-all group ${
          isDragging ? "shadow-xl ring-2 ring-primary/20" : ""
        }`}
        onClick={onClick}
      >
        <CardContent className="p-3.5 space-y-2.5">
          <div className="flex items-start gap-2">
            <button
              {...listeners}
              className="mt-0.5 p-0.5 rounded opacity-0 group-hover:opacity-60 hover:!opacity-100 transition-opacity cursor-grab active:cursor-grabbing"
              onClick={(e) => e.stopPropagation()}
            >
              <GripVertical className="w-3.5 h-3.5" />
            </button>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium leading-tight truncate">
                {ticket.title}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5 truncate">
                {ticket.id}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${pcfg.color} ${pcfg.bg}`}
            >
              <Flag className="w-2.5 h-2.5" />
              {ticket.priority}
            </span>
            {ticket.related_dashboard && (
              <Badge variant="outline" className="text-[10px] py-0">
                {ticket.related_dashboard}
              </Badge>
            )}
          </div>

          <div className="flex items-center justify-between text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <User className="w-3 h-3" />
              {ticket.assigned_to || "Unassigned"}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {ticket.date_created}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Overlay Card (shown while dragging) ──────────────────
function TicketOverlay({ ticket }: { ticket: Ticket }) {
  const pcfg = PRIORITY_CONFIG[ticket.priority];
  return (
    <Card className="border-border shadow-2xl ring-2 ring-primary/30 rotate-2 w-[260px]">
      <CardContent className="p-3.5 space-y-2">
        <p className="text-sm font-medium truncate">{ticket.title}</p>
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${pcfg.color} ${pcfg.bg}`}
        >
          <Flag className="w-2.5 h-2.5" />
          {ticket.priority}
        </span>
      </CardContent>
    </Card>
  );
}

// ─── Droppable Column ─────────────────────────────────────
function KanbanColumn({
  column,
  tickets,
  onCardClick,
}: {
  column: (typeof COLUMNS)[number];
  tickets: Ticket[];
  onCardClick: (t: Ticket) => void;
}) {
  return (
    <div className="flex flex-col min-w-[280px] w-[280px] shrink-0 lg:w-auto lg:flex-1">
      <div className="flex items-center gap-2 mb-3 px-1">
        <span
          className={`w-2 h-2 rounded-full ${column.bg} ${column.color}`}
          style={{ boxShadow: "0 0 6px currentColor" }}
        />
        <h3 className="text-sm font-semibold">{column.label}</h3>
        <span className="text-xs text-muted-foreground ml-auto">
          {tickets.length}
        </span>
      </div>

      <SortableContext
        items={tickets.map((t) => t.id)}
        strategy={verticalListSortingStrategy}
      >
        <div
          className={`flex-1 space-y-2.5 p-2 rounded-xl bg-muted/20 border border-border/30 min-h-[200px]`}
        >
          {tickets.map((t) => (
            <SortableTicketCard
              key={t.id}
              ticket={t}
              onClick={() => onCardClick(t)}
            />
          ))}
          {tickets.length === 0 && (
            <div className="flex items-center justify-center h-24 text-xs text-muted-foreground">
              Drop tickets here
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────
export default function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Partial<Ticket>>(emptyTicket);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  );

  const fetchTickets = useCallback(async () => {
    const res = await fetch("/api/tickets");
    const data = await res.json();
    setTickets(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    let ignore = false;
    const doFetch = async () => {
      if (!ignore) await fetchTickets();
    };
    doFetch();
    return () => { ignore = true; };
  }, [fetchTickets]);

  const ticketsByStatus = (status: TicketStatus) =>
    tickets
      .filter((t) => t.status === status)
      .sort((a, b) => a.order_index - b.order_index);

  const handleDragStart = (event: DragStartEvent) => {
    const ticket = tickets.find((t) => t.id === event.active.id);
    setActiveTicket(ticket || null);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeTicket = tickets.find((t) => t.id === active.id);
    if (!activeTicket) return;

    // Find the column we're dragging over
    const overTicket = tickets.find((t) => t.id === over.id);
    const overStatus = overTicket?.status;

    if (overStatus && activeTicket.status !== overStatus) {
      setTickets((prev) =>
        prev.map((t) =>
          t.id === active.id ? { ...t, status: overStatus } : t
        )
      );
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTicket(null);

    if (!over) return;

    const ticket = tickets.find((t) => t.id === active.id);
    if (!ticket) return;

    // If dropped on a column header area or another ticket, update
    const overTicket = tickets.find((t) => t.id === over.id);
    const finalStatus = overTicket?.status || ticket.status;

    // Reorder within the same column
    const columnTickets = tickets.filter((t) => t.status === finalStatus);
    const oldIndex = columnTickets.findIndex((t) => t.id === active.id);
    const newIndex = columnTickets.findIndex((t) => t.id === over.id);

    if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
      const reordered = arrayMove(columnTickets, oldIndex, newIndex);
      const updated = tickets.map((t) => {
        if (t.status === finalStatus) {
          const idx = reordered.findIndex((r) => r.id === t.id);
          return idx >= 0 ? { ...t, order_index: idx } : t;
        }
        return t;
      });
      setTickets(updated);
    }

    // Save to API
    await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "move",
        id: ticket.id,
        status: finalStatus,
        order_index: overTicket
          ? tickets.filter((t) => t.status === finalStatus).indexOf(overTicket)
          : 0,
      }),
    });
  };

  const openNew = () => {
    setEditing({ ...emptyTicket });
    setModalOpen(true);
  };

  const openDetail = (t: Ticket) => {
    setEditing({ ...t });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (editing.id) {
      await fetch("/api/tickets", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
    } else {
      await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
    }
    setModalOpen(false);
    fetchTickets();
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!editing.id) {
      console.error("Cannot delete ticket: editing.id is missing");
      return;
    }

    console.log("handleDelete initiated for ticket ID:", editing.id);
    
    const confirmed = window.confirm("Are you sure you want to delete this ticket?");
    console.log("Confirmation result:", confirmed);

    if (!confirmed) return;
    
    try {
      console.log("Sending DELETE request to /api/tickets?id=" + editing.id);
      const res = await fetch(`/api/tickets?id=${editing.id}`, {
        method: "DELETE",
      });
      
      console.log("Response status:", res.status);
      
      if (res.ok) {
        console.log("Ticket deleted successfully remotely.");
        setModalOpen(false);
        fetchTickets();
      } else {
        const err = await res.json();
        console.error("Delete failed on server:", err);
        alert(`Delete failed: ${err.error || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Fetch error during deletion:", error);
      alert("A network error occurred while trying to delete.");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tickets</h1>
          <p className="text-muted-foreground mt-1">
            Kanban board — drag tickets between columns
          </p>
        </div>
        <Button onClick={openNew} className="gap-2">
          <Plus className="w-4 h-4" />
          New Ticket
        </Button>
      </div>

      {/* Kanban Board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4">
          {COLUMNS.map((col) => (
            <KanbanColumn
              key={col.id}
              column={col}
              tickets={ticketsByStatus(col.id)}
              onCardClick={openDetail}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTicket ? <TicketOverlay ticket={activeTicket} /> : null}
        </DragOverlay>
      </DndContext>

      {/* Ticket Detail / Create Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editing.id ? `${editing.id} — ${editing.title}` : "New Ticket"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Title</label>
              <Input
                value={editing.title || ""}
                onChange={(e) =>
                  setEditing({ ...editing, title: e.target.value })
                }
                placeholder="Ticket title"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Description
              </label>
              <Textarea
                value={editing.description || ""}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
                placeholder="Detailed description..."
                rows={4}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">
                  Requested By
                </label>
                <Input
                  value={editing.requested_by || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, requested_by: e.target.value })
                  }
                  placeholder="Requester name"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">
                  Assigned To
                </label>
                <Input
                  value={editing.assigned_to || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, assigned_to: e.target.value })
                  }
                  placeholder="Assignee name"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">
                  Priority
                </label>
                <Select
                  value={editing.priority}
                  onValueChange={(v) =>
                    setEditing({
                      ...editing,
                      priority: v as TicketPriority,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(["Low", "Medium", "High", "Urgent"] as TicketPriority[]).map(
                      (p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">
                  Status
                </label>
                <Select
                  value={editing.status}
                  onValueChange={(v) =>
                    setEditing({
                      ...editing,
                      status: v as TicketStatus,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {COLUMNS.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Related Dashboard ID
              </label>
              <Input
                value={editing.related_dashboard || ""}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    related_dashboard: e.target.value,
                  })
                }
                placeholder="e.g. dash-005"
              />
            </div>
          </div>
          <DialogFooter className="sm:justify-between mt-4">
            {editing.id ? (
              <Button 
                variant="destructive" 
                onClick={(e) => handleDelete(e)} 
                className="gap-2 sm:mr-auto mb-2 sm:mb-0"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </Button>
            ) : (
              <div />
            )}
            <div className="flex gap-2 justify-end w-full sm:w-auto">
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave}>
                {editing.id ? "Save Changes" : "Create Ticket"}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
