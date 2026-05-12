import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";
import { api } from "@/lib/api";

export interface Notification {
  id: string;
  type: "success" | "warning" | "info" | "error";
  title: string;
  message: string;
  fromUser: string;
  targetRole: string;
  toUser: string;
  isRead: boolean;
  priority: "normal" | "urgent" | "emergency";
  createdAt: string;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (n: any) => Promise<void>;
  markAsRead: (id: string | number) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  fetchNotifications: () => Promise<void>;
  clearAll: () => void;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Identify user from storage
  const getAuth = () => {
    const admin = localStorage.getItem("adminAuth");
    const doctor = localStorage.getItem("doctorAuth");
    const staff = localStorage.getItem("staffAuth");
    const pharma = localStorage.getItem("pharmacistAuth");

    if (admin) return { ...JSON.parse(admin), role: "admin" };
    if (doctor) return { ...JSON.parse(doctor), role: "doctor" };
    if (staff) return { ...JSON.parse(staff), role: "staff" };
    if (pharma) return { ...JSON.parse(pharma), role: "pharmacist" };
    return null;
  };

  const fetchNotifications = useCallback(async () => {
    const auth = getAuth();
    if (!auth) return;

    try {
      const resp = await api.getNotifications(auth.id, auth.role);
      if (resp.success) {
        setNotifications(resp.data);
      }
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // 30s poll
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const addNotification = useCallback(async (n: any) => {
    const auth = getAuth();
    try {
      await api.createNotification({
        ...n,
        fromUser: auth?.name || "System"
      });
      fetchNotifications();
    } catch (err) {
      console.error("Failed to create notification:", err);
    }
  }, [fetchNotifications]);

  const markAsRead = useCallback(async (id: string | number) => {
    try {
      await api.markNotificationRead(Number(id));
      setNotifications((prev) => 
        prev.map((n) => (n.id === id.toString() ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error("Failed to mark read:", err);
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    const auth = getAuth();
    if (!auth) return;

    try {
      await api.markAllNotificationsRead(auth.id, auth.role);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error("Failed to mark all as read:", err);
    }
  }, [getAuth]);

  const clearAll = useCallback(() => setNotifications([]), []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, addNotification, markAsRead, markAllAsRead, fetchNotifications, clearAll }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationProvider");
  return ctx;
}
