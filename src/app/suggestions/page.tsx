"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Send, MessageSquare, RefreshCw, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { Suggestion } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

const AVATAR_COLORS = [
  "from-blue-500 to-cyan-400",
  "from-purple-500 to-pink-400",
  "from-emerald-500 to-teal-400",
  "from-orange-500 to-yellow-400",
  "from-indigo-500 to-violet-400",
];

function getAvatarColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export default function SuggestionsPage() {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [author, setAuthor] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const fetchSuggestions = useCallback(async () => {
    const res = await fetch("/api/suggestions");
    const data = await res.json();
    setSuggestions(data.sort((a: Suggestion, b: Suggestion) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    ));
    setLoading(false);
  }, []);

  useEffect(() => {
    let ignore = false;
    
    const doFetch = async () => {
      await fetchSuggestions();
    };

    if (!ignore) doFetch();
    
    // Poll every 15s
    const interval = setInterval(() => {
      if (!ignore) fetchSuggestions();
    }, 15000);
    
    return () => { 
      ignore = true;
      clearInterval(interval); 
    };
  }, [fetchSuggestions]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSending(true);
    await fetch("/api/suggestions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author: author.trim() || "Anonymous", message: message.trim() }),
    });
    setMessage("");
    setSending(false);
    fetchSuggestions();
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    console.log("handleDelete initiated for suggestion ID:", id);
    
    const confirmed = window.confirm("Are you sure you want to delete this suggestion?");
    console.log("Confirmation result:", confirmed);
    
    if (!confirmed) return;
    
    try {
      console.log("Sending DELETE request to /api/suggestions?id=" + id);
      const res = await fetch(`/api/suggestions?id=${id}`, {
        method: "DELETE",
      });
      
      console.log("Response status:", res.status);
      
      if (res.ok) {
        console.log("Suggestion deleted successfully remotely.");
        setSuggestions(prev => prev.filter(s => s.id !== id));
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
      className="max-w-2xl mx-auto space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Suggestions</h1>
          <p className="text-muted-foreground mt-1">
            Propose workflow improvements for the team
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={fetchSuggestions}
          className="text-muted-foreground"
        >
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>

      {/* New Suggestion Form */}
      <Card className="border-border/50">
        <CardContent className="p-4">
          <form onSubmit={handleSubmit} className="space-y-3">
            <Input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Your name"
              className="max-w-xs"
            />
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share a suggestion or feedback..."
              rows={3}
            />
            <div className="flex justify-end">
              <Button type="submit" disabled={sending || !message.trim()} className="gap-2">
                <Send className="w-4 h-4" />
                {sending ? "Sending..." : "Post"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Message Feed */}
      <motion.div variants={container} initial="hidden" animate="show" className="space-y-3">
        {suggestions.map((s) => {
          const initials = s.author
            .split(" ")
            .map((w) => w[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);
          const colorClass = getAvatarColor(s.author);

          return (
            <motion.div key={s.id} variants={item}>
              <Card className="border-border/50 hover:border-border/80 transition-colors">
                <CardContent className="p-4">
                  <div className="flex gap-3">
                    <Avatar className="w-9 h-9 shrink-0">
                      <AvatarFallback
                        className={`bg-gradient-to-br ${colorClass} text-white text-xs font-semibold`}
                      >
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{s.author}</span>
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(s.created_at), {
                              addSuffix: true,
                            })}
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-6 h-6 text-slate-400 hover:text-red-500 hover:bg-red-50"
                          onClick={(e) => handleDelete(e, s.id)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                      <p className="text-sm text-foreground/80 leading-relaxed">
                        {s.message}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}

        {suggestions.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <MessageSquare className="w-10 h-10 mb-3 opacity-40" />
            <p className="text-sm">No suggestions yet. Be the first!</p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
