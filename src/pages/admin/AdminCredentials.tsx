import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Key, Users, UserPlus, UserCheck, Shield, Trash2, Edit2, Search, Filter, AlertCircle, Save, X } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { GlassCard } from "@/components/ui/GlassCard";

export default function AdminCredentials() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [credentials, setCredentials] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [form, setForm] = useState({
    userId: "",
    username: "",
    password: "",
    role: "staff",
    displayPassword: ""
  });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [credsRes, usersRes] = await Promise.all([
        api.getCredentials(),
        api.getUsersForCredentials()
      ]);
      setCredentials(Array.isArray(credsRes.data) ? credsRes.data : []);
      setUsers(Array.isArray(usersRes.data) ? usersRes.data : []);
    } catch (err) {
      toast({ title: "Error", description: "Failed to load credentials", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("adminAuthToken")) navigate("/admin/login");
    fetchData();
  }, []);

  const handleSave = async () => {
    if (!form.userId || !form.username || !form.password) {
      toast({ title: "Incomplete Form", description: "Please fill all required fields", variant: "destructive" });
      return;
    }

    try {
      await api.upsertCredentials(form);
      toast({ title: "Success", description: "Credentials updated successfully" });
      setShowModal(false);
      fetchData();
    } catch (err) {
      toast({ title: "Failed", description: "Error saving credentials", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete these credentials?")) {
      try {
        await api.deleteCredentials(id);
        toast({ title: "Deleted", description: "Login credentials removed" });
        fetchData();
      } catch (err) {
        toast({ title: "Error", description: "Failure during deletion", variant: "destructive" });
      }
    }
  };

  const filtered = (Array.isArray(credentials) ? credentials : []).filter(c => 
    c.username.toLowerCase().includes(search.toLowerCase()) || 
    c.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout title="System Credentials" subtitle="Manage logins and passwords for all clinical staff">
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search by username or role..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 rounded-xl"
            />
          </div>
          <Button onClick={() => { setForm({ userId: "", username: "", password: "", role: "staff", displayPassword: "" }); setEditingId(null); setShowModal(true); }} className="rounded-xl bg-gradient-to-r from-primary to-accent border-0 shadow-lg">
            <UserPlus className="w-4 h-4 mr-2" /> Assign New Login
          </Button>
        </div>

        {/* Credentials Table */}
        <GlassCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50 border-b border-border/40">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-muted-foreground opacity-60">User / Identity</th>
                  <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-muted-foreground opacity-60">Access Role</th>
                  <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-muted-foreground opacity-60">Username (Login)</th>
                  <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-muted-foreground opacity-60">Password</th>
                  <th className="px-6 py-4 text-right text-xs font-black uppercase tracking-widest text-muted-foreground opacity-60">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                <AnimatePresence>
                  {isLoading ? (
                    <tr><td colSpan={5} className="text-center py-20 text-muted-foreground font-bold uppercase tracking-widest opacity-30">Synchronizing database...</td></tr>
                  ) : filtered.length === 0 ? (
                    <tr><td colSpan={5} className="text-center py-20 text-muted-foreground italic">No matching credentials found</td></tr>
                  ) : filtered.map((cred, idx) => (
                    <motion.tr 
                      key={cred.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.03 }}
                      className="hover:bg-muted/30 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                            cred.role === 'admin' ? 'bg-rose-500/10 text-rose-500' :
                            cred.role === 'doctor' ? 'bg-emerald-500/10 text-emerald-500' :
                            cred.role === 'staff' ? 'bg-blue-500/10 text-blue-500' : 'bg-amber-500/10 text-amber-500'
                          }`}>
                            {cred.role === 'admin' ? <Shield className="w-5 h-5" /> : (users.find(u => u.id === cred.userId)?.name[0] || 'U')}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-foreground">{users.find(u => u.id === cred.userId)?.name || 'System User'}</p>
                            <p className="text-[10px] text-muted-foreground font-medium">ID: {cred.userId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant="outline" className={`rounded-lg px-3 py-1 text-[10px] font-black uppercase tracking-widest border-0 ${
                          cred.role === 'admin' ? 'bg-rose-500/10 text-rose-500' :
                          cred.role === 'doctor' ? 'bg-emerald-500/10 text-emerald-500' :
                          cred.role === 'staff' ? 'bg-blue-500/10 text-blue-500' : 'bg-amber-500/10 text-amber-500'
                        }`}>
                          {cred.role}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-mono font-medium text-foreground/80">
                        {cred.username}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2 group">
                          <span className="text-sm font-mono border-b border-dashed border-muted-foreground/30 pb-0.5 group-hover:text-primary transition-colors">
                            {cred.displayPassword || '••••••••'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => {
                            setEditingId(cred.id);
                            setForm({
                              userId: cred.userId,
                              username: cred.username,
                              password: "",
                              role: cred.role,
                              displayPassword: cred.displayPassword || ""
                            });
                            setShowModal(true);
                          }}
                          className="h-8 w-8 p-0 rounded-lg hover:bg-primary/10 hover:text-primary"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleDelete(cred.id)}
                          className="h-8 w-8 p-0 rounded-lg hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </GlassCard>

        {/* Modal */}
        <Dialog open={showModal} onOpenChange={setShowModal}>
          <DialogContent className="rounded-3xl max-w-md">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                <Key className="w-6 h-6 text-primary" />
                {editingId ? "Update Credentials" : "Initialize Access"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-widest opacity-60">Identity Selection</Label>
                <Select 
                  disabled={!!editingId}
                  value={form.userId} 
                  onValueChange={(val) => {
                    const u = users.find(u => u.id === val);
                    setForm({ ...form, userId: val, role: u?.role || 'staff' });
                  }}
                >
                  <SelectTrigger className="rounded-xl h-12 bg-muted/20 border-border/40">
                    <SelectValue placeholder="Select existing doctor or staff..." />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    <SelectItem value="admin-manual" className="font-bold text-rose-500">Manual Admin Setup</SelectItem>
                    {users.map(u => (
                      <SelectItem key={u.id} value={u.id}>
                        <div className="flex flex-col">
                          <span className="font-bold">{u.name}</span>
                          <span className="text-[10px] uppercase tracking-widest opacity-50">{u.role}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-widest opacity-60">Login Username</Label>
                <Input 
                  placeholder="e.g., doctor.name@aradhyanextgenlabs.space"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  className="rounded-xl h-12"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-widest opacity-60">Security Password</Label>
                <Input 
                  type="text"
                  placeholder={editingId ? "Leave blank to keep current" : "Enter clinical password"}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value, displayPassword: e.target.value })}
                  className="rounded-xl h-12"
                />
                <p className="text-[10px] text-muted-foreground flex items-center gap-1.5 px-1 py-1">
                  <AlertCircle className="w-3 h-3" /> Note: This password will be visible to Admins.
                </p>
              </div>
            </div>
            <DialogFooter className="gap-3">
              <Button variant="ghost" onClick={() => setShowModal(false)} className="rounded-xl font-bold uppercase tracking-widest text-[10px]">
                Discard
              </Button>
              <Button onClick={handleSave} className="rounded-xl bg-primary text-primary-foreground font-bold uppercase tracking-widest text-[10px] h-12 px-8 flex-1">
                <Save className="w-4 h-4 mr-2" /> {editingId ? "Save Changes" : "Grant Access"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
