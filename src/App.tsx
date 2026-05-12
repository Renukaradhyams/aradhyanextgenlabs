import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, useParams, Navigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { useEffect } from "react";
import { HelmetProvider } from "react-helmet-async";
import { RouteProgressBar } from "@/components/animation/RouteProgressBar";
import { PageTransition } from "@/components/animation/PageTransition";
import { NotificationProvider } from "@/contexts/NotificationContext";
import { ClinicProvider } from "@/contexts/ClinicContext";

// Platform
import PlatformHome from "./pages/PlatformHome";

// Super Admin
import SuperAdminLogin from "./pages/super-admin/SuperAdminLogin";
import SuperAdminDashboard from "./pages/super-admin/SuperAdminDashboard";

// Clinic Public Pages
import Index from "./pages/Index";
import About from "./pages/About";
import Services from "./pages/Services";
import Doctors from "./pages/Doctors";
import Appointment from "./pages/Appointment";
import Contact from "./pages/Contact";
import Gallery from "./pages/Gallery";
import Testimonials from "./pages/Testimonials";
import FAQ from "./pages/FAQ";
import Blog from "./pages/Blog";
import NotFound from "./pages/NotFound";

// Patient Portal
import PatientLogin from "./pages/patient/PatientLogin";
import PatientDashboard from "./pages/patient/PatientDashboard";

// Doctor Portal
import DoctorLogin from "./pages/doctor/DoctorLogin";
import DoctorDashboard from "./pages/doctor/DoctorDashboard";
import DoctorSchedule from "./pages/doctor/DoctorSchedule";
import DoctorMyPatients from "./pages/doctor/DoctorMyPatients";
import DoctorTreatmentNotes from "./pages/doctor/DoctorTreatmentNotes";
import DoctorDentalChart from "./pages/doctor/DoctorDentalChart";
import PatientTimeline from "./pages/doctor/PatientTimeline";

// Staff Portal
import StaffLogin from "./pages/staff/StaffLogin";
import StaffDashboard from "./pages/staff/StaffDashboard";
import StaffAppointmentScheduler from "./pages/staff/StaffAppointmentScheduler";
import StaffVisitStatus from "./pages/staff/StaffVisitStatus";
import StaffPatients from "./pages/staff/StaffPatients";
import StaffPatientDetail from "./pages/staff/StaffPatientDetail";
import StaffAddPatient from "./pages/staff/StaffAddPatient";
import LiveQueueTV from "./pages/staff/LiveQueueTV";

// Admin Portal
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminAppointments from "./pages/admin/AdminAppointments";
import AdminPatients from "./pages/admin/AdminPatients";
import AdminPatientProfile from "./pages/admin/AdminPatientProfile";
import AdminDoctors from "./pages/admin/AdminDoctors";
import AdminReports from "./pages/admin/AdminReports";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminCredentials from "./pages/admin/AdminCredentials";

// Pharmacist Portal
import PharmacistLogin from "./pages/pharmacist/PharmacistLogin";
import PharmacistDashboard from "./pages/pharmacist/PharmacistDashboard";
import PharmacistMedicines from "./pages/pharmacist/PharmacistMedicines";
import PharmacistPrescriptions from "./pages/pharmacist/PharmacistPrescriptions";
import PharmacistStock from "./pages/pharmacist/PharmacistStock";

// Shared
import NotificationsPage from "./pages/shared/NotificationsPage";
import { AdminLayout } from "./components/admin/AdminLayout";
import { DoctorLayout } from "./components/doctor/DoctorLayout";
import { StaffLayout } from "./components/staff/StaffLayout";
import { PharmacistLayout } from "./components/pharmacist/PharmacistLayout";

const queryClient = new QueryClient();

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, [pathname]);
  return null;
}

// Stores clinicId into localStorage whenever user is inside a clinic portal
function ClinicIdSyncer() {
  const { clinicId } = useParams<{ clinicId: string }>();
  useEffect(() => {
    if (clinicId) localStorage.setItem("activeClinicId", clinicId);
  }, [clinicId]);
  return null;
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>

        {/* ── Platform Homepage ─────────────────────────────── */}
        <Route path="/" element={<PlatformHome />} />

        {/* ── Super Admin ───────────────────────────────────── */}
        <Route path="/super-admin/login" element={<SuperAdminLogin />} />
        <Route path="/super-admin/dashboard" element={<SuperAdminDashboard />} />

        {/* ── Clinic Sub-Portal (all routes scoped to clinicId) ─ */}
        <Route
          path="/clinics/:clinicId/*"
          element={
            <ClinicProvider>
              <ClinicIdSyncer />
              <ClinicSubRoutes />
            </ClinicProvider>
          }
        />

        {/* ── Legacy redirect: old root-level clinic routes ─── */}
        <Route path="/about" element={<Navigate to="/clinics/gouravi/about" replace />} />
        <Route path="/services" element={<Navigate to="/clinics/gouravi/services" replace />} />
        <Route path="/doctors" element={<Navigate to="/clinics/gouravi/doctors" replace />} />
        <Route path="/appointment" element={<Navigate to="/clinics/gouravi/appointment" replace />} />
        <Route path="/contact" element={<Navigate to="/clinics/gouravi/contact" replace />} />
        <Route path="/gallery" element={<Navigate to="/clinics/gouravi/gallery" replace />} />
        <Route path="/testimonials" element={<Navigate to="/clinics/gouravi/testimonials" replace />} />
        <Route path="/faq" element={<Navigate to="/clinics/gouravi/faq" replace />} />
        <Route path="/blog" element={<Navigate to="/clinics/gouravi/blog" replace />} />
        <Route path="/admin/*" element={<Navigate to="/clinics/gouravi/admin/login" replace />} />
        <Route path="/doctor/*" element={<Navigate to="/clinics/gouravi/doctor/login" replace />} />
        <Route path="/staff/*" element={<Navigate to="/clinics/gouravi/staff/login" replace />} />
        <Route path="/patient/*" element={<Navigate to="/clinics/gouravi/patient/login" replace />} />
        <Route path="/pharmacist/*" element={<Navigate to="/clinics/gouravi/pharmacist/login" replace />} />

        <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
}

function ClinicSubRoutes() {
  const location = useLocation();
  return (
    <Routes location={location} key={location.pathname}>
      {/* Public clinic pages */}
      <Route path="/" element={<PageTransition><Index /></PageTransition>} />
      <Route path="/about" element={<PageTransition><About /></PageTransition>} />
      <Route path="/services" element={<PageTransition><Services /></PageTransition>} />
      <Route path="/doctors" element={<PageTransition><Doctors /></PageTransition>} />
      <Route path="/appointment" element={<PageTransition><Appointment /></PageTransition>} />
      <Route path="/contact" element={<PageTransition><Contact /></PageTransition>} />
      <Route path="/gallery" element={<PageTransition><Gallery /></PageTransition>} />
      <Route path="/testimonials" element={<PageTransition><Testimonials /></PageTransition>} />
      <Route path="/faq" element={<PageTransition><FAQ /></PageTransition>} />
      <Route path="/blog" element={<PageTransition><Blog /></PageTransition>} />

      {/* Patient Portal */}
      <Route path="/patient/login" element={<PatientLogin />} />
      <Route path="/patient/dashboard" element={<PatientDashboard />} />

      {/* Doctor Portal */}
      <Route path="/doctor/login" element={<DoctorLogin />} />
      <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
      <Route path="/doctor/schedule" element={<DoctorSchedule />} />
      <Route path="/doctor/patients" element={<DoctorMyPatients />} />
      <Route path="/doctor/notes" element={<DoctorTreatmentNotes />} />
      <Route path="/doctor/chart/:patientId" element={<DoctorDentalChart />} />
      <Route path="/doctor/patient/:patientId/timeline" element={<PatientTimeline />} />
      <Route path="/doctor/notifications" element={<NotificationsPage layout={DoctorLayout} />} />

      {/* Staff Portal */}
      <Route path="/staff/login" element={<PageTransition><StaffLogin /></PageTransition>} />
      <Route path="/staff/dashboard" element={<PageTransition><StaffDashboard /></PageTransition>} />
      <Route path="/staff/appointments" element={<PageTransition><StaffAppointmentScheduler /></PageTransition>} />
      <Route path="/staff/status" element={<PageTransition><StaffVisitStatus /></PageTransition>} />
      <Route path="/staff/patients" element={<PageTransition><StaffPatients /></PageTransition>} />
      <Route path="/staff/patients/:id" element={<PageTransition><StaffPatientDetail /></PageTransition>} />
      <Route path="/staff/add-patient" element={<PageTransition><StaffAddPatient /></PageTransition>} />
      <Route path="/staff/live-tv" element={<LiveQueueTV />} />
      <Route path="/staff/notifications" element={<NotificationsPage layout={StaffLayout} />} />

      {/* Admin Portal */}
      <Route path="/admin/login" element={<PageTransition><AdminLogin /></PageTransition>} />
      <Route path="/admin/dashboard" element={<PageTransition><AdminDashboard /></PageTransition>} />
      <Route path="/admin/appointments" element={<PageTransition><AdminAppointments /></PageTransition>} />
      <Route path="/admin/patients" element={<PageTransition><AdminPatients /></PageTransition>} />
      <Route path="/admin/patients/:id" element={<PageTransition><AdminPatientProfile /></PageTransition>} />
      <Route path="/admin/doctors" element={<PageTransition><AdminDoctors /></PageTransition>} />
      <Route path="/admin/reports" element={<PageTransition><AdminReports /></PageTransition>} />
      <Route path="/admin/settings" element={<PageTransition><AdminSettings /></PageTransition>} />
      <Route path="/admin/credentials" element={<PageTransition><AdminCredentials /></PageTransition>} />
      <Route path="/admin/notifications" element={<NotificationsPage layout={AdminLayout} />} />

      {/* Pharmacist Portal */}
      <Route path="/pharmacist/login" element={<PharmacistLogin />} />
      <Route path="/pharmacist/dashboard" element={<PharmacistDashboard />} />
      <Route path="/pharmacist/medicines" element={<PharmacistMedicines />} />
      <Route path="/pharmacist/prescriptions" element={<PharmacistPrescriptions />} />
      <Route path="/pharmacist/stock" element={<PharmacistStock />} />
      <Route path="/pharmacist/notifications" element={<NotificationsPage layout={PharmacistLayout} />} />
    </Routes>
  );
}

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <NotificationProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <ScrollToTop />
            <RouteProgressBar />
            <AnimatedRoutes />
          </BrowserRouter>
        </NotificationProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
