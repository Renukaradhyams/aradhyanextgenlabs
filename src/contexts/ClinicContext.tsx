import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  ReactNode,
} from "react";
import { useParams } from "react-router-dom";
import { ClinicConfig, getClinic, CLINICS_CONFIG } from "@/data/clinics";

// ============================================================
// ClinicContext — provides active clinic config to all child
// components within a /clinics/:clinicId/* route subtree.
// ============================================================

interface ClinicContextValue {
  clinic: ClinicConfig;
  clinicId: string;
  // Helpers for building clinic-scoped links
  path: (suffix: string) => string;
}

const ClinicContext = createContext<ClinicContextValue | null>(null);

// Fallback to first clinic if something goes wrong
const FALLBACK_CLINIC = Object.values(CLINICS_CONFIG)[0];

export function ClinicProvider({ children }: { children: ReactNode }) {
  const { clinicId } = useParams<{ clinicId: string }>();
  const resolved = clinicId ? getClinic(clinicId) : null;
  const clinic = resolved ?? FALLBACK_CLINIC;

  // Apply clinic-specific CSS custom properties for theming
  useEffect(() => {
    const root = document.documentElement;
    // Parse the HSL values and apply them as CSS vars
    // This overrides the global theme for clinic-specific color
    const applyHsl = (cssVar: string, hslString: string) => {
      // hslString format: "hsl(173, 80%, 36%)"
      const match = hslString.match(/hsl\((\d+),\s*([\d.]+)%,\s*([\d.]+)%\)/);
      if (match) {
        root.style.setProperty(cssVar, `${match[1]} ${match[2]}% ${match[3]}%`);
      }
    };

    applyHsl("--primary", clinic.colors.primary);
    applyHsl("--accent", clinic.colors.accent);

    // Reset on unmount (when navigating away from clinic)
    return () => {
      root.style.removeProperty("--primary");
      root.style.removeProperty("--accent");
    };
  }, [clinic.colors.primary, clinic.colors.accent]);

  const value = useMemo<ClinicContextValue>(
    () => ({
      clinic,
      clinicId: clinic.clinicId,
      path: (suffix: string) =>
        `/clinics/${clinic.clinicId}${suffix.startsWith("/") ? suffix : `/${suffix}`}`,
    }),
    [clinic]
  );

  return (
    <ClinicContext.Provider value={value}>{children}</ClinicContext.Provider>
  );
}

/**
 * Hook to access the current clinic context.
 * Must be used inside a <ClinicProvider>.
 */
export function useClinic(): ClinicContextValue {
  const ctx = useContext(ClinicContext);
  if (!ctx) {
    // Return fallback during platform-level pages (no clinic)
    return {
      clinic: FALLBACK_CLINIC,
      clinicId: FALLBACK_CLINIC.clinicId,
      path: (s: string) => `/clinics/${FALLBACK_CLINIC.clinicId}${s}`,
    };
  }
  return ctx;
}

export default ClinicContext;
