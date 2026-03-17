"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import { Plus, Search, Filter, Edit2, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
import { Textarea } from "@/components/ui/textarea";
import type { Dashboard, DashboardStatus } from "@/lib/types";

const STATUS_CONFIG: Record<
  DashboardStatus,
  { color: string; bg: string }
> = {
  "To Be Started": { color: "text-gray-600", bg: "bg-gray-500/15" },
  "In Progress": { color: "text-blue-600", bg: "bg-blue-500/15" },
  "Near Completion": { color: "text-yellow-600", bg: "bg-yellow-500/15" },
  Completed: { color: "text-green-600", bg: "bg-green-500/15" },
  Maintenance: { color: "text-purple-600", bg: "bg-purple-500/15" },
};

const ALL_STATUSES: DashboardStatus[] = [
  "To Be Started",
  "In Progress",
  "Near Completion",
  "Completed",
  "Maintenance",
];

const emptyDashboard: Partial<Dashboard> = {
  client_name: "",
  contents: [],
  status: "To Be Started",
  notes: "",
  date_completed: null,
};

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
};

export default function TrackerPage() {
  const [dashboards, setDashboards] = useState<Dashboard[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Partial<Dashboard>>(emptyDashboard);
  const [contentInput, setContentInput] = useState("");

  const fetchDashboards = useCallback(async () => {
    const res = await fetch("/api/dashboards");
    const data = await res.json();
    setDashboards(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    let ignore = false;
    const doFetch = async () => {
      if (!ignore) await fetchDashboards();
    };
    doFetch();
    return () => { ignore = true; };
  }, [fetchDashboards]);

  const filtered = useMemo(() => {
    return dashboards.filter((d) => {
      const matchSearch = d.client_name
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchStatus =
        statusFilter === "all" || d.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [dashboards, search, statusFilter]);

  const openNew = () => {
    setEditing({ ...emptyDashboard });
    setContentInput("");
    setModalOpen(true);
  };

  const openEdit = (d: Dashboard) => {
    setEditing({ ...d });
    setContentInput(d.contents.join("\n"));
    setModalOpen(true);
  };

  const handleSave = async () => {
    const contents = contentInput
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const payload = { ...editing, contents };

    if (editing.id) {
      await fetch("/api/dashboards", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } else {
      await fetch("/api/dashboards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    }
    setModalOpen(false);
    fetchDashboards();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/dashboards?id=${id}`, { method: "DELETE" });
    fetchDashboards();
  };

  const progressPercent = (status: DashboardStatus) => {
    const map: Record<DashboardStatus, number> = {
      "To Be Started": 0,
      "In Progress": 35,
      "Near Completion": 75,
      Completed: 100,
      Maintenance: 100,
    };
    return map[status];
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
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Header */}
      <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Dashboard Tracker
          </h1>
          <p className="text-muted-foreground mt-1">
            Track Looker Studio dashboards per client
          </p>
        </div>
        <Button onClick={openNew} className="gap-2">
          <Plus className="w-4 h-4" />
          Add Dashboard
        </Button>
      </motion.div>

      {/* Filters */}
      <motion.div variants={item} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search clients..."
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Filter status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {ALL_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </motion.div>

      {/* Table */}
      <motion.div variants={item}>
        <Card className="border-border/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left p-4 font-medium text-muted-foreground">Client</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Contents</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Progress</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Created</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Completed</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Notes</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((d) => {
                  const cfg = STATUS_CONFIG[d.status];
                  const progress = progressPercent(d.status);
                  return (
                    <motion.tr
                      key={d.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                    >
                      <td className="p-4 font-medium">{d.client_name}</td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1">
                          {d.contents.map((c, i) => (
                            <Badge
                              key={i}
                              variant="outline"
                              className="text-xs whitespace-nowrap"
                            >
                              {c}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.color} ${cfg.bg}`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {d.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="w-20 h-1.5 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${progress}%`,
                              backgroundColor:
                                STATUS_CONFIG[d.status].color.replace(
                                  "text-",
                                  ""
                                ) || "#6b7280",
                              background:
                                d.status === "Completed"
                                  ? "#22c55e"
                                  : d.status === "Near Completion"
                                  ? "#eab308"
                                  : d.status === "In Progress"
                                  ? "#3b82f6"
                                  : d.status === "Maintenance"
                                  ? "#a855f7"
                                  : "#6b7280",
                            }}
                          />
                        </div>
                      </td>
                      <td className="p-4 text-muted-foreground text-xs">
                        {d.date_created}
                      </td>
                      <td className="p-4 text-muted-foreground text-xs">
                        {d.date_completed || "—"}
                      </td>
                      <td className="p-4 text-muted-foreground text-xs max-w-[160px] truncate">
                        {d.notes || "—"}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openEdit(d)}
                            className="p-1.5 rounded-md hover:bg-accent transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(d.id)}
                            className="p-1.5 rounded-md hover:bg-destructive/20 text-destructive transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="p-8 text-center text-muted-foreground"
                    >
                      No dashboards found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </motion.div>

      {/* Add / Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editing.id ? "Edit Dashboard" : "New Dashboard"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Client Name
              </label>
              <Input
                value={editing.client_name || ""}
                onChange={(e) =>
                  setEditing({ ...editing, client_name: e.target.value })
                }
                placeholder="e.g. Shalom"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Contents (one per line)
              </label>
              <Textarea
                value={contentInput}
                onChange={(e) => setContentInput(e.target.value)}
                placeholder="Patient Service (Operations)&#10;Patient Results / APE"
                rows={4}
              />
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
                    status: v as DashboardStatus,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ALL_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Date Completed
              </label>
              <Input
                type="date"
                value={editing.date_completed || ""}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    date_completed: e.target.value || null,
                  })
                }
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Notes
              </label>
              <Textarea
                value={editing.notes || ""}
                onChange={(e) =>
                  setEditing({ ...editing, notes: e.target.value })
                }
                placeholder="Additional notes..."
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              {editing.id ? "Save Changes" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
