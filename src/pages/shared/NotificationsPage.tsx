import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Trash2, CheckCircle, Clock, Filter, Search, ChevronRight, Info, AlertTriangle, XCircle, Trash } from "lucide-react";
import { useNotifications, Notification } from "@/contexts/NotificationContext";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

const typeConfig: Record<string, { icon: any; color: string; label: string }> = {
  info: { icon: Info, color: "text-blue-600 bg-blue-50 dark:bg-blue-900/20", label: "Information" },
  success: { icon: CheckCircle, color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20", label: "Success" },
  warning: { icon: AlertTriangle, color: "text-amber-600 bg-amber-50 dark:bg-amber-900/20", label: "Warning" },
  error: { icon: XCircle, color: "text-rose-600 bg-rose-50 dark:bg-rose-900/20", label: "Critical" },
};

function timeAgo(dateInput: string) {
  const date = new Date(dateInput);
  const mins = Math.floor((Date.now() - date.getTime()) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function NotificationsPage({ layout: Layout }: { layout: any }) {
  const { notifications, markAsRead, markAllAsRead, clearAll } = useNotifications();
  const [filter, setFilter] = useState<"all" | "unread" | "urgent">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = (Array.isArray(notifications) ? notifications : []).filter(n => {
    const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         n.message.toLowerCase().includes(searchQuery.toLowerCase());
    if (filter === "unread") return !n.isRead && matchesSearch;
    if (filter === "urgent") return (n.priority === "urgent" || n.priority === "emergency") && matchesSearch;
    return matchesSearch;
  });

  return (
    <Layout title="Notifications" subtitle="Stay updated with clinic activities and alerts">
       <div className="space-y-6">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
             <div className="flex bg-muted p-1 rounded-xl w-full md:w-auto">
                <button 
                  onClick={() => setFilter("all")}
                  className={cn("flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all", filter === "all" ? "bg-background text-primary shadow-sm" : "text-muted-foreground hover:text-foreground")}
                >
                  All
                </button>
                <button 
                  onClick={() => setFilter("unread")}
                  className={cn("flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all", filter === "unread" ? "bg-background text-primary shadow-sm" : "text-muted-foreground hover:text-foreground")}
                >
                  Unread
                </button>
                <button 
                  onClick={() => setFilter("urgent")}
                  className={cn("flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all", filter === "urgent" ? "bg-background text-primary shadow-sm" : "text-muted-foreground hover:text-foreground")}
                >
                  Urgent
                </button>
             </div>

             <div className="flex items-center gap-2 w-full md:w-auto">
                <div className="relative flex-1 md:w-64">
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                   <input 
                      type="text" 
                      placeholder="Search notifications..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-muted/50 border-0 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                   />
                </div>
                <Button variant="outline" size="icon" onClick={markAllAsRead} title="Mark all as read" className="rounded-xl border-primary/20">
                   <CheckCircle className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={clearAll} title="Clear all" className="rounded-xl border-rose-500/20 hover:bg-rose-500/10 text-rose-500">
                   <Trash2 className="w-4 h-4" />
                </Button>
             </div>
          </div>

          <GlassCard className="p-0 overflow-hidden border-primary/10">
             <div className="divide-y divide-border/50">
                <AnimatePresence mode="popLayout">
                   {filtered.length > 0 ? (
                      filtered.map((n, i) => {
                         const config = typeConfig[n.type] || typeConfig.info;
                         const Icon = config.icon;
                         return (
                            <motion.div
                               key={n.id}
                               initial={{ opacity: 0, y: 10 }}
                               animate={{ opacity: 1, y: 0 }}
                               exit={{ opacity: 0, x: 20 }}
                               transition={{ delay: i * 0.05 }}
                               onClick={() => !n.isRead && markAsRead(n.id)}
                               className={cn(
                                  "group p-5 flex items-start gap-4 transition-all duration-200 cursor-pointer overflow-hidden relative",
                                  !n.isRead ? "bg-primary/5 hover:bg-primary/8 shadow-[inset_4px_0_0_0_rgb(var(--primary))]" : "hover:bg-muted/40"
                               )}
                            >
                               <div className={cn("p-2.5 rounded-2xl shrink-0 mt-1", config.color)}>
                                  <Icon className="w-5 h-5" />
                               </div>
                               <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between gap-4 mb-1">
                                     <h4 className="font-bold text-foreground group-hover:text-primary transition-colors truncate">{n.title}</h4>
                                     <span className="text-[10px] font-medium text-muted-foreground tabular-nums whitespace-nowrap">{timeAgo(n.createdAt)}</span>
                                  </div>
                                  <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 mb-3">{n.message}</p>
                                  <div className="flex items-center gap-3">
                                     <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg bg-muted text-muted-foreground/80">From: {n.fromUser}</span>
                                     {n.priority !== "normal" && (
                                        <span className={cn(
                                          "text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg",
                                          n.priority === "urgent" ? "bg-amber-500/10 text-amber-600" : "bg-rose-500/10 text-rose-600"
                                        )}>
                                          {n.priority}
                                        </span>
                                     )}
                                  </div>
                               </div>
                               <div className="shrink-0 flex items-center h-full self-center opacity-0 group-hover:opacity-100 transition-opacity">
                                  <Button variant="ghost" size="sm" className="rounded-lg h-8 w-8 p-0 text-muted-foreground hover:text-primary">
                                     <ChevronRight className="w-4 h-4" />
                                  </Button>
                               </div>
                            </motion.div>
                         );
                      })
                   ) : (
                      <div className="p-20 text-center">
                         <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Bell className="w-8 h-8 text-muted-foreground/40" />
                         </div>
                         <h3 className="text-lg font-bold text-foreground">No notifications found</h3>
                         <p className="text-sm text-muted-foreground mt-1 px-4">You're all caught up! New alerts will appear here when they arrive.</p>
                      </div>
                   )}
                </AnimatePresence>
             </div>
          </GlassCard>
       </div>
    </Layout>
  );
}
