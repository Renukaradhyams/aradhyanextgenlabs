import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, Clock, Facebook, Instagram, Twitter, Linkedin, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { useClinic } from "@/contexts/ClinicContext";

const socialIcons = [
  { Icon: Facebook, label: "Facebook" },
  { Icon: Instagram, label: "Instagram" },
  { Icon: Twitter, label: "Twitter" },
  { Icon: Linkedin, label: "LinkedIn" },
];

export function Footer() {
  const { clinic, path } = useClinic();

  const quickLinks = [
    { name: "About Us", href: path("/about") },
    { name: "Our Services", href: path("/services") },
    { name: "Meet Our Doctors", href: path("/doctors") },
    { name: "Book Appointment", href: path("/appointment") },
    { name: "Gallery", href: path("/gallery") },
    { name: "Contact Us", href: path("/contact") },
  ];

  const services = [
    { name: "General Dentistry", href: path("/services#general") },
    { name: "Root Canal Treatment", href: path("/services#rootcanal") },
    { name: "Dental Implants", href: path("/services#implants") },
    { name: "Braces & Aligners", href: path("/services#braces") },
    { name: "Cosmetic Dentistry", href: path("/services#cosmetic") },
    { name: "Teeth Whitening", href: path("/services#whitening") },
  ];

  return (
    <footer className="relative overflow-hidden">
      {/* Emergency banner */}
      <div className="relative bg-gradient-to-r from-primary via-primary to-accent py-5">
        <div className="container-custom relative">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <motion.div
                className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-foreground/20 backdrop-blur-sm"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Phone className="h-7 w-7 text-primary-foreground" />
              </motion.div>
              <div>
                <p className="text-sm text-primary-foreground/80">24/7 Emergency</p>
                <p className="text-xl font-bold text-primary-foreground">{clinic.emergencyPhone}</p>
              </div>
            </div>
            <p className="text-primary-foreground/90 text-center md:text-right font-medium">
              Dental emergency? We're here to help around the clock!
            </p>
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="relative bg-slate-50 text-slate-600 border-t border-slate-200">
        <div className="absolute top-0 left-1/4 w-80 h-80 rounded-full bg-blue-100 blur-[100px] opacity-50" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full bg-indigo-100 blur-[100px] opacity-50" />

        <div className="container-custom py-10 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Brand */}
            <div className="space-y-6">
              <Link to={path("/")} className="flex items-center gap-3 group" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-black text-xl shadow-md">
                  {clinic.logoLetter}
                </div>
                <div className="flex flex-col">
                  <span className="text-xl font-bold text-slate-900 tracking-tight">{clinic.shortName}</span>
                  <span className="text-xs text-slate-500 font-medium">{clinic.specialty}</span>
                </div>
              </Link>
              <p className="text-slate-600 text-sm leading-relaxed font-medium">{clinic.description}</p>
              <div className="flex items-center gap-3">
                {socialIcons.map(({ Icon, label }) => (
                  <motion.a key={label} href="#" whileHover={{ y: -4, scale: 1.1 }} whileTap={{ scale: 0.95 }}
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-600 hover:text-blue-600 hover:shadow-md transition-all duration-300 border border-slate-200">
                    <Icon className="h-5 w-5" />
                  </motion.a>
                ))}
              </div>
              {/* Platform badge */}
              <Link to="/" className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-500 hover:text-blue-600 transition-colors shadow-sm">
                <span className="text-[10px] font-bold uppercase tracking-wider">Part of</span>
                <span className="font-bold text-slate-900">Aradhya NextGen Labs</span>
              </Link>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-6">Quick Links</h3>
              <ul className="space-y-3">
                {quickLinks.map((link) => (
                  <li key={link.name}>
                    <Link to={link.href} className="text-slate-600 font-medium hover:text-blue-600 transition-colors text-sm hover:translate-x-1 inline-flex items-center gap-1 duration-200 group">
                      <ArrowRight className="h-3 w-3 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all duration-200 text-blue-600" />
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Services */}
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-6">Our Services</h3>
              <ul className="space-y-3">
                {services.map((service) => (
                  <li key={service.name}>
                    <Link to={service.href} className="text-slate-600 font-medium hover:text-blue-600 transition-colors text-sm hover:translate-x-1 inline-flex items-center gap-1 duration-200 group">
                      <ArrowRight className="h-3 w-3 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all duration-200 text-blue-600" />
                      {service.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-6">Contact Info</h3>
                <ul className="space-y-4">
                  <li className="flex items-start gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 border border-blue-100 flex-shrink-0 mt-0.5">
                      <MapPin className="h-4 w-4 text-blue-600" />
                    </div>
                    <span className="text-slate-600 font-medium text-sm">{clinic.address}</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 border border-blue-100 flex-shrink-0">
                      <Phone className="h-4 w-4 text-blue-600" />
                    </div>
                    <span className="text-slate-600 font-medium text-sm">{clinic.phone}</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 border border-blue-100 flex-shrink-0">
                      <Mail className="h-4 w-4 text-blue-600" />
                    </div>
                    <span className="text-slate-600 font-medium text-sm">{clinic.email}</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 border border-blue-100 flex-shrink-0 mt-0.5">
                      <Clock className="h-4 w-4 text-blue-600" />
                    </div>
                    <div className="text-slate-600 font-medium text-sm">
                      <p className="text-slate-900 font-bold">{clinic.workingDays}: {clinic.workingHours}</p>
                      <p>Sunday: Emergency Only</p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-slate-200">
          <div className="container-custom py-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-500 font-medium">
              <p>© {new Date().getFullYear()} {clinic.name}. All rights reserved. | Aradhya NextGen Labs</p>
              <div className="flex items-center gap-6">
                <Link to={path("/faq")} className="hover:text-blue-600 transition-colors">FAQ</Link>
                <Link to={path("/testimonials")} className="hover:text-blue-600 transition-colors">Testimonials</Link>
                <a href="#" className="hover:text-blue-600 transition-colors">Privacy Policy</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
