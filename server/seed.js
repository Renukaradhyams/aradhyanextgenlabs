const db = require('./db');
const bcrypt = require('bcryptjs');

const initialDoctors = [
  {
    id: "d1", name: "Dr. Priya Sharma", specialization: "Orthodontist", qualification: "BDS, MDS (Orthodontics)",
    experience: "15+ Years", image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=500&fit=crop",
    workingHoursStart: "09:00", workingHoursEnd: "17:00",
  },
  {
    id: "d2", name: "Dr. Rajesh Kumar", specialization: "Endodontist", qualification: "BDS, MDS (Endodontics)",
    experience: "12+ Years", image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=500&fit=crop",
    workingHoursStart: "10:00", workingHoursEnd: "18:00",
  },
  {
    id: "d3", name: "Dr. Anita Desai", specialization: "Implantologist", qualification: "BDS, MDS, FICOI",
    experience: "10+ Years", image: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400&h=500&fit=crop",
    workingHoursStart: "09:30", workingHoursEnd: "17:30",
  },
];

const initialPatients = [
  { id: "P-1001", name: "Rahul Mehta", email: "rahul@example.com", phone: "+91 98765 11111", age: 32, gender: "Male", registeredDate: "2025-11-10", bloodGroup: "O+", address: "42 MG Road, Davanagere", status: "Active" },
  { id: "P-1002", name: "Sneha Patel", email: "sneha@example.com", phone: "+91 98765 22222", age: 28, gender: "Female", registeredDate: "2025-12-05", bloodGroup: "A+", address: "15 Station Road, Davanagere", status: "Active" },
  { id: "P-1003", name: "Amit Singh", email: "amit@example.com", phone: "+91 98765 33333", age: 45, gender: "Male", registeredDate: "2026-01-15", bloodGroup: "B+", address: "78 PJ Extension, Davanagere", status: "Active" },
  { id: "P-1004", name: "Priya Verma", email: "priya@example.com", phone: "+91 98765 44444", age: 35, gender: "Female", registeredDate: "2026-02-20", bloodGroup: "AB+", address: "23 Saraswathi Nagar, Davanagere", status: "Active" },
  { id: "P-1005", name: "Kiran Joshi", email: "kiran@example.com", phone: "+91 98765 55555", age: 50, gender: "Male", registeredDate: "2026-03-01", bloodGroup: "O-", address: "56 Hadadi Road, Davanagere", status: "Inactive" },
];

const initialAdmin = {
  name: "Gouravi Admin",
  email: "admin@smilecare.in",
  password: "admin123", // To be hashed
};

const seed = () => {
  console.log('Seeding database...');
  
  // Clear existing data (optional, but good for reset)
  db.prepare('DELETE FROM doctors').run();
  db.prepare('DELETE FROM admins').run();
  db.prepare('DELETE FROM patients').run();

  // Seed Doctors
  const insertDoc = db.prepare(`
    INSERT INTO doctors (id, name, specialization, qualification, experience, image, workingHoursStart, workingHoursEnd)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const doc of initialDoctors) {
    insertDoc.run(doc.id, doc.name, doc.specialization, doc.qualification, doc.experience, doc.image, doc.workingHoursStart, doc.workingHoursEnd);
  }

  // Seed Patients
  const insertPatient = db.prepare(`
    INSERT INTO patients (id, name, email, phone, age, gender, address, bloodGroup, status, registeredDate)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const patient of initialPatients) {
    insertPatient.run(patient.id, patient.name, patient.email, patient.phone, patient.age, patient.gender, patient.address, patient.bloodGroup, patient.status, patient.registeredDate);
  }

  // Seed Admin
  const hashedPassword = bcrypt.hashSync(initialAdmin.password, 10);
  db.prepare('INSERT INTO admins (name, email, password) VALUES (?, ?, ?)').run(initialAdmin.name, initialAdmin.email, hashedPassword);

  console.log('Seeding complete!');
  process.exit(0);
};

seed();
