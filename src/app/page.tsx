"use client";

import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  CheckCircle2,
  Wrench,
  Ticket,
  Clock,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Dashboard, Ticket as TicketType } from "@/lib/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const STATUS_COLORS: Record<string, string> = {
  "To Be Started": "#6b7280",
  "In Progress": "#3b82f6",
  "Near Completion": "#eab308",
  Completed: "#22c55e",
  Maintenance: "#a855f7",
};

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function DashboardPage() {
  const [dashboards, setDashboards] = useState<Dashboard[]>([]);
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/dashboards").then((r) => r.json()),
      fetch("/api/tickets").then((r) => r.json()),
    ]).then(([d, t]) => {
      setDashboards(d);
      setTickets(t);
      setLoading(false);
    });
  }, []);

  const stats = useMemo(() => {
    const total = dashboards.length;
    const completed = dashboards.filter((d) => d.status === "Completed").length;
    const maintenance = dashboards.filter(
      (d) => d.status === "Maintenance"
    ).length;
    const activeTickets = tickets.filter(
      (t) => t.status !== "Completed"
    ).length;
    const nearCompletion = dashboards.filter(
      (d) => d.status === "Near Completion"
    ).length;
    return { total, completed, maintenance, activeTickets, nearCompletion };
  }, [dashboards, tickets]);

  const statusDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    dashboards.forEach((d) => {
      counts[d.status] = (counts[d.status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [dashboards]);

  const completionTimeline = useMemo(() => {
    const completed = dashboards.filter((d) => d.date_completed);
    const byMonth: Record<string, number> = {};
    completed.forEach((d) => {
      if (d.date_completed) {
        const month = d.date_completed.slice(0, 7);
        byMonth[month] = (byMonth[month] || 0) + 1;
      }
    });
    return Object.entries(byMonth)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, count]) => ({
        month: new Date(month + "-01").toLocaleDateString("en-US", {
          month: "short",
          year: "numeric",
        }),
        count,
      }));
  }, [dashboards]);

  const summaryCards = [
    {
      title: "Total Dashboards",
      value: stats.total,
      icon: LayoutDashboard,
      color: "from-blue-500/20 to-blue-600/10",
      iconColor: "text-blue-400",
    },
    {
      title: "Completed",
      value: stats.completed,
      icon: CheckCircle2,
      color: "from-green-500/20 to-green-600/10",
      iconColor: "text-green-400",
    },
    {
      title: "Maintenance",
      value: stats.maintenance,
      icon: Wrench,
      color: "from-purple-500/20 to-purple-600/10",
      iconColor: "text-purple-400",
    },
    {
      title: "Active Tickets",
      value: stats.activeTickets,
      icon: Ticket,
      color: "from-orange-500/20 to-orange-600/10",
      iconColor: "text-orange-400",
    },
    {
      title: "Near Completion",
      value: stats.nearCompletion,
      icon: Clock,
      color: "from-yellow-500/20 to-yellow-600/10",
      iconColor: "text-yellow-400",
    },
  ];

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
      className="space-y-8"
    >
      {/* Header */}
      <motion.div variants={item}>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Overview of the Dashlabs.ai Data Team&apos;s work
        </p>
      </motion.div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {summaryCards.map((card) => (
          <motion.div key={card.title} variants={item}>
            <Card className="relative overflow-hidden border-border/50 hover:border-border transition-colors">
              <div
                className={`absolute inset-0 bg-gradient-to-br ${card.color} opacity-50`}
              />
              <CardContent className="relative p-5">
                <div className="flex items-center justify-between mb-3">
                  <card.icon className={`w-5 h-5 ${card.iconColor}`} />
                </div>
                <p className="text-3xl font-bold">{card.value}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {card.title}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Completion Timeline */}
        <motion.div variants={item}>
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="text-sm font-medium">
                Dashboard Completions Over Time
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={completionTimeline}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                        color: "hsl(var(--foreground))",
                      }}
                    />
                    <Bar
                      dataKey="count"
                      fill="#4361EE"
                      radius={[6, 6, 0, 0]}
                      name="Completed"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Status Distribution */}
        <motion.div variants={item}>
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="text-sm font-medium">
                Dashboard Status Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {statusDistribution.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={STATUS_COLORS[entry.name] || "#6b7280"}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                        color: "hsl(var(--foreground))",
                      }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: 12 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
