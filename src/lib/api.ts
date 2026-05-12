const configuredApiBaseUrl = ((import.meta as any).env.VITE_API_BASE_URL ?? '').trim();

const normalizeBaseUrl = (url: string) => url.replace(/\/$/, '');

const getCandidateApiBaseUrls = () => {
  const urls: string[] = [];
  if (configuredApiBaseUrl) urls.push(configuredApiBaseUrl);
  if (typeof window !== 'undefined') urls.push(`${window.location.origin}/api`);
  const isLocal = typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  if (isLocal) {
    urls.push('http://localhost:3000/api');
    urls.push('http://127.0.0.1:3000/api');
  }
  return [...new Set(urls.map(normalizeBaseUrl))];
};

const getActiveClinicId = (): string => {
  return localStorage.getItem('activeClinicId') || 'gouravi';
};

const getAuthHeaders = (clinicIdOverride?: string) => {
  const token = localStorage.getItem('adminAuthToken') ||
    localStorage.getItem('staffAuthToken') ||
    localStorage.getItem('doctorAuthToken') ||
    localStorage.getItem('pharmacistAuthToken');
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : '',
    'X-Clinic-ID': clinicIdOverride || getActiveClinicId(),
  };
};

const getPublicHeaders = (clinicIdOverride?: string) => ({
  'Content-Type': 'application/json',
  'X-Clinic-ID': clinicIdOverride || getActiveClinicId(),
});

const parseResponseBody = async (res: Response) => {
  const text = await res.text();
  if (!text) return null;
  try { return JSON.parse(text); } catch { return null; }
};

const requestJson = async (path: string, options?: RequestInit) => {
  const apiBases = getCandidateApiBaseUrls();
  let lastError: Error | null = null;
  for (const baseUrl of apiBases) {
    const url = `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
    try {
      const res = await fetch(url, options);
      const data = await parseResponseBody(res);
      if (!res.ok) {
        if (apiBases.length > 1 && res.status === 404 && baseUrl !== apiBases[apiBases.length - 1]) continue;
        
        let message = `API Error: ${res.status} ${res.statusText}`;
        if (data) {
          if (data.error) {
            message = data.error;
          } else if (data.message) {
            message = data.message;
            if (data.details) {
              message += `: ${data.details}`;
            }
          }
        }
        console.error(`[API FAIL] ${options?.method || 'GET'} ${url}`, { status: res.status, data });
        throw new Error(message);
      }
      return data;
    } catch (error) {
      console.error(`[API ERROR] ${options?.method || 'GET'} ${path}`, error);
      lastError = error instanceof Error ? error : new Error('Request failed');
    }
  }
  throw lastError || new Error('Request failed');
};

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  qualification: string;
  experience: string;
  image: string;
  workingHoursStart: string;
  workingHoursEnd: string;
}

export interface Appointment {
  id: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  doctorId: string;
  doctorName: string;
  date: string;
  timeSlot: string;
  treatmentType: string;
  status: string;
  notes?: string;
  createdAt: string;
}

export interface Patient {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  age?: number;
  gender?: string;
  address?: string;
  bloodGroup?: string;
  status?: string;
  registeredDate?: string;
  isSentinel?: number;
}

export const api = {
  // ── Platform-level APIs ──────────────────────────────────────
  getClinics: () => requestJson('/clinics'),

  getSmartSlots: (params: {
    date: string;
    timePreference?: string;
    treatment?: string;
    clinicId?: string;
  }) => {
    const qs = new URLSearchParams();
    qs.set('date', params.date);
    if (params.timePreference) qs.set('timePreference', params.timePreference);
    if (params.treatment) qs.set('treatment', params.treatment);
    if (params.clinicId) qs.set('clinicId', params.clinicId);
    return requestJson(`/smart-slots?${qs.toString()}`);
  },

  // ── Super Admin ───────────────────────────────────────────────
  superAdminLogin: (email: string, password: string) => requestJson('/super-admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  }),

  getSuperAdminAnalytics: () => requestJson('/super-admin/analytics', {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('superAdminToken') || ''}`,
    },
  }),

  // ── Public (Clinic-scoped) ────────────────────────────────────
  getDoctors: (clinicId?: string): Promise<Doctor[]> =>
    requestJson('/doctors', { headers: getPublicHeaders(clinicId) }),

  getAvailableSlots: async (date: string, doctorId: string, clinicId?: string) => {
    const data = await requestJson(
      `/available-slots?date=${date}&doctorId=${doctorId}`,
      { headers: getPublicHeaders(clinicId) }
    );
    return data.slots;
  },

  bookAppointment: (data: any, clinicId?: string) => requestJson('/appointments', {
    method: 'POST',
    headers: getPublicHeaders(clinicId),
    body: JSON.stringify(data),
  }),

  trackAppointment: (id: string, clinicId?: string) =>
    requestJson(`/appointments/track/${id}`, { headers: getPublicHeaders(clinicId) }),

  // ── Auth ─────────────────────────────────────────────────────
  login: (email: string, password: string, role: string, clinicId?: string) => requestJson('/login', {
    method: 'POST',
    headers: getPublicHeaders(clinicId),
    body: JSON.stringify({ email, password, role }),
  }),

  // Admin / General Appts
  getAppointments: async (): Promise<Appointment[]> => {
    const res = await requestJson('/admin/appointments', { headers: getAuthHeaders() });
    return Array.isArray(res.data) ? res.data : [];
  },

  getAdminAppointments: function () { return this.getAppointments(); },

  updateAppointmentStatus: (id: string, status: string) => requestJson(`/admin/appointments/${id}/status`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify({ status }),
  }),

  rescheduleAppointment: (id: string, date: string, timeSlot: string) => requestJson(`/admin/appointments/${id}/reschedule`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify({ date, timeSlot }),
  }),

  // Patients
  getPatients: async (): Promise<Patient[]> => {
    const res = await requestJson('/admin/patients', { headers: getAuthHeaders() });
    return Array.isArray(res.data) ? res.data : [];
  },

  getPatient: (id: string): Promise<Patient> => requestJson(`/admin/patients/${id}`, { headers: getAuthHeaders() }),
  getPatientById: function (id: string) { return this.getPatient(id); },

  registerPatient: (data: any) => requestJson('/admin/patients', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  }),

  updatePatient: (id: string, data: any) => requestJson(`/admin/patients/${id}`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  }),

  deletePatient: (id: string) => requestJson(`/admin/patients/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  }),

  // Clinical / History
  getMedicalHistory: async (patientId: string) => {
    const res = await requestJson(`/admin/patients/${patientId}/medical-history`, { headers: getAuthHeaders() });
    return Array.isArray(res.data) ? res.data : [];
  },

  getPatientMedicalHistory: function (id: string) { return this.getMedicalHistory(id); },

  addMedicalHistory: (patientId: string, data: any) => requestJson(`/admin/patients/${patientId}/medical-history`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  }),

  updateMedicalHistory: (id: string, data: any) => requestJson(`/admin/medical-history/${id}`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  }),

  deleteMedicalHistory: (id: string) => requestJson(`/admin/medical-history/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  }),

  getDentalChart: (patientId: string) => requestJson(`/admin/patients/${patientId}/dental-chart`, { headers: getAuthHeaders() }),

  updateDentalChart: (patientId: string, chartData: any) => requestJson(`/admin/patients/${patientId}/dental-chart`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(chartData),
  }),

  getFullPatientHistory: async (patientId: string) => {
    const isDoctor = !!localStorage.getItem('doctorAuthToken');
    const path = isDoctor ? `/doctor/patient/${patientId}` : `/admin/patients/${patientId}/full-history`;
    return requestJson(path, { headers: getAuthHeaders() });
  },

  // Doctors (Admin Management)
  getAdminDoctors: async () => {
    const res = await requestJson('/admin/doctors', { headers: getAuthHeaders() });
    return Array.isArray(res.data) ? res.data : [];
  },

  addDoctor: (data: any) => requestJson('/admin/doctors', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  }),

  updateDoctor: (id: string, data: any) => requestJson(`/admin/doctors/${id}`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  }),

  deleteDoctor: (id: string) => requestJson(`/admin/doctors/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  }),

  // Credentials
  getCredentials: () => requestJson("/admin/credentials", { headers: getAuthHeaders() }),
  upsertCredentials: (data: any) => requestJson("/admin/credentials", {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  }),
  deleteCredentials: (id: number) => requestJson(`/admin/credentials/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders()
  }),
  getUsersForCredentials: () => requestJson("/admin/credentials/users", { headers: getAuthHeaders() }),

  // Dashboard Stats
  getDashboardStats: async () => {
    const res = await requestJson('/admin/dashboard-stats', { headers: getAuthHeaders() });
    return res.data || res || {};
  },
  getAppointmentTrends: async () => {
    const res = await requestJson('/admin/appointment-trends', { headers: getAuthHeaders() });
    return { success: res.success, data: Array.isArray(res.data) ? res.data : [] };
  },
  getLowStockMedicines: async () => {
    const res = await requestJson('/admin/low-stock', { headers: getAuthHeaders() });
    return { success: res.success, data: Array.isArray(res.data) ? res.data : [] };
  },

  getStaffStats: () => requestJson('/staff/dashboard-stats', { headers: getAuthHeaders() }),

  getDoctorStats: (doctorId: string) => requestJson(`/doctor/dashboard-stats/${doctorId}`, { headers: getAuthHeaders() }),

  // Staff / Nurse
  getReceptionists: async () => {
    const res = await requestJson('/admin/receptionists', { headers: getAuthHeaders() });
    return Array.isArray(res.data) ? res.data : [];
  },

  getLiveQueue: async () => {
    const res = await requestJson('/staff/live-queue', { headers: getAuthHeaders() });
    return { ...res, data: Array.isArray(res?.data) ? res.data : [] };
  },

  // Pharmacist
  getMedicines: async () => {
    const res = await requestJson('/pharmacist/medicines', { headers: getAuthHeaders() });
    return { ...res, data: Array.isArray(res?.data) ? res.data : [] };
  },

  addMedicine: (data: any) => requestJson('/pharmacist/medicines', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  }),

  updateMedicine: (id: string, data: any) => requestJson(`/pharmacist/medicines/${id}`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  }),

  deleteMedicine: (id: string) => requestJson(`/pharmacist/medicines/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  }),

  getAllPrescriptions: async () => {
    const res = await requestJson('/pharmacist/prescriptions', { headers: getAuthHeaders() });
    return { ...res, data: Array.isArray(res?.data) ? res.data : [] };
  },

  updatePrescriptionStatus: (id: string, status: string) => requestJson(`/pharmacist/prescriptions/${id}/status`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify({ status }),
  }),

  // Doctor Actions
  createPrescription: (data: any) => requestJson('/doctor/prescription', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  }),

  // Notifications
  getNotifications: async (userId: string, role: string) => {
    const res = await requestJson(`/notifications/${userId}/${role}`, {
      headers: getAuthHeaders(),
    });
    return Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
  },

  createNotification: (data: any) => requestJson('/notifications', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  }),

  markNotificationRead: (id: number) => requestJson(`/notifications/${id}/read`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
  }),

  markAllNotificationsRead: (userId: string, role: string) => requestJson(`/notifications/mark-all-read/${userId}/${role}`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
  }),
};
