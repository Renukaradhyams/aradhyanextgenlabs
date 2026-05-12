import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { DoctorLayout } from "@/components/doctor/DoctorLayout";
import { mockDoctors } from "@/data/mockData";
import InteractiveCalendar from "@/components/calendar/InteractiveCalendar";

export default function DoctorSchedule() {
  const navigate = useNavigate();
  useEffect(() => { if (!localStorage.getItem("doctorAuthToken")) navigate("/doctor/login"); }, [navigate]);

  const auth = JSON.parse(localStorage.getItem("doctorAuth") || '{"doctorId":"d1"}');
  const doctor = mockDoctors.find((d) => d.id === auth.doctorId) || mockDoctors[0];

  return (
    <DoctorLayout title="My Schedule" subtitle={`${doctor.name} — Weekly appointment calendar`}>
      <InteractiveCalendar doctorId={doctor.id} canBook canUpdateStatus canDragDrop defaultView="week" />
    </DoctorLayout>
  );
}
