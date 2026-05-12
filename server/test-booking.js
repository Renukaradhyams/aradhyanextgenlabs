const fetch = require('node-fetch');

const TEST_APPOINTMENT = {
  patientName: "Test Patient",
  patientEmail: "test@example.com",
  patientPhone: "9876543210",
  doctorId: "d1",
  doctorName: "Dr. Priya Sharma",
  date: "2026-05-01",
  timeSlot: "10:00 AM",
  treatmentType: "Consultation",
  problem: "Tooth ache test"
};

async function test() {
  console.log("1. Checking available slots for d1 on 2026-05-01...");
  let res = await fetch('http://localhost:5000/api/available-slots?date=2026-05-01&doctorId=d1');
  let data = await res.json();
  console.log("Initial slots:", data.availableSlots.length);

  console.log("\n2. Booking a slot (10:00 AM)...");
  res = await fetch('http://localhost:5000/api/appointments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(TEST_APPOINTMENT)
  });
  data = await res.json();
  console.log("Booking response:", data.message);

  console.log("\n3. Checking available slots again...");
  res = await fetch('http://localhost:5000/api/available-slots?date=2026-05-01&doctorId=d1');
  data = await res.json();
  const isBlocked = !data.availableSlots.includes("10:00 AM");
  console.log("Is 10:00 AM blocked?", isBlocked ? "YES (Success)" : "NO (Failed)");

  console.log("\n4. Attempting to book the SAME slot again...");
  res = await fetch('http://localhost:5000/api/appointments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(TEST_APPOINTMENT)
  });
  data = await res.json();
  console.log("Double booking response:", data.message, "(Should be: This slot is already booked)");
}

test();
