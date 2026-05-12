import { ReactNode } from "react";
import { SmartHeader } from "./SmartHeader";
import { Footer } from "./Footer";
import { FloatingActions } from "@/components/FloatingActions";
import { BackToTop } from "@/components/BackToTop";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <SmartHeader />
      <main className="flex-1">{children}</main>
      <Footer />
      <FloatingActions />
      <BackToTop />
    </div>
  );
}
