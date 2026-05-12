import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { CalendarIcon, Clock, CheckCircle, Phone, Mail, MapPin, ArrowRight, ArrowLeft, User, FileText } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { useEffect } from "react";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100, "Name is too long"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Please enter a valid 10-digit Indian mobile number"),
  email: z.string().email("Please enter a valid email address"),
  date: z.date({ required_error: "Please select a date" }),
  timeSlot: z.string().min(1, "Please select a time slot"),
  doctor: z.string().min(1, "Please select a doctor"),
  problem: z.string().min(10, "Please describe your concern in at least 10 characters").max(500, "Description is too long"),
});

type FormData = z.infer<typeof formSchema>;

const timeSlots = [
  "4:30 PM - 5:00 PM",
  "5:00 PM - 5:30 PM",
  "5:30 PM - 6:00 PM",
  "6:00 PM - 6:30 PM",
  "6:30 PM - 7:00 PM",
  "7:00 PM - 7:30 PM",
  "7:30 PM - 8:00 PM",
  "8:00 PM - 8:30 PM",
  "8:30 PM - 9:00 PM",
];

// Doctors will be fetched from API
const initialDoctors = [
  { id: "priya", name: "Dr. Priya Sharma", specialization: "Orthodontist" },
  { id: "rajesh", name: "Dr. Rajesh Kumar", specialization: "Endodontist" },
  { id: "anita", name: "Dr. Anita Desai", specialization: "Implantologist" },
  { id: "vikram", name: "Dr. Vikram Shah", specialization: "Prosthodontist" },
  { id: "meera", name: "Dr. Meera Nair", specialization: "Pediatric Dentist" },
  { id: "amit", name: "Dr. Amit Patel", specialization: "Oral Surgeon" },
];

const steps = [
  { id: 1, title: "Personal Info", icon: User },
  { id: 2, title: "Schedule", icon: CalendarIcon },
  { id: 3, title: "Details", icon: FileText },
];

interface AppointmentWizardProps {
  onSuccess: () => void;
}

export function AppointmentWizard({ onSuccess }: AppointmentWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [doctors, setDoctors] = useState<any[]>(initialDoctors);
  const [availableSlots, setAvailableSlots] = useState<{ time: string; isAvailable: boolean; bookedBy?: string | null }[]>([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      problem: "",
      date: new Date(),
    },
  });

  const selectedDate = form.watch("date");
  const selectedDoctorId = form.watch("doctor");

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const data = await api.getDoctors();
        if (data && data.length > 0) setDoctors(data);
      } catch (err) {
        console.error("Failed to fetch doctors:", err);
      }
    };
    fetchDoctors();
  }, []);

  useEffect(() => {
    const fetchSlots = async () => {
      if (selectedDate && selectedDoctorId) {
        setIsLoadingSlots(true);
        try {
          const formattedDate = format(selectedDate, "yyyy-MM-dd");
          const slots = await api.getAvailableSlots(formattedDate, selectedDoctorId);
          setAvailableSlots(slots);
        } catch (err) {
          console.error("Failed to fetch slots:", err);
          setAvailableSlots(timeSlots.map(t => ({ time: t, isAvailable: true }))); // Fallback
        } finally {
          setIsLoadingSlots(false);
        }
      }
    };
    fetchSlots();
  }, [selectedDate, selectedDoctorId]);

  const validateStep = async (step: number) => {
    let fieldsToValidate: (keyof FormData)[] = [];
    
    switch (step) {
      case 1:
        fieldsToValidate = ["name", "phone", "email"];
        break;
      case 2:
        fieldsToValidate = ["date", "timeSlot", "doctor"];
        break;
      case 3:
        fieldsToValidate = ["problem"];
        break;
    }
    
    const result = await form.trigger(fieldsToValidate);
    return result;
  };

  const nextStep = async () => {
    const isValid = await validateStep(currentStep);
    if (isValid && currentStep < 3) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    try {
      const selectedDoctor = doctors.find(d => d.id === data.doctor);
      const appointmentData = {
        patientName: data.name,
        patientEmail: data.email,
        patientPhone: data.phone,
        doctorId: data.doctor,
        doctorName: selectedDoctor?.name || data.doctor,
        date: format(data.date, "yyyy-MM-dd"),
        timeSlot: data.timeSlot,
        treatmentType: "General Checkup", // Default for wizard, could be improved
        problem: data.problem,
      };

      await api.bookAppointment(appointmentData);
      setIsSubmitting(false);
      onSuccess();
    } catch (err: any) {
      console.error("Booking error:", err);
      alert(err.message || "Failed to book appointment. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-card p-6 md:p-8 rounded-2xl border">
      {/* Step indicator */}
      <div className="flex items-center justify-between mb-8">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <motion.div
              className={cn(
                "flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors",
                currentStep >= step.id
                  ? "bg-primary border-primary text-primary-foreground"
                  : "border-muted-foreground/30 text-muted-foreground"
              )}
              animate={currentStep === step.id ? { scale: [1, 1.1, 1] } : {}}
              transition={{ duration: 0.3 }}
            >
              {currentStep > step.id ? (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500 }}
                >
                  <CheckCircle className="h-5 w-5" />
                </motion.div>
              ) : (
                <step.icon className="h-5 w-5" />
              )}
            </motion.div>
            <span className={cn(
              "ml-2 text-sm font-medium hidden sm:block",
              currentStep >= step.id ? "text-foreground" : "text-muted-foreground"
            )}>
              {step.title}
            </span>
            {index < steps.length - 1 && (
              <div className={cn(
                "w-12 md:w-24 h-0.5 mx-2 md:mx-4 transition-colors",
                currentStep > step.id ? "bg-primary" : "bg-muted"
              )} />
            )}
          </div>
        ))}
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <AnimatePresence mode="wait">
            {/* Step 1: Personal Info */}
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <h2 className="text-xl font-bold text-foreground mb-4">
                  Personal Information
                </h2>
                
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter your full name" {...field} />
                      </FormControl>
                      <FormMessage className="animate-fade-in" />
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
                        <Input placeholder="10-digit mobile number" {...field} />
                      </FormControl>
                      <FormMessage className="animate-fade-in" />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="your@email.com" {...field} />
                      </FormControl>
                      <FormMessage className="animate-fade-in" />
                    </FormItem>
                  )}
                />
              </motion.div>
            )}

            {/* Step 2: Schedule */}
            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <h2 className="text-xl font-bold text-foreground mb-4">
                  Schedule Appointment
                </h2>
                
                <FormField
                  control={form.control}
                  name="doctor"
                  render={({ field }) => (
                    <FormItem className="mb-6">
                      <FormLabel>Select Doctor</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="border-primary/20 bg-primary/5">
                            <SelectValue placeholder="Choose your preferred specialist" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {doctors.map((doctor) => (
                            <SelectItem key={doctor.id} value={doctor.id}>
                              {doctor.name} - {doctor.specialization}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage className="animate-fade-in" />
                    </FormItem>
                  )}
                />

                <div className={cn("grid grid-cols-1 md:grid-cols-2 gap-6 transition-opacity", !selectedDoctorId && "opacity-50 pointer-events-none")}>
                  <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Preferred Date {!selectedDoctorId && "(Select Doctor first)"}</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className={cn(
                                  "w-full pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP")
                                ) : (
                                  <span>Pick a date</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) =>
                                date < new Date() || date.getDay() === 0
                              }
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage className="animate-fade-in" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="timeSlot"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Preferred Time {!selectedDoctorId && "(Select Doctor first)"}</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select time slot" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {isLoadingSlots ? (
                              <div className="p-4 text-center text-sm text-muted-foreground">Loading slots...</div>
                            ) : availableSlots.length > 0 ? (
                              availableSlots.map((slot) => (
                                <SelectItem 
                                  key={slot.time} 
                                  value={slot.time} 
                                  disabled={!slot.isAvailable}
                                  className={!slot.isAvailable ? "opacity-60 grayscale" : ""}
                                >
                                  <div className="flex items-center justify-between w-full gap-2">
                                    <span>{slot.time}</span>
                                    {!slot.isAvailable && (
                                      <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground ml-auto">
                                        Booked
                                      </span>
                                    )}
                                  </div>
                                </SelectItem>
                              ))
                            ) : (
                              <div className="p-4 text-center text-sm text-muted-foreground">No slots available for this date</div>
                            )}
                          </SelectContent>
                        </Select>
                        <FormMessage className="animate-fade-in" />
                      </FormItem>
                    )}
                  />
                </div>
              </motion.div>
            )}

            {/* Step 3: Details */}
            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <h2 className="text-xl font-bold text-foreground mb-4">
                  Describe Your Concern
                </h2>
                
                <FormField
                  control={form.control}
                  name="problem"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Dental Concern</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Please describe your dental issue or the reason for your visit..."
                          className="min-h-[150px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="animate-fade-in" />
                    </FormItem>
                  )}
                />

                {/* Summary */}
                <div className="bg-muted/50 rounded-xl p-4 space-y-2">
                  <h3 className="font-semibold text-foreground">Appointment Summary</h3>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p><span className="font-medium">Name:</span> {form.watch("name") || "-"}</p>
                    <p><span className="font-medium">Date:</span> {form.watch("date") ? format(form.watch("date"), "PPP") : "-"}</p>
                    <p><span className="font-medium">Time:</span> {form.watch("timeSlot") || "-"}</p>
                    <p><span className="font-medium">Doctor:</span> {doctors.find(d => d.id === form.watch("doctor"))?.name || "-"}</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation buttons */}
          <div className="flex justify-between mt-8">
            <Button
              type="button"
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 1}
              className={currentStep === 1 ? "invisible" : ""}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Previous
            </Button>

            {currentStep < 3 ? (
              <Button type="button" onClick={nextStep} className="btn-shine">
                Next
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="submit"
                className="btn-shine"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="mr-2"
                  >
                    ⏳
                  </motion.div>
                ) : null}
                {isSubmitting ? "Booking..." : "Book Appointment"}
              </Button>
            )}
          </div>
        </form>
      </Form>
    </div>
  );
}
