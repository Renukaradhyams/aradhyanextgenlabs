// Mock data store for the clinic management system

export interface Treatment {
  id: string;
  procedure: string;
  date: string;
  doctor: string;
  tooth?: string;
  status: "Completed" | "Ongoing" | "Scheduled";
  notes: string;
}

export interface BillingRecord {
  id: string;
  description: string;
  date: string;
  amount: number;
  status: "Paid" | "Pending" | "Overdue";
}

export interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  age: number;
  gender: string;
  registeredDate: string;
  bloodGroup: string;
  address: string;
  assignedDoctor: string;
  status: "Active" | "Inactive" | "Pending";
  lastVisit: string;
  treatments: Treatment[];
  billingHistory: BillingRecord[];
}

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  qualification: string;
  experience: string;
  availability: string[];
  avatar: string;
  image: string;
  workingHours: { start: string; end: string };
  breakTime: { start: string; end: string };
  slotDuration: number;
  blockedDays: string[];
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  timeSlot: string;
  treatmentType: string;
  type: string;
  status: "scheduled" | "completed" | "cancelled" | "rescheduled" | "Scheduled" | "Completed" | "In Progress" | "Waiting";
  notes?: string;
  createdAt: string;
}

export const mockPatients: Patient[] = [
  {
    id: "P-1001", name: "Rahul Mehta", email: "rahul@example.com", phone: "+91 98765 11111",
    age: 32, gender: "Male", registeredDate: "2025-11-10", bloodGroup: "O+",
    address: "42 MG Road, Davanagere", assignedDoctor: "d1", status: "Active", lastVisit: "2026-03-10",
    treatments: [
      { id: "t1", procedure: "Braces Installation", date: "2025-12-15", doctor: "Dr. Priya Sharma", tooth: "Full", status: "Completed", notes: "Ceramic braces installed successfully." },
      { id: "t2", procedure: "Braces Adjustment", date: "2026-01-20", doctor: "Dr. Priya Sharma", tooth: "Full", status: "Completed", notes: "Wires tightened. Patient reports mild discomfort." },
      { id: "t3", procedure: "Braces Consultation", date: "2026-03-12", doctor: "Dr. Priya Sharma", status: "Scheduled", notes: "Routine follow-up check." },
    ],
    billingHistory: [
      { id: "b1", description: "Braces Installation", date: "2025-12-15", amount: 25000, status: "Paid" },
      { id: "b2", description: "Braces Adjustment", date: "2026-01-20", amount: 3000, status: "Paid" },
      { id: "b3", description: "Consultation Fee", date: "2026-03-12", amount: 500, status: "Pending" },
    ],
  },
  {
    id: "P-1002", name: "Sneha Patel", email: "sneha@example.com", phone: "+91 98765 22222",
    age: 28, gender: "Female", registeredDate: "2025-12-05", bloodGroup: "A+",
    address: "15 Station Road, Davanagere", assignedDoctor: "d2", status: "Active", lastVisit: "2026-03-08",
    treatments: [
      { id: "t4", procedure: "Root Canal - Molar", date: "2026-02-10", doctor: "Dr. Rajesh Kumar", tooth: "#36", status: "Completed", notes: "Root canal completed in two sessions." },
      { id: "t5", procedure: "Crown Placement", date: "2026-03-05", doctor: "Dr. Rajesh Kumar", tooth: "#36", status: "Ongoing", notes: "Temporary crown placed. Permanent crown in 2 weeks." },
    ],
    billingHistory: [
      { id: "b4", description: "Root Canal Treatment", date: "2026-02-10", amount: 8000, status: "Paid" },
      { id: "b5", description: "Crown (Zirconia)", date: "2026-03-05", amount: 12000, status: "Pending" },
    ],
  },
  {
    id: "P-1003", name: "Amit Singh", email: "amit@example.com", phone: "+91 98765 33333",
    age: 45, gender: "Male", registeredDate: "2026-01-15", bloodGroup: "B+",
    address: "78 PJ Extension, Davanagere", assignedDoctor: "d3", status: "Active", lastVisit: "2026-03-12",
    treatments: [
      { id: "t6", procedure: "Dental Implant", date: "2026-03-12", doctor: "Dr. Anita Desai", tooth: "#14", status: "Completed", notes: "Implant placed successfully. Follow-up in 2 weeks." },
    ],
    billingHistory: [
      { id: "b6", description: "Dental Implant (Titanium)", date: "2026-03-12", amount: 35000, status: "Paid" },
    ],
  },
  {
    id: "P-1004", name: "Priya Verma", email: "priya@example.com", phone: "+91 98765 44444",
    age: 35, gender: "Female", registeredDate: "2026-02-20", bloodGroup: "AB+",
    address: "23 Saraswathi Nagar, Davanagere", assignedDoctor: "d1", status: "Active", lastVisit: "2026-03-06",
    treatments: [
      { id: "t7", procedure: "Teeth Whitening", date: "2026-03-13", doctor: "Dr. Priya Sharma", status: "Scheduled", notes: "Zoom whitening procedure." },
    ],
    billingHistory: [
      { id: "b7", description: "Teeth Whitening", date: "2026-03-13", amount: 5000, status: "Pending" },
    ],
  },
  {
    id: "P-1005", name: "Kiran Joshi", email: "kiran@example.com", phone: "+91 98765 55555",
    age: 50, gender: "Male", registeredDate: "2026-03-01", bloodGroup: "O-",
    address: "56 Hadadi Road, Davanagere", assignedDoctor: "d2", status: "Inactive", lastVisit: "2026-03-07",
    treatments: [
      { id: "t8", procedure: "General Checkup", date: "2026-03-07", doctor: "Dr. Rajesh Kumar", status: "Completed", notes: "Routine dental check. No issues found." },
    ],
    billingHistory: [
      { id: "b8", description: "General Checkup", date: "2026-03-07", amount: 500, status: "Paid" },
    ],
  },
];

export const mockDoctors: Doctor[] = [
  {
    id: "d1", name: "Dr. Priya Sharma", specialization: "Orthodontist", qualification: "BDS, MDS (Orthodontics)",
    experience: "15+ Years", availability: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    avatar: "👩‍⚕️",
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=500&fit=crop",
    workingHours: { start: "16:30", end: "21:00" }, breakTime: { start: "18:30", end: "19:00" },
    slotDuration: 30, blockedDays: ["2026-03-15"],
  },
  {
    id: "d2", name: "Dr. Rajesh Kumar", specialization: "Endodontist", qualification: "BDS, MDS (Endodontics)",
    experience: "12+ Years", availability: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    avatar: "👨‍⚕️",
    image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=500&fit=crop",
    workingHours: { start: "16:30", end: "21:00" }, breakTime: { start: "18:30", end: "19:00" },
    slotDuration: 30, blockedDays: [],
  },
  {
    id: "d3", name: "Dr. Anita Desai", specialization: "Implantologist", qualification: "BDS, MDS, FICOI",
    experience: "10+ Years", availability: ["Tue", "Wed", "Thu", "Fri", "Sat"],
    avatar: "👩‍⚕️",
    image: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400&h=500&fit=crop",
    workingHours: { start: "16:30", end: "21:00" }, breakTime: { start: "18:30", end: "19:00" },
    slotDuration: 30, blockedDays: [],
  },
];

export const mockAppointments: Appointment[] = [
  {
    id: "a1", patientId: "P-1001", patientName: "Rahul Mehta", patientPhone: "+91 98765 11111", patientEmail: "rahul@example.com",
    doctorId: "d1", doctorName: "Dr. Priya Sharma", date: "2026-03-12", time: "09:30", timeSlot: "9:30 AM - 10:00 AM",
    treatmentType: "Braces Consultation", type: "Braces Consultation", status: "Scheduled", createdAt: "2026-03-10",
  },
  {
    id: "a2", patientId: "P-1002", patientName: "Sneha Patel", patientPhone: "+91 98765 22222", patientEmail: "sneha@example.com",
    doctorId: "d2", doctorName: "Dr. Rajesh Kumar", date: "2026-03-12", time: "10:30", timeSlot: "10:30 AM - 11:00 AM",
    treatmentType: "Root Canal", type: "Root Canal", status: "In Progress", createdAt: "2026-03-09",
  },
  {
    id: "a3", patientId: "P-1003", patientName: "Amit Singh", patientPhone: "+91 98765 33333", patientEmail: "amit@example.com",
    doctorId: "d3", doctorName: "Dr. Anita Desai", date: "2026-03-12", time: "11:00", timeSlot: "11:00 AM - 11:30 AM",
    treatmentType: "Dental Implant", type: "Dental Implant", status: "Completed", notes: "Implant placed successfully. Follow-up in 2 weeks.", createdAt: "2026-03-08",
  },
  {
    id: "a4", patientId: "P-1004", patientName: "Priya Verma", patientPhone: "+91 98765 44444", patientEmail: "priya@example.com",
    doctorId: "d1", doctorName: "Dr. Priya Sharma", date: "2026-03-13", time: "14:00", timeSlot: "02:00 PM",
    treatmentType: "Teeth Whitening", type: "Teeth Whitening", status: "Scheduled", createdAt: "2026-03-11",
  },
  {
    id: "a5", patientId: "P-1005", patientName: "Kiran Joshi", patientPhone: "+91 98765 55555", patientEmail: "kiran@example.com",
    doctorId: "d2", doctorName: "Dr. Rajesh Kumar", date: "2026-03-11", time: "15:00", timeSlot: "03:00 PM",
    treatmentType: "General Checkup", type: "General Checkup", status: "cancelled", createdAt: "2026-03-07",
  },
  {
    id: "a6", patientId: "P-1001", patientName: "Rahul Mehta", patientPhone: "+91 98765 11111", patientEmail: "rahul@example.com",
    doctorId: "d1", doctorName: "Dr. Priya Sharma", date: "2026-03-14", time: "10:00", timeSlot: "10:00 AM",
    treatmentType: "Braces Adjustment", type: "Braces Adjustment", status: "Scheduled", createdAt: "2026-03-12",
  },
  {
    id: "a7", patientId: "P-1002", patientName: "Sneha Patel", patientPhone: "+91 98765 22222", patientEmail: "sneha@example.com",
    doctorId: "d2", doctorName: "Dr. Rajesh Kumar", date: "2026-03-12", time: "14:30", timeSlot: "02:30 PM",
    treatmentType: "Crown Placement", type: "Crown Placement", status: "Waiting", createdAt: "2026-03-10",
  },
];

export const treatmentTypes = [
  "General Checkup", "Root Canal", "Dental Implant", "Braces Consultation",
  "Braces Adjustment", "Teeth Whitening", "Teeth Cleaning", "Cavity Filling",
  "Tooth Extraction", "Crown & Bridge", "Cosmetic Dentistry", "Pediatric Dentistry",
];

export const allTimeSlots = [
  "4:30 PM - 5:00 PM",
  "5:00 PM - 5:30 PM",
  "5:30 PM - 6:00 PM",
  "6:00 PM - 6:30 PM",
  "6:30 PM - 7:00 PM",
  "7:00 PM - 7:30 PM",
  "7:30 PM - 8:00 PM",
  "8:00 PM - 8:30 PM",
  "8:30 PM - 9:00 PM",
];

export function getAvailableSlots(date: string, doctorId?: string): string[] {
  const booked = mockAppointments
    .filter((a) => a.date === date && a.status !== "cancelled" && (!doctorId || a.doctorId === doctorId))
    .map((a) => a.timeSlot);
  return allTimeSlots.filter((slot) => !booked.includes(slot));
}

// Staff members
export interface StaffMember {
  id: string;
  name: string;
  avatar: string;
  role: string;
}

export const staffMembers: StaffMember[] = [
  { id: "s1", name: "Meera Kulkarni", avatar: "👩‍💼", role: "Receptionist" },
  { id: "s2", name: "Arun Hegde", avatar: "👨‍💼", role: "Front Desk" },
];

// Dental chart tooth data
export interface ToothData {
  id: string;
  name: string;
  status: "normal" | "treated" | "pending";
}

const toothNames: Record<string, string> = {
  "11": "Upper Right Central Incisor", "12": "Upper Right Lateral Incisor", "13": "Upper Right Canine",
  "14": "Upper Right First Premolar", "15": "Upper Right Second Premolar", "16": "Upper Right First Molar",
  "17": "Upper Right Second Molar", "18": "Upper Right Third Molar",
  "21": "Upper Left Central Incisor", "22": "Upper Left Lateral Incisor", "23": "Upper Left Canine",
  "24": "Upper Left First Premolar", "25": "Upper Left Second Premolar", "26": "Upper Left First Molar",
  "27": "Upper Left Second Molar", "28": "Upper Left Third Molar",
  "31": "Lower Left Central Incisor", "32": "Lower Left Lateral Incisor", "33": "Lower Left Canine",
  "34": "Lower Left First Premolar", "35": "Lower Left Second Premolar", "36": "Lower Left First Molar",
  "37": "Lower Left Second Molar", "38": "Lower Left Third Molar",
  "41": "Lower Right Central Incisor", "42": "Lower Right Lateral Incisor", "43": "Lower Right Canine",
  "44": "Lower Right First Premolar", "45": "Lower Right Second Premolar", "46": "Lower Right First Molar",
  "47": "Lower Right Second Molar", "48": "Lower Right Third Molar",
};

const treatedTeeth = ["16", "26", "36", "46"];
const pendingTeeth = ["14", "25", "37", "48"];

export const toothData: ToothData[] = Object.entries(toothNames).map(([id, name]) => ({
  id,
  name,
  status: treatedTeeth.includes(id) ? "treated" : pendingTeeth.includes(id) ? "pending" : "normal",
}));

// Medicine catalog
export interface Medicine {
  id: string;
  name: string;
  type: string;
  price: number;
  stock: number;
  expiry: string;
}

export const mockMedicines: Medicine[] = [
  { id: "m1", name: "Paracetamol 500mg", type: "Tablet", price: 25, stock: 500, expiry: "2027-06-15" },
  { id: "m2", name: "Ibuprofen 400mg", type: "Tablet", price: 35, stock: 320, expiry: "2027-08-20" },
  { id: "m3", name: "Amoxicillin 500mg", type: "Capsule", price: 60, stock: 200, expiry: "2027-03-10" },
  { id: "m4", name: "Azithromycin 250mg", type: "Tablet", price: 80, stock: 150, expiry: "2027-05-25" },
  { id: "m5", name: "Dolo 650", type: "Tablet", price: 30, stock: 600, expiry: "2027-09-12" },
  { id: "m6", name: "Crocin", type: "Tablet", price: 20, stock: 450, expiry: "2027-07-18" },
  { id: "m7", name: "Augmentin 625mg", type: "Tablet", price: 120, stock: 180, expiry: "2027-04-30" },
  { id: "m8", name: "Cetrizine 10mg", type: "Tablet", price: 15, stock: 400, expiry: "2027-11-05" },
  { id: "m9", name: "Pantoprazole 40mg", type: "Tablet", price: 45, stock: 280, expiry: "2027-06-22" },
  { id: "m10", name: "Vitamin D3 60K IU", type: "Capsule", price: 90, stock: 350, expiry: "2027-12-01" },
  { id: "m11", name: "Calcium Tablets", type: "Tablet", price: 55, stock: 250, expiry: "2027-10-15" },
  { id: "m12", name: "Dental Pain Relief Gel", type: "Gel", price: 150, stock: 100, expiry: "2027-08-08" },
  { id: "m13", name: "Antibiotic Cream", type: "Cream", price: 110, stock: 130, expiry: "2027-07-20" },
  { id: "m14", name: "Metronidazole 400mg", type: "Tablet", price: 40, stock: 220, expiry: "2027-05-14" },
  { id: "m15", name: "Clindamycin 300mg", type: "Capsule", price: 95, stock: 160, expiry: "2027-09-28" },
];

// Prescriptions
export interface Prescription {
  id: string;
  patientId: string;
  patientName: string;
  doctorName: string;
  date: string;
  medicines: { medicineId: string; name: string; dosage: string; duration: string; quantity: number; price: number }[];
  totalAmount: number;
  status: "Pending" | "Prepared" | "Dispensed";
}

export const mockPrescriptions: Prescription[] = [
  {
    id: "rx1", patientId: "P-1001", patientName: "Rahul Mehta", doctorName: "Dr. Priya Sharma",
    date: "2026-03-12",
    medicines: [
      { medicineId: "m1", name: "Paracetamol 500mg", dosage: "1-0-1", duration: "5 days", quantity: 10, price: 25 },
      { medicineId: "m3", name: "Amoxicillin 500mg", dosage: "1-1-1", duration: "7 days", quantity: 21, price: 60 },
    ],
    totalAmount: 1510,
    status: "Pending",
  },
  {
    id: "rx2", patientId: "P-1002", patientName: "Sneha Patel", doctorName: "Dr. Rajesh Kumar",
    date: "2026-03-12",
    medicines: [
      { medicineId: "m2", name: "Ibuprofen 400mg", dosage: "1-0-1", duration: "3 days", quantity: 6, price: 35 },
      { medicineId: "m12", name: "Dental Pain Relief Gel", dosage: "Apply twice", duration: "5 days", quantity: 1, price: 150 },
    ],
    totalAmount: 360,
    status: "Prepared",
  },
];
