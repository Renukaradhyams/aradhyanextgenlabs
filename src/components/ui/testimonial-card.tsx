import { Star, Quote } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { CSSProperties } from "react";

interface TestimonialCardProps {
  name: string;
  location: string;
  rating: number;
  text: string;
  image?: string;
  className?: string;
  style?: CSSProperties;
}

export function TestimonialCard({
  name,
  location,
  rating,
  text,
  image,
  className,
  style,
}: TestimonialCardProps) {
  return (
    <motion.div
      whileHover={{ y: -8, rotateX: 1 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      style={{ ...style, perspective: "800px" }}
      className={cn(
        "group relative glass-card-strong p-6 md:p-8 rounded-2xl transition-all duration-500 hover:shadow-3d",
        className
      )}
    >
      {/* Decorative gradient orb */}
      <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-primary/5 group-hover:bg-primary/10 transition-all duration-700 group-hover:scale-150 blur-xl" />
      
      <Quote className="absolute top-4 right-4 h-10 w-10 text-primary/10 group-hover:text-primary/25 transition-colors duration-500" />
      <div className="flex items-center gap-1 mb-4 relative">
        {Array.from({ length: 5 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
          >
            <Star
              className={cn(
                "h-5 w-5",
                i < rating ? "text-warning fill-warning" : "text-muted"
              )}
            />
          </motion.div>
        ))}
      </div>
      <p className="text-foreground leading-relaxed mb-6 relative">"{text}"</p>
      <div className="flex items-center gap-3 relative">
        {image ? (
          <img
            src={image}
            alt={name}
            className="h-12 w-12 rounded-full object-cover ring-2 ring-primary/20"
          />
        ) : (
          <motion.div 
            className="h-12 w-12 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center ring-2 ring-primary/10"
            whileHover={{ scale: 1.1 }}
          >
            <span className="text-lg font-semibold text-primary">
              {name.charAt(0)}
            </span>
          </motion.div>
        )}
        <div>
          <p className="font-semibold text-foreground">{name}</p>
          <p className="text-sm text-muted-foreground">{location}</p>
        </div>
      </div>
      {/* Bottom glow */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-b-2xl" />
    </motion.div>
  );
}
