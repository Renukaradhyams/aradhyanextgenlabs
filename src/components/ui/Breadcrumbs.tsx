import { Link, useLocation } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";

interface BreadcrumbsProps {
  className?: string;
}

export function Breadcrumbs({ className }: BreadcrumbsProps) {
  const location = useLocation();
  const pathnames = location.pathname.split("/").filter((x) => x);

  // If on home page, no breadcrumbs needed
  if (pathnames.length === 0) {
    return null;
  }

  return (
    <nav aria-label="Breadcrumb" className={cn("flex items-center space-x-1 sm:space-x-2 text-sm text-muted-foreground", className)}>
      <ol className="flex items-center space-x-1 sm:space-x-2">
        <li className="flex items-center">
          <Link to="/" className="hover:text-primary transition-colors flex items-center">
            <Home className="h-4 w-4" />
            <span className="sr-only">Home</span>
          </Link>
        </li>
        {pathnames.map((value, index) => {
          const isLast = index === pathnames.length - 1;
          const to = `/${pathnames.slice(0, index + 1).join("/")}`;
          
          // Format the route segment for display (e.g. "contact-us" -> "Contact Us")
          const formattedValue = value
            .replace(/-/g, " ")
            .replace(/\b\w/g, (char) => char.toUpperCase());

          return (
            <li key={to} className="flex items-center">
              <ChevronRight className="h-4 w-4 mx-1 text-muted-foreground/50" />
              {isLast ? (
                <span className="text-foreground font-semibold line-clamp-1" aria-current="page">
                  {formattedValue}
                </span>
              ) : (
                <Link to={to} className="hover:text-primary transition-colors line-clamp-1">
                  {formattedValue}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
