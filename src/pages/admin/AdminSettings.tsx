import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Settings, Building2, Clock, Bell, Shield } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function AdminSettings() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [clinicName, setClinicName] = useState("GowraVi Facio-Dental Clinic");
  const [phone, setPhone] = useState("+91 98765 43210");
  const [email, setEmail] = useState("info@gouravidental.com");
  const [address, setAddress] = useState("2nd Main 3rd Cross Rd,MCC B Block, Kuvempu Nagar,Davanagere, Karnataka 577004");
  const [openTime, setOpenTime] = useState("09:00");
  const [closeTime, setCloseTime] = useState("20:00");

  useEffect(() => { if (!localStorage.getItem("adminAuthToken")) navigate("/admin/login"); }, [navigate]);

  const handleSave = () => {
    toast({ title: "Settings Saved", description: "Clinic configuration updated successfully." });
  };

  return (
    <AdminLayout title="Settings" subtitle="Manage clinic configuration">
      <div className="max-w-3xl space-y-6">
        {/* Clinic Info */}
        <div className="bg-card rounded-2xl border p-6">
          <div className="flex items-center gap-3 mb-6">
            <Building2 className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-bold text-foreground">Clinic Information</h3>
          </div>
          <div className="space-y-4">
            <div><Label>Clinic Name</Label><Input value={clinicName} onChange={(e) => setClinicName(e.target.value)} className="mt-1 rounded-xl" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 rounded-xl" /></div>
              <div><Label>Email</Label><Input value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 rounded-xl" /></div>
            </div>
            <div><Label>Address</Label><Input value={address} onChange={(e) => setAddress(e.target.value)} className="mt-1 rounded-xl" /></div>
          </div>
        </div>

        {/* Working Hours */}
        <div className="bg-card rounded-2xl border p-6">
          <div className="flex items-center gap-3 mb-6">
            <Clock className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-bold text-foreground">Working Hours</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Opening Time</Label><Input type="time" value={openTime} onChange={(e) => setOpenTime(e.target.value)} className="mt-1 rounded-xl" /></div>
            <div><Label>Closing Time</Label><Input type="time" value={closeTime} onChange={(e) => setCloseTime(e.target.value)} className="mt-1 rounded-xl" /></div>
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-card rounded-2xl border p-6">
          <div className="flex items-center gap-3 mb-6">
            <Bell className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-bold text-foreground">Notification Preferences</h3>
          </div>
          <div className="space-y-3">
            {["Email notifications for new appointments", "SMS reminders for patients", "Daily summary report"].map((item) => (
              <label key={item} className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 cursor-pointer transition-colors">
                <input type="checkbox" defaultChecked className="w-5 h-5 rounded accent-primary" />
                <span className="text-sm text-foreground">{item}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Security */}
        <div className="bg-card rounded-2xl border p-6">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-bold text-foreground">Security</h3>
          </div>
          <div className="space-y-4">
            <div><Label>Current Password</Label><Input type="password" placeholder="••••••••" className="mt-1 rounded-xl" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>New Password</Label><Input type="password" placeholder="••••••••" className="mt-1 rounded-xl" /></div>
              <div><Label>Confirm Password</Label><Input type="password" placeholder="••••••••" className="mt-1 rounded-xl" /></div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={handleSave} className="rounded-xl bg-gradient-to-r from-primary to-accent border-0">
            <Settings className="w-4 h-4 mr-2" /> Save Settings
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
}
