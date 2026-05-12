import { Link } from "react-router-dom";
import { ArrowRight, LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { CSSProperties } from "react";

interface ServiceCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  href?: string;
  className?: string;
  variant?: "default" | "featured";
  style?: CSSProperties;
}

export function ServiceCard({
  icon: Icon,
  title,
  description,
  href = "/services",
  className,
  variant = "default",
  style,
}: ServiceCardProps) {
  return (
    <motion.div
      whileHover={{ y: -10, scale: 1.03 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      style={style}
      className={className}
    >
      <Link
        to={href}
        className={cn(
          "group block p-6 md:p-8 rounded-2xl transition-all duration-500 h-full relative overflow-hidden",
          variant === "default" && "glass-card-strong hover:shadow-3d",
          variant === "featured" && "bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-3d"
        )}
      >
        {/* Animated glow overlay */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10" />
        </div>

        {/* Floating background orb */}
        <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-primary/5 group-hover:bg-primary/10 transition-all duration-700 group-hover:scale-125" />

        <motion.div
          className={cn(
            "relative flex h-16 w-16 items-center justify-center rounded-2xl mb-6 transition-all duration-500",
            variant === "default" && "bg-gradient-to-br from-primary/10 to-accent/10 text-primary group-hover:from-primary group-hover:to-accent group-hover:text-primary-foreground group-hover:shadow-lg",
            variant === "featured" && "bg-primary-foreground/20 text-primary-foreground backdrop-blur-sm"
          )}
          whileHover={{ rotate: 5, scale: 1.1 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <Icon className="h-8 w-8" />
        </motion.div>
        <h3
          className={cn(
            "relative text-xl font-semibold mb-3",
            variant === "default" && "text-foreground group-hover:text-primary transition-colors",
            variant === "featured" && "text-primary-foreground"
          )}
        >
          {title}
        </h3>
        <p
          className={cn(
            "relative text-sm leading-relaxed mb-4",
            variant === "default" && "text-muted-foreground",
            variant === "featured" && "text-primary-foreground/80"
          )}
        >
          {description}
        </p>
        <div
          className={cn(
            "relative flex items-center gap-2 text-sm font-medium transition-all duration-300 group-hover:gap-3",
            variant === "default" && "text-primary",
            variant === "featured" && "text-primary-foreground"
          )}
        >
          Learn More
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </div>

        {/* Bottom glow line */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      </Link>
    </motion.div>
  );
}
