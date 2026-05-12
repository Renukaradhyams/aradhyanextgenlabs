// ============================================================
// Aradhya NextGen Labs — Clinic Configuration Registry
// All clinic-specific branding, contacts, and metadata live here.
// Add a new clinic by adding a new entry to CLINICS_CONFIG.
// ============================================================

export interface DoctorConfig {
  id: string;
  name: string;
  specialization: string;
  qualification: string;
  experience: string;
  availability: string;
  image: string;
}

export interface ClinicConfig {
  clinicId: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  emergencyPhone: string;
  mapUrl: string;
  workingHours: string;
  workingDays: string;
  established: string;
  logoLetter: string;
  colors: {
    primary: string;       // hsl(...)
    accent: string;        // hsl(...)
    primaryHex: string;    // for gradients
    accentHex: string;
  };
  stats: {
    patients: string;
    years: string;
    specialists: string;
    rating: string;
  };
  doctors: DoctorConfig[];
  heroImages: string[];
  specialty: string;      // highlight specialty for cards
  adminEmail: string;
}

export const CLINICS_CONFIG: Record<string, ClinicConfig> = {
  gouravi: {
    clinicId: "gouravi",
    name: "GowraVi Facio-Dental Clinic",
    shortName: "GowraVi",
    tagline: "Excellence in Dental Care",
    description:
      "GowraVi Facio-Dental Clinic brings world-class dental expertise to Davanagere. With state-of-the-art technology and a compassionate team, we deliver exceptional smiles every day.",
    address:
      "2nd Main 3rd Cross Rd, MCC B Block, Kuvempu Nagar, Davanagere, Karnataka 577004",
    city: "Davanagere",
    phone: "+91 98765 43210",
    emergencyPhone: "+91 98765 43210",
    email: "info@gouravi.aradhyanextgenlabs.space",
    mapUrl: "https://maps.google.com/?q=Kuvempu+Nagar+Davanagere+Karnataka",
    workingHours: "4:30 PM – 9:00 PM",
    workingDays: "Mon – Sat",
    established: "1999",
    logoLetter: "G",
    colors: {
      primary: "hsl(173, 80%, 36%)",
      accent: "hsl(45, 90%, 55%)",
      primaryHex: "#0fa884",
      accentHex: "#f5b92b",
    },
    stats: {
      patients: "50,000+",
      years: "25+",
      specialists: "20+",
      rating: "4.9",
    },
    doctors: [
      {
        id: "anita",
        name: "Dr. Anita Sharma",
        specialization: "General Dentistry",
        qualification: "BDS, MDS",
        experience: "8+ Years",
        availability: "Mon – Sat",
        image:
          "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=500&fit=crop",
      },
      {
        id: "rajesh",
        name: "Dr. Rajesh Kumar",
        specialization: "Orthodontics",
        qualification: "BDS, MDS (Ortho)",
        experience: "10+ Years",
        availability: "Mon – Fri",
        image:
          "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=500&fit=crop",
      },
    ],
    heroImages: [
      "https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1920&h=1080&fit=crop&q=80",
      "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=1920&h=1080&fit=crop&q=80",
    ],
    specialty: "Facio-Dental & Orthodontics",
    adminEmail: "admin@smilecare.in",
  },

  aradhya: {
    clinicId: "aradhya",
    name: "Aradhya Dental Clinic",
    shortName: "Aradhya",
    tagline: "Your Smile, Our Pride",
    description:
      "Aradhya Dental Clinic offers premium dental care with a patient-first philosophy. Equipped with the latest digital dentistry tools, our expert team ensures a pain-free, comfortable experience for every patient.",
    address:
      "1st Floor, Sai Complex, PB Road, Davanagere, Karnataka 577002",
    city: "Davanagere",
    phone: "+91 90123 45678",
    emergencyPhone: "+91 90123 45678",
    email: "info@aradhyadental.aradhyanextgenlabs.space",
    mapUrl: "https://maps.google.com/?q=PB+Road+Davanagere+Karnataka",
    workingHours: "9:00 AM – 1:00 PM, 4:00 PM – 8:00 PM",
    workingDays: "Mon – Sat",
    established: "2015",
    logoLetter: "A",
    colors: {
      primary: "hsl(232, 70%, 50%)",
      accent: "hsl(38, 95%, 55%)",
      primaryHex: "#2d4de0",
      accentHex: "#f5a623",
    },
    stats: {
      patients: "20,000+",
      years: "10+",
      specialists: "10+",
      rating: "4.8",
    },
    doctors: [
      {
        id: "priya",
        name: "Dr. Priya Sharma",
        specialization: "Cosmetic Dentistry",
        qualification: "BDS, MDS (Cosmetic)",
        experience: "12+ Years",
        availability: "Mon – Sat",
        image:
          "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400&h=500&fit=crop",
      },
      {
        id: "vikram",
        name: "Dr. Vikram Nair",
        specialization: "Implantology",
        qualification: "BDS, MDS, FICOI",
        experience: "8+ Years",
        availability: "Tue – Sat",
        image:
          "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&h=500&fit=crop",
      },
    ],
    heroImages: [
      "https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=1920&h=1080&fit=crop&q=80",
      "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=1920&h=1080&fit=crop&q=80",
    ],
    specialty: "Cosmetic & Implant Dentistry",
    adminEmail: "admin@aradhyadental.in",
  },
};

export const CLINIC_IDS = Object.keys(CLINICS_CONFIG) as Array<
  keyof typeof CLINICS_CONFIG
>;

export const getClinic = (clinicId: string): ClinicConfig | null =>
  CLINICS_CONFIG[clinicId] ?? null;

export const getAllClinics = (): ClinicConfig[] =>
  Object.values(CLINICS_CONFIG);
