import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, ShieldAlert } from "lucide-react";

interface MedicalAlertSentinelProps {
  isSentinel: boolean | number;
  compact?: boolean;
}

export const MedicalAlertSentinel: React.FC<MedicalAlertSentinelProps> = ({ isSentinel, compact = false }) => {
  if (!isSentinel) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className={`relative ${compact ? "p-1" : "p-4"}`}
      >
        <motion.div
          animate={{
            boxShadow: [
              "0 0 0 0px rgba(239, 68, 68, 0)",
              "0 0 0 10px rgba(239, 68, 68, 0.4)",
              "0 0 0 20px rgba(239, 68, 68, 0)"
            ]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className={`bg-destructive/10 border-2 border-destructive text-destructive rounded-2xl flex items-center gap-3 overflow-hidden ${compact ? "px-2 py-1" : "px-4 py-3"}`}
        >
          <div className={`rounded-full bg-destructive text-destructive-foreground flex items-center justify-center shrink-0 ${compact ? "w-5 h-5" : "w-10 h-10"}`}>
            <ShieldAlert className={compact ? "w-3 h-3" : "w-6 h-6"} />
          </div>
          <div className="flex-1">
            <h4 className={`font-black uppercase tracking-tighter ${compact ? "text-[8px] leading-tight" : "text-sm"}`}>
              Critical Medical Alert
            </h4>
            {!compact && (
              <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest leading-none mt-0.5">
                Sentinel Protection Active
              </p>
            )}
          </div>
          {!compact && (
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 5 }}
            >
              <AlertTriangle className="w-5 h-5 opacity-50" />
            </motion.div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
