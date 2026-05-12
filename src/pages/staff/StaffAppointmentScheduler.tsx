import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { StaffLayout } from "@/components/staff/StaffLayout";
import InteractiveCalendar from "@/components/calendar/InteractiveCalendar";

export default function StaffAppointmentScheduler() {
  const navigate = useNavigate();
  useEffect(() => { if (!localStorage.getItem("staffAuthToken")) navigate("/staff/login"); }, [navigate]);

  return (
    <StaffLayout title="Appointment Scheduler" subtitle="Manage and book appointments">
      <InteractiveCalendar canBook canUpdateStatus canDragDrop defaultView="week" />
    </StaffLayout>
  );
}
