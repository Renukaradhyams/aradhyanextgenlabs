import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, MessageCircle, Calendar, X, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

const actions = [
  {
    icon: Phone,
    label: "Call Now",
    href: "tel:+919876543210",
    color: "bg-green-500 hover:bg-green-600",
    external: true,
  },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    href: "https://wa.me/919876543210?text=Hi, I would like to book an appointment",
    color: "bg-[#25D366] hover:bg-[#20BD5A]",
    external: true,
  },
  {
    icon: Calendar,
    label: "Book Appointment",
    href: "/appointment",
    color: "bg-primary hover:bg-primary/90",
    external: false,
  },
];

export function FloatingActions() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {isOpen && (
          <>
            {actions.map((action, index) => (
              <motion.div
                key={action.label}
                initial={{ opacity: 0, scale: 0, y: 20 }}
                animate={{ 
                  opacity: 1, 
                  scale: 1, 
                  y: 0,
                  transition: { delay: (actions.length - 1 - index) * 0.05 }
                }}
                exit={{ 
                  opacity: 0, 
                  scale: 0, 
                  y: 20,
                  transition: { delay: index * 0.05 }
                }}
                className="flex items-center gap-3"
              >
                <span className="bg-card px-3 py-1.5 rounded-lg shadow-lg text-sm font-medium text-foreground whitespace-nowrap">
                  {action.label}
                </span>
                {action.external ? (
                  <a
                    href={action.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      "flex h-12 w-12 items-center justify-center rounded-full text-white shadow-lg transition-all",
                      action.color
                    )}
                  >
                    <action.icon className="h-5 w-5" />
                  </a>
                ) : (
                  <Link
                    to={action.href}
                    className={cn(
                      "flex h-12 w-12 items-center justify-center rounded-full text-primary-foreground shadow-lg transition-all",
                      action.color
                    )}
                    onClick={() => setIsOpen(false)}
                  >
                    <action.icon className="h-5 w-5" />
                  </Link>
                )}
              </motion.div>
            ))}
          </>
        )}
      </AnimatePresence>

      {/* Main button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex h-14 w-14 items-center justify-center rounded-full shadow-xl transition-colors",
          isOpen 
            ? "bg-muted-foreground text-background" 
            : "bg-primary text-primary-foreground"
        )}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        animate={isOpen ? {} : {
          scale: [1, 1.05, 1],
          transition: {
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          },
        }}
      >
        <motion.div
          animate={{ rotate: isOpen ? 135 : 0 }}
          transition={{ duration: 0.2 }}
        >
          {isOpen ? <X className="h-6 w-6" /> : <Plus className="h-6 w-6" />}
        </motion.div>
      </motion.button>
    </div>
  );
}
