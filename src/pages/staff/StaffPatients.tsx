import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Eye, Edit2 } from "lucide-react";
import { StaffLayout } from "@/components/staff/StaffLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api } from "@/lib/api";

export default function StaffPatients() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchPatients = async () => {
    try {
      const data = await api.getPatients();
      setPatients(data);
    } catch (err) {
      console.error("Staff: failed to fetch patients:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    if (!localStorage.getItem("staffAuthToken")) navigate("/staff/login");
    fetchPatients();
  }, [navigate]);

  const filtered = (Array.isArray(patients) ? patients : []).filter((p) =>
    p.name?.toLowerCase().includes(search.toLowerCase()) || p.id?.toString().toLowerCase().includes(search.toLowerCase())
  );

  return (
    <StaffLayout title="Patient Records" subtitle="View all registered patients">
      <div className="bg-card rounded-2xl border p-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search patients..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 rounded-xl" />
          </div>
          <Link to="/staff/add-patient">
            <Button className="rounded-xl bg-gradient-to-r from-primary to-accent border-0">Add Patient</Button>
          </Link>
        </div>
      </div>

      <div className="bg-card rounded-2xl border overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Age</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Doctor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p) => (
                <TableRow key={p.id} className="cursor-pointer hover:bg-muted/5 transition-colors" onClick={() => navigate(`/staff/patients/${p.id}`)}>
                  <TableCell className="font-mono text-xs text-muted-foreground">{p.id}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-xs font-medium uppercase">
                        {p.name?.split(" ").map((n: string) => n[0]).join("")}
                      </div>
                      <span className="font-medium text-foreground">{p.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>{p.age}</TableCell>
                  <TableCell>{p.phone}</TableCell>
                  <TableCell>{p.doctorName || "Unassigned"}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`rounded-lg text-xs ${
                      p.status === "Active" ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"
                    }`}>{p.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 rounded-lg text-primary hover:bg-primary/10"
                        onClick={() => navigate(`/staff/patients/${p.id}`)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 rounded-lg text-secondary hover:bg-secondary/10"
                        onClick={() => navigate(`/staff/patients/${p.id}?edit=true`)}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </StaffLayout>
  );
}
