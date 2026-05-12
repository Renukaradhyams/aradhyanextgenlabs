import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle, Phone, Mail, MapPin, Clock, CalendarCheck, ShieldCheck, Cpu, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { SEOHead } from "@/components/SEOHead";
import { AppointmentWizard } from "@/components/AppointmentWizard";
import { useToast } from "@/hooks/use-toast";

const trustBadges = [
  { icon: CalendarCheck, title: "Easy Booking", desc: "Simple 3-step process" },
  { icon: ShieldCheck, title: "Certified Doctors", desc: "20+ experienced specialists" },
  { icon: Cpu, title: "Modern Equipment", desc: "State-of-the-art technology" },
  { icon: Sparkles, title: "Safe & Hygienic", desc: "NABH accredited facility" },
];

export default function Appointment() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  const handleSuccess = () => {
    toast({
      title: "Appointment Booked!",
      description: "We'll send you a confirmation email shortly.",
    });
    setIsSubmitted(true);
  };

  if (isSubmitted) {
    return (
      <Layout>
        <SEOHead 
          title="Appointment Confirmed"
          description="Your appointment at GowraVi Facio-Dental Clinic has been confirmed."
        />
        <section className="section-padding">
          <div className="container-custom">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, type: "spring" }}
              className="max-w-xl mx-auto text-center glass-card-strong rounded-3xl p-10 shadow-3d"
            >
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.4, delay: 0.2, type: "spring", stiffness: 200 }}
                className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-success/20 to-accent/20 mx-auto mb-6"
              >
                <CheckCircle className="h-10 w-10 text-success" />
              </motion.div>
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-3xl font-bold text-foreground mb-4"
              >
                Appointment Confirmed!
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-muted-foreground mb-8"
              >
                Thank you for booking with GowraVi Facio-Dental Clinic. We've sent a 
                confirmation email to your registered email address.
              </motion.p>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-muted/50 p-6 rounded-2xl border border-primary/10 mb-8"
              >
                <h3 className="font-semibold text-foreground mb-4">What's Next?</h3>
                <ul className="text-left space-y-3 text-muted-foreground">
                  {[
                    "Check your email for appointment confirmation",
                    "Arrive 10 minutes before your scheduled time",
                    "Bring any previous dental records if available",
                  ].map((item, index) => (
                    <motion.li 
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + index * 0.1 }}
                      className="flex items-start gap-3"
                    >
                      <CheckCircle className="h-5 w-5 text-success flex-shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
              <Button onClick={() => setIsSubmitted(false)} variant="outline" className="rounded-xl">
                Book Another Appointment
              </Button>
            </motion.div>
          </div>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEOHead 
        title="Book Your Smile Appointment"
        description="Start your smile journey today. Book your dental appointment online at GowraVi Facio-Dental Clinic."
      />

      {/* Hero - Premium 3D */}
      <section className="relative py-20 md:py-28 overflow-hidden">
        {/* Background image with overlay */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1600&h=900&fit=crop"
            alt=""
            className="w-full h-full object-cover opacity-10"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-background via-background/95 to-primary/5" />
        </div>
        <div className="absolute top-10 right-10 w-80 h-80 rounded-full bg-primary/8 blur-[120px] animate-blob" />
        <div className="absolute bottom-10 left-20 w-64 h-64 rounded-full bg-accent/8 blur-[100px] animate-blob-delay-2" />
        
        {/* Floating dental icons */}
        <div className="absolute top-20 left-10 opacity-5 text-primary">
          <svg width="60" height="60" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.5 2 6 4.5 6 7c0 2 .5 3.5 1 5 .5 1.5 1 3 1 5s.5 5 2 5 2-2 2-5v-2c0-1 .5-1 1-1s1 0 1 1v2c0 3 .5 5 2 5s2-3 2-5c0-2 .5-3.5 1-5s1-3 1-5c0-2.5-2.5-5-6-5z"/></svg>
        </div>
        <div className="absolute bottom-20 right-20 opacity-5 text-accent">
          <svg width="80" height="80" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.5 2 6 4.5 6 7c0 2 .5 3.5 1 5 .5 1.5 1 3 1 5s.5 5 2 5 2-2 2-5v-2c0-1 .5-1 1-1s1 0 1 1v2c0 3 .5 5 2 5s2-3 2-5c0-2 .5-3.5 1-5s1-3 1-5c0-2.5-2.5-5-6-5z"/></svg>
        </div>

        <div className="container-custom relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto text-center"
          >
            <span className="inline-block px-5 py-2 bg-gradient-to-r from-primary/10 to-accent/10 text-primary rounded-full text-sm font-semibold mb-6 border border-primary/20">
              ✨ Start Your Smile Journey
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
              Book Your <span className="gradient-text">Confident Smile</span> Appointment
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              Your journey to a brighter, healthier smile begins here. Our caring team ensures every visit is 
              stress-free, comfortable, and tailored to your unique needs. Let us help you smile with confidence.
            </p>
          </motion.div>

          {/* Trust Badges */}
          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {trustBadges.map((badge, index) => (
              <motion.div
                key={badge.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 + index * 0.1 }}
                whileHover={{ y: -4, scale: 1.03 }}
                className="glass-card-strong rounded-2xl p-4 text-center"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 mx-auto mb-3">
                  <badge.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground text-sm">{badge.title}</h3>
                <p className="text-xs text-muted-foreground mt-1">{badge.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Form Section - 3D glass */}
      <section className="section-padding relative">
        <div className="container-custom">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Wizard Form - Glass card */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="lg:col-span-2"
            >
              <div className="glass-card-strong rounded-3xl p-1 shadow-3d">
                <AppointmentWizard onSuccess={handleSuccess} />
              </div>
            </motion.div>

            {/* Sidebar - 3D cards */}
            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="space-y-6"
            >
              <div className="glass-card-strong p-6 rounded-2xl shadow-3d">
                <h3 className="font-semibold text-foreground mb-4">Contact Information</h3>
                <div className="space-y-4">
                  {[
                    { Icon: Phone, label: "Phone", value: "+91 98765 43210" },
                    { Icon: Mail, label: "Email", value: "info@aradhyanextgenlabs.space" },
                    { Icon: MapPin, label: "Address", value: "2nd Main 3rd Cross Rd,MCC B Block, Kuvempu Nagar,Davanagere, Karnataka 577004" },
                    { Icon: Clock, label: "Working Hours", value: "Mon - Sat: 4:30 PM - 9:00 PM" },
                  ].map(({ Icon, label, value }) => (
                    <div key={label} className="flex items-start gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 flex-shrink-0">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{label}</p>
                        <p className="text-sm text-muted-foreground">{value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-card-strong p-6 rounded-2xl border-primary/20 shadow-3d bg-gradient-to-br from-primary/5 to-accent/5">
                <h3 className="font-semibold text-foreground mb-3">Need Urgent Care?</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  For dental emergencies, call our 24/7 helpline immediately.
                </p>
                <a href="tel:+919876543210">
                  <Button variant="outline" className="w-full rounded-xl border-primary/30">
                    <Phone className="mr-2 h-4 w-4" />
                    Emergency: +91 98765 43210
                  </Button>
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
