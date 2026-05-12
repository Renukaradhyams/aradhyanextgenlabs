import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "framer-motion";
import { Phone, Mail, MapPin, Clock, Send, CheckCircle, Facebook, Instagram, Twitter, Linkedin, Heart, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Layout } from "@/components/layout/Layout";
import { useToast } from "@/hooks/use-toast";
import { SEOHead } from "@/components/SEOHead";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Please enter a valid 10-digit mobile number"),
  subject: z.string().min(5, "Subject must be at least 5 characters").max(100),
  message: z.string().min(20, "Message must be at least 20 characters").max(1000),
});

type FormData = z.infer<typeof formSchema>;

const contactInfo = [
  {
    icon: MapPin,
    title: "Our Location",
    details: ["2nd Main 3rd Cross Rd,MCC B Block, Kuvempu Nagar,Davanagere, Karnataka 577004"],
    color: "from-primary to-primary/80",
  },
  {
    icon: Phone,
    title: "Phone Numbers",
    details: ["+91 98765 43210 (Main)", "+91 98765 43211 (Emergency)", "+91 22 2345 6789 (Landline)"],
    color: "from-accent to-accent/80",
  },
  {
    icon: Mail,
    title: "Email Addresses",
    details: ["info@aradhyanextgenlabs.space", "appointments@aradhyanextgenlabs.space", "support@aradhyanextgenlabs.space"],
    color: "from-success to-success/80",
  },
  {
    icon: Clock,
    title: "Working Hours",
    details: ["Monday - Saturday: 9:00 AM - 8:00 PM", "Sunday: Emergency Services Only", "Holidays: By Appointment"],
    color: "from-warning to-warning/80",
  },
];

const socialIcons = [
  { Icon: Facebook, label: "Facebook" },
  { Icon: Instagram, label: "Instagram" },
  { Icon: Twitter, label: "Twitter" },
  { Icon: Linkedin, label: "LinkedIn" },
];

export default function Contact() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
    },
  });

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    console.log("Contact form data:", data);
    toast({
      title: "Message Sent!",
      description: "We'll get back to you within 24 hours.",
    });
    setIsSubmitted(true);
    setIsSubmitting(false);
  };

  return (
    <Layout>
      <SEOHead 
        title="Contact Us"
        description="Get in touch with GowraVi Facio-Dental Clinic. Let's create your perfect smile together."
      />

      {/* Hero - Premium 3D */}
      <section className="relative py-20 md:py-28 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1600&h=900&fit=crop"
            alt=""
            className="w-full h-full object-cover opacity-8"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-background via-background/95 to-accent/5" />
        </div>
        <div className="absolute top-10 right-10 w-72 h-72 rounded-full bg-primary/8 blur-[100px] animate-blob" />
        <div className="absolute bottom-10 left-10 w-56 h-56 rounded-full bg-accent/8 blur-[80px] animate-blob-delay-2" />
        <div className="container-custom relative z-10">
          <div className="mb-8 flex justify-center md:justify-start">
            <Breadcrumbs />
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto text-center"
          >
            <span className="inline-block px-5 py-2 bg-gradient-to-r from-primary/10 to-accent/10 text-primary rounded-full text-sm font-semibold mb-6 border border-primary/20">
              <Heart className="inline h-4 w-4 mr-1 -mt-0.5" /> Get in Touch
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
              Let's Create Your <span className="gradient-text">Perfect Smile</span> Together
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Have questions or ready to start your dental journey? Our friendly team is here to help 
              you every step of the way. Reach out — we'd love to hear from you!
            </p>
          </motion.div>
        </div>
      </section>

      {/* Contact Info Cards - 3D glass */}
      <section className="py-12 -mt-8">
        <div className="container-custom">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {contactInfo.map((info, index) => (
              <motion.div
                key={info.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -8 }}
                className="glass-card-strong p-6 rounded-2xl transition-all duration-500 hover:shadow-3d"
              >
                <motion.div 
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${info.color} text-primary-foreground mb-4 shadow-lg`}
                  whileHover={{ rotate: 5, scale: 1.1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <info.icon className="h-7 w-7" />
                </motion.div>
                <h3 className="font-semibold text-foreground mb-3">{info.title}</h3>
                <div className="space-y-1">
                  {info.details.map((detail, i) => (
                    <p key={i} className="text-sm text-muted-foreground">{detail}</p>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Form & Map - 3D split layout */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Form - 3D glass card */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <h2 className="text-2xl font-bold text-foreground">Send Us a Message</h2>
              </div>
              {isSubmitted ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass-card-strong p-8 rounded-2xl text-center shadow-3d"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                    className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-success/20 to-accent/20 mx-auto mb-4"
                  >
                    <CheckCircle className="h-10 w-10 text-success" />
                  </motion.div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">Message Sent!</h3>
                  <p className="text-muted-foreground mb-6">
                    Thank you for contacting us. We'll respond within 24 hours.
                  </p>
                  <Button onClick={() => setIsSubmitted(false)} variant="outline" className="rounded-xl">
                    Send Another Message
                  </Button>
                </motion.div>
              ) : (
                <div className="glass-card-strong p-6 md:p-8 rounded-2xl shadow-3d">
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Full Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Your name" className="rounded-xl bg-background/50 border-primary/10 focus:border-primary focus:ring-primary/20" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Phone Number</FormLabel>
                              <FormControl>
                                <Input placeholder="10-digit number" className="rounded-xl bg-background/50 border-primary/10 focus:border-primary focus:ring-primary/20" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email Address</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="your@email.com" className="rounded-xl bg-background/50 border-primary/10 focus:border-primary focus:ring-primary/20" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="subject"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Subject</FormLabel>
                            <FormControl>
                              <Input placeholder="How can we help?" className="rounded-xl bg-background/50 border-primary/10 focus:border-primary focus:ring-primary/20" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="message"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Your Message</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Write your message here..."
                                className="min-h-[150px] rounded-xl bg-background/50 border-primary/10 focus:border-primary focus:ring-primary/20"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <Button
                        type="submit"
                        size="lg"
                        className="w-full btn-shine btn-glow btn-ripple rounded-xl bg-gradient-to-r from-primary to-accent border-0"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? "Sending..." : "Send Message"}
                        <Send className="ml-2 h-5 w-5" />
                      </Button>
                    </form>
                  </Form>
                </div>
              )}
            </motion.div>

            {/* Right side - Map + Info */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold text-foreground mb-6">Find Us</h2>
              {/* Map - 3D frame */}
              <div className="rounded-2xl overflow-hidden shadow-3d border border-primary/10 h-[350px]">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3769.9668461259!2d72.8307!3d19.1196!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTnCsDA3JzEwLjYiTiA3MsKwNDknNTAuNSJF!5e0!3m2!1sen!2sin!4v1234567890"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Gouravi Location"
                />
              </div>

              {/* Social Icons */}
              <div className="glass-card-strong p-6 rounded-2xl shadow-3d">
                <h3 className="font-semibold text-foreground mb-4">Connect With Us</h3>
                <div className="flex items-center gap-3">
                  {socialIcons.map(({ Icon, label }) => (
                    <motion.a
                      key={label}
                      href="#"
                      whileHover={{ y: -4, scale: 1.15 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex h-12 w-12 items-center justify-center rounded-xl glass-card-strong text-primary hover:bg-gradient-to-br hover:from-primary hover:to-accent hover:text-primary-foreground transition-all duration-300 hover:shadow-lg"
                    >
                      <Icon className="h-5 w-5" />
                    </motion.a>
                  ))}
                </div>
                <p className="text-sm text-muted-foreground mt-4">
                  Follow us for dental tips, promotions, and behind-the-scenes looks at our clinic!
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
