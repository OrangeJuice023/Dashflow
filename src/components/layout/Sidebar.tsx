"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Table2,
  KanbanSquare,
  MessageSquare,
  Menu,
  X,
  ChevronLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tracker", label: "Tracker", icon: Table2 },
  { href: "/tickets", label: "Tickets", icon: KanbanSquare },
  { href: "/suggestions", label: "Suggestions", icon: MessageSquare },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile header bar — Dashlabs light theme */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3 bg-white border-b border-sidebar-border shadow-sm">
        <div className="flex items-center gap-2">
          {/* Dashlabs Logo Image */}
          <div className="relative w-[120px] h-[32px] shrink-0">
            <Image 
              src="/dashlabs-logo.png" 
              alt="Dashlabs.ai" 
              fill
              className="object-contain"
              priority
            />
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors"
          aria-label="Open navigation"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <AnimatePresence mode="wait">
        <motion.aside
          initial={false}
          animate={{
            width: collapsed ? 72 : 256,
            x: mobileOpen ? 0 : undefined,
          }}
          className={cn(
            "fixed top-0 left-0 z-50 h-screen flex flex-col bg-sidebar border-r border-sidebar-border transition-[width] duration-300",
            "lg:relative lg:translate-x-0",
            !mobileOpen && "max-lg:-translate-x-full"
          )}
        >
          {/* Logo area — Dashlabs-style light header */}
          <div className="flex items-center justify-between px-4 h-16 bg-white border-b border-sidebar-border shrink-0">
            <div className="flex items-center gap-3 overflow-hidden">
              {/* Dashlabs Official Logo Image */}
              {!collapsed ? (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className="relative w-[140px] h-[32px] shrink-0 pt-1"
                >
                  <Image 
                    src="/dashlabs-logo.png" 
                    alt="Dashlabs.ai" 
                    fill
                    className="object-contain"
                    priority
                  />
                </motion.div>
              ) : (
                <div className="w-8 h-8 flex items-center justify-center shrink-0">
                  <div className="w-6 h-6 rounded bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                    D
                  </div>
                </div>
              )}
            </div>

            {/* Close on mobile / Collapse on desktop */}
            <button
              onClick={() => {
                if (mobileOpen) setMobileOpen(false);
                else setCollapsed((c) => !c);
              }}
              className="p-1.5 rounded-md hover:bg-slate-100 transition-colors lg:flex hidden text-slate-400 hover:text-slate-600"
              aria-label="Toggle sidebar"
            >
              <ChevronLeft
                className={cn(
                  "w-4 h-4 transition-transform duration-300",
                  collapsed && "rotate-180"
                )}
              />
            </button>
            <button
              onClick={() => setMobileOpen(false)}
              className="p-1.5 rounded-md hover:bg-slate-100 transition-colors lg:hidden text-slate-400 hover:text-slate-600"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                    isActive
                      ? "text-blue-700"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-100/80"
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeNav"
                      className="absolute inset-0 rounded-lg bg-blue-50 border border-blue-100"
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    />
                  )}
                  <item.icon className={cn("w-5 h-5 shrink-0 relative z-10", isActive && "text-blue-600")} />
                  {!collapsed && (
                    <span className="relative z-10 whitespace-nowrap">
                      {item.label}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Footer — Team info */}
          <div className="border-t border-sidebar-border p-4 shrink-0">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#4361EE] to-[#6C63FF] flex items-center justify-center shrink-0 shadow-inner">
                <span className="text-white text-[10px] font-bold">DT</span>
              </div>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="min-w-0"
                >
                  <p className="text-sm font-medium truncate">Data Team</p>
                  <p className="text-xs text-muted-foreground truncate">
                    Dashlabs.ai
                  </p>
                </motion.div>
              )}
            </div>
          </div>
        </motion.aside>
      </AnimatePresence>
    </>
  );
}
