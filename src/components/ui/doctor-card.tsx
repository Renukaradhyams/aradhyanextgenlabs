import { Clock, Award, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { CSSProperties } from "react";

interface DoctorCardProps {
  name: string;
  specialization: string;
  qualification: string;
  experience: string;
  availability: string;
  image: string;
  className?: string;
  style?: CSSProperties;
  onViewProfile?: () => void;
}

export function DoctorCard({
  name,
  specialization,
  qualification,
  experience,
  availability,
  image,
  className,
  style,
  onViewProfile,
}: DoctorCardProps) {
  return (
    <div
      style={style}
      className={cn(
        "group glass-card-strong rounded-2xl overflow-hidden cursor-pointer relative",
        "transition-all duration-300 hover:-translate-y-3 hover:shadow-3d will-change-transform",
        className
      )}
      onClick={onViewProfile}
    >
      {/* Image */}
      <div className="relative h-60 md:h-68 overflow-hidden">
        <img
          src={image}
          alt={name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/20 to-transparent" />
        
        {/* Glow overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
          <span className="inline-block px-3.5 py-1.5 bg-gradient-to-r from-primary to-accent text-primary-foreground text-xs font-semibold rounded-full shadow-lg">
            {specialization}
          </span>
          {onViewProfile && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 glass-card rounded-full text-xs font-medium text-foreground opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-1 group-hover:translate-y-0">
              <Eye className="h-3 w-3" />
              View
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="text-lg font-semibold text-foreground mb-0.5 group-hover:text-primary transition-colors duration-200">{name}</h3>
        <p className="text-xs text-muted-foreground mb-3">{qualification}</p>
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/10">
              <Award className="h-3 w-3 text-primary" />
            </div>
            <span>{experience}</span>
          </div>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/10">
              <Clock className="h-3 w-3 text-primary" />
            </div>
            <span>{availability}</span>
          </div>
        </div>
      </div>

      {/* Bottom glow */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </div>
  );
}
