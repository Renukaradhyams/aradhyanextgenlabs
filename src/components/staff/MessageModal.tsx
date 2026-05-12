import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, X, Users, MessageSquare, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/GlassCard";
import { api, Doctor } from "@/lib/api";
import { useNotifications } from "@/contexts/NotificationContext";

interface MessageModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MessageModal({ isOpen, onClose }: MessageModalProps) {
  const { addNotification } = useNotifications();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(false);
  const [recipient, setRecipient] = useState<string>("all-doctors");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState<"normal" | "urgent" | "emergency">("normal");

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const data = await api.getDoctors();
        setDoctors(data);
      } catch (err) {
        console.error("Failed to fetch doctors:", err);
      }
    };
    if (isOpen) fetchDocs();
  }, [isOpen]);

  const handleSend = async () => {
    if (!message.trim()) return;
    setLoading(true);
    try {
      let targetRole = "doctor";
      let toUser = recipient;

      if (recipient === "admin") {
        targetRole = "admin";
        toUser = "all";
      } else if (recipient === "all-doctors") {
        targetRole = "doctor";
        toUser = "all";
      }

      await addNotification({
        type: priority === "normal" ? "info" : priority === "urgent" ? "warning" : "error",
        title: `Message from Staff`,
        message: message,
        toUser: toUser,
        targetRole: targetRole,
        priority: priority
      });
      
      setMessage("");
      onClose();
    } catch (err) {
      console.error("Failed to send message:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="w-full max-w-lg"
          >
            <GlassCard className="p-0 overflow-hidden border-primary/20 shadow-2xl">
              <div className="p-6 border-b bg-muted/30 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">Send Message</h3>
                    <p className="text-xs text-muted-foreground">Notify administrators or clinical staff</p>
                  </div>
                </div>
                <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-muted-foreground opacity-70">Recipient</label>
                  <select 
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    className="w-full bg-muted/50 border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                  >
                    <option value="all-doctors">All Doctors</option>
                    <option value="admin">Administrators</option>
                    <optgroup label="Direct Message (Doctors)">
                      {doctors.map(doc => (
                        <option key={doc.id} value={doc.id}>{doc.name}</option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-muted-foreground opacity-70">Priority</label>
                  <div className="flex gap-2">
                    {["normal", "urgent", "emergency"].map((p) => (
                      <button
                        key={p}
                        onClick={() => setPriority(p as any)}
                        className={`flex-1 py-2 px-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                          priority === p 
                            ? (p === 'normal' ? 'bg-primary/10 border-primary text-primary' : p === 'urgent' ? 'bg-amber-500/10 border-amber-500 text-amber-500' : 'bg-destructive/10 border-destructive text-destructive shadow-lg shadow-destructive/10')
                            : 'bg-muted/50 border-transparent text-muted-foreground'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-muted-foreground opacity-70">Message Content</label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Type your instruction or alert here..."
                    className="w-full bg-muted/50 border rounded-xl px-4 py-3 text-sm min-h-[120px] focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
                  />
                </div>
              </div>

              <div className="p-6 bg-muted/30 border-t flex gap-3">
                <Button variant="outline" onClick={onClose} className="flex-1 rounded-xl h-12 font-bold uppercase tracking-widest text-xs">
                  Cancel
                </Button>
                <Button 
                  onClick={handleSend} 
                  disabled={loading || !message.trim()}
                  className="flex-2 w-full rounded-xl h-12 bg-primary text-primary-foreground font-bold uppercase tracking-widest text-xs shadow-lg shadow-primary/20 group"
                >
                  {loading ? "Sending..." : (
                    <>
                      Send Alert
                      <Send className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                    </>
                  )}
                </Button>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
