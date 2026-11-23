export type Doctor = {
  id: string;
  name: string;
  qualification: string;
  experience: string;
  specialization: string;
  image: string;
  active: boolean;
};

export type Service = {
  id: string;
  slug: string;
  name: string;
  type: "Specialized" | "General";
  shortDescription: string;
  description: string;
  benefits: string[];
  duration: string;
  price: number;
  doctorId: string;
  image: string;
  active: boolean;
  icon: string;
};

export type Testimonial = {
  id: string;
  patient: string;
  feedback: string;
  before: string;
  after: string;
  condition: string;
};

export type Booking = {
  id: string;
  serviceId?: string;
  doctorId?: string;
  customerId: string;
  customerName?: string;
  date: string;
  time: string;
  status: "Pending" | "Approved" | "Completed" | "Cancelled" | "No Show";
  condition?: string;
  otherCondition?: string;
  referral?: string;
  notes?: string;
};

export type Equipment = {
  id: string;
  name: string;
  description: string;
  benefits: string[];
  image: string;
  category: string;
};

export const painConditions = [
  "Back Pain",
  "Neck & Shoulder Pain",
  "Knee / Joint Pain",
  "Sports Injury",
  "Post-Surgery Rehabilitation",
  "Stroke / Neurological Condition",
  "Arthritis",
  "Posture Related Pain",
  "Paediatric Concern",
  "Others",
] as const;


export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  age: number;
  gender: "Male" | "Female" | "Other";
  active: boolean;
  joined: string;
};

const IMG = (seed: string, w = 800, h = 800) =>
  `https://images.unsplash.com/${seed}?auto=format&fit=crop&w=${w}&h=${h}&q=80`;

export const doctors: Doctor[] = [
  {
    id: "d1",
    name: "Dr. Ananya Rao",
    qualification: "MPT (Orthopaedics), BPT",
    experience: "12+ years",
    specialization: "Orthopaedic & Sports Rehab",
    image: IMG("photo-1559839734-2b71ea197ec2"),
    active: true,
  },
  {
    id: "d2",
    name: "Dr. Vikram Reddy",
    qualification: "MPT (Neurology), BPT",
    experience: "9+ years",
    specialization: "Neurological Rehabilitation",
    image: IMG("photo-1612349317150-e413f6a5b16d"),
    active: true,
  },
  {
    id: "d3",
    name: "Dr. Priya Nair",
    qualification: "MPT (Paediatrics), BPT",
    experience: "7+ years",
    specialization: "Paediatric & Women's Health",
    image: IMG("photo-1594824476967-48c8b964273f"),
    active: true,
  },
  {
    id: "d4",
    name: "Dr. Arjun Mehta",
    qualification: "MPT (Cardio-Pulmonary)",
    experience: "10+ years",
    specialization: "Cardiac & Pulmonary Rehab",
    image: IMG("photo-1622253692010-333f2da6031d"),
    active: true,
  },
];

export const services: Service[] = [
  {
    id: "s1",
    slug: "sports-injury-rehab",
    name: "Sports Injury Rehabilitation",
    type: "Specialized",
    shortDescription: "Return-to-play programs for athletes with tailored recovery plans.",
    description:
      "A structured, evidence-based program that combines manual therapy, therapeutic exercise and sport-specific conditioning to restore strength, mobility and confidence after injury.",
    benefits: [
      "Faster, safer return to sport",
      "Reduced re-injury risk",
      "Personalised load & mobility program",
      "Video gait & movement analysis",
    ],
    duration: "45–60 min",
    price: 1200,
    doctorId: "d1",
    image: IMG("photo-1571019613454-1cb2f99b2d8b"),
    active: true,
    icon: "Activity",
  },
  {
    id: "s2",
    slug: "neuro-rehab",
    name: "Neurological Rehabilitation",
    type: "Specialized",
    shortDescription: "Recovery programs for stroke, Parkinson's and spinal cord injuries.",
    description:
      "Task-specific neuro-rehab that retrains movement patterns after neurological injury using PNF, Bobath techniques, gait training and functional electrical stimulation.",
    benefits: [
      "Improved balance & coordination",
      "Greater independence in daily tasks",
      "Reduced spasticity",
      "Gait retraining",
    ],
    duration: "60 min",
    price: 1500,
    doctorId: "d2",
    image: IMG("photo-1584515933487-779824d29309"),
    active: true,
    icon: "Brain",
  },
  {
    id: "s3",
    slug: "pediatric-therapy",
    name: "Paediatric Physiotherapy",
    type: "Specialized",
    shortDescription: "Gentle developmental therapy for infants and children.",
    description:
      "Compassionate care for developmental delays, cerebral palsy, torticollis and post-surgical recovery in children, delivered in a friendly play-based environment.",
    benefits: [
      "Play-based sessions",
      "Parent coaching & home program",
      "Early developmental milestones",
      "Sensory integration support",
    ],
    duration: "45 min",
    price: 1000,
    doctorId: "d3",
    image: IMG("photo-1607962837359-5e7e89f86776"),
    active: true,
    icon: "Baby",
  },
  {
    id: "s4",
    slug: "cardiac-pulmonary-rehab",
    name: "Cardiac & Pulmonary Rehab",
    type: "Specialized",
    shortDescription: "Structured recovery after heart or lung conditions.",
    description:
      "Guided exercise, breathing retraining and lifestyle coaching for patients recovering from cardiac events, COPD or long COVID.",
    benefits: [
      "Improved stamina",
      "Better oxygen efficiency",
      "Lower risk of readmission",
      "Home exercise blueprint",
    ],
    duration: "45 min",
    price: 1300,
    doctorId: "d4",
    image: IMG("photo-1550831107-1553da8c8464"),
    active: true,
    icon: "HeartPulse",
  },
  {
    id: "s5",
    slug: "back-neck-pain",
    name: "Back & Neck Pain Therapy",
    type: "General",
    shortDescription: "Relief from chronic spine and posture-related pain.",
    description:
      "Manual therapy, dry needling, postural correction and core stability training to address the root cause of back and neck pain.",
    benefits: ["Long-term pain relief", "Better posture", "Ergonomic guidance"],
    duration: "40 min",
    price: 700,
    doctorId: "d1",
    image: IMG("photo-1573497491208-6b1acb260507"),
    active: true,
    icon: "Spline",
  },
  {
    id: "s6",
    slug: "knee-joint-pain",
    name: "Knee & Joint Pain Therapy",
    type: "General",
    shortDescription: "Non-surgical management of arthritis and joint stiffness.",
    description:
      "Combination of mobilisation, taping, strengthening and modality-based pain relief to keep you moving comfortably.",
    benefits: ["Improved joint mobility", "Reduced swelling", "Delay surgery"],
    duration: "40 min",
    price: 700,
    doctorId: "d1",
    image: IMG("photo-1579684385127-1ef15d508118"),
    active: true,
    icon: "Bone",
  },
  {
    id: "s7",
    slug: "postural-correction",
    name: "Posture & Ergonomic Correction",
    type: "General",
    shortDescription: "Correction plans for desk workers and students.",
    description:
      "Postural analysis and a corrective exercise plan to counter the effects of long screen hours.",
    benefits: ["Less fatigue", "Fewer headaches", "Ergonomic setup guide"],
    duration: "30 min",
    price: 500,
    doctorId: "d3",
    image: IMG("photo-1600880292203-757bb62b4baf"),
    active: true,
    icon: "PersonStanding",
  },
  {
    id: "s8",
    slug: "geriatric-care",
    name: "Geriatric Physiotherapy",
    type: "General",
    shortDescription: "Mobility and fall-prevention for elderly patients.",
    description:
      "Gentle, patient-centred therapy focused on maintaining independence, balance and daily function.",
    benefits: ["Fall prevention", "Improved balance", "Home visit option"],
    duration: "45 min",
    price: 800,
    doctorId: "d2",
    image: IMG("photo-1576091160399-112ba8d25d1d"),
    active: true,
    icon: "Accessibility",
  },
];

export const testimonials: Testimonial[] = [
  {
    id: "t1",
    patient: "Rajesh K., 42",
    condition: "Post-ACL Reconstruction",
    feedback:
      "Six months ago I could barely walk without a limp. The team built a step-by-step program and I'm back on the badminton court every weekend.",
    before: IMG("photo-1571019613454-1cb2f99b2d8b", 600, 400),
    after: IMG("photo-1594737625785-a6cbdabd333c", 600, 400),
  },
  {
    id: "t2",
    patient: "Sunitha R., 58",
    condition: "Post-Stroke Recovery",
    feedback:
      "Dr. Vikram's neuro-rehab sessions gave me back my confidence. I can now cook, dress myself and take short walks in the garden.",
    before: IMG("photo-1559757148-5c350d0d3c56", 600, 400),
    after: IMG("photo-1544027993-37dbfe43562a", 600, 400),
  },
  {
    id: "t3",
    patient: "Arun M., 34",
    condition: "Chronic Back Pain",
    feedback:
      "After three years of on-and-off back pain, twelve sessions here made a lasting difference. The ergonomic advice is gold.",
    before: IMG("photo-1573497491208-6b1acb260507", 600, 400),
    after: IMG("photo-1571902943202-507ec2618e8f", 600, 400),
  },
];

export const specialties = [
  { icon: "ShieldCheck", title: "Evidence-Based Care", body: "Every plan grounded in the latest clinical research." },
  { icon: "Users", title: "Experienced Team", body: "MPT-qualified therapists with 7+ years experience." },
  { icon: "Sparkles", title: "Modern Equipment", body: "Fully-equipped rehab studio with the latest modalities." },
  { icon: "Clock", title: "Flexible Timings", body: "Morning, evening and weekend appointments available." },
  { icon: "HandHeart", title: "One-on-One Sessions", body: "Never rushed — every session is dedicated to you." },
  { icon: "Home", title: "Home Visits", body: "In-clinic or at-home therapy, on your terms." },
];

export const clinic = {
  name: "IndoCanadian Physiotherapy",
  tagline: "Move better. Live fuller.",
  intro:
    "Kurnool's trusted physiotherapy destination — blending Canadian clinical standards with warm, personalised Indian care.",
  address: "Plot 12, Budhawarpet Main Road, Kurnool, Andhra Pradesh 518002",
  phone: "+91 90000 12345",
  email: "hello@indocanadianphysio.in",
  hours: [
    { day: "Mon – Fri", time: "8:00 AM – 8:00 PM" },
    { day: "Saturday", time: "9:00 AM – 6:00 PM" },
    { day: "Sunday", time: "By appointment" },
  ],
  mapEmbed:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15258.4!2d78.05!3d15.82!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sKurnool!5e0!3m2!1sen!2sin!4v1700000000000",
  social: { instagram: "#", facebook: "#", youtube: "#" },
};

export const customersSeed: Customer[] = [
  { id: "c1", name: "Meera Iyer", email: "meera@example.com", phone: "+91 98765 11111", age: 34, gender: "Female", active: true, joined: "2025-11-02" },
  { id: "c2", name: "Karan Deshpande", email: "karan@example.com", phone: "+91 98765 22222", age: 41, gender: "Male", active: true, joined: "2025-10-14" },
  { id: "c3", name: "Fatima Sheikh", email: "fatima@example.com", phone: "+91 98765 33333", age: 29, gender: "Female", active: true, joined: "2026-01-20" },
  { id: "c4", name: "Rohit Kumar", email: "rohit@example.com", phone: "+91 98765 44444", age: 52, gender: "Male", active: true, joined: "2026-03-08" },
  { id: "c5", name: "Anjali Verma", email: "anjali@example.com", phone: "+91 98765 55555", age: 38, gender: "Female", active: false, joined: "2025-08-19" },
];

export const bookingsSeed: Booking[] = [
  { id: "b1", serviceId: "s1", doctorId: "d1", customerId: "c1", date: "2026-07-12", time: "10:00", status: "Approved" },
  { id: "b2", serviceId: "s5", doctorId: "d1", customerId: "c2", date: "2026-07-10", time: "16:30", status: "Pending" },
  { id: "b3", serviceId: "s2", doctorId: "d2", customerId: "c3", date: "2026-07-09", time: "11:00", status: "Completed" },
  { id: "b4", serviceId: "s3", doctorId: "d3", customerId: "c4", date: "2026-07-11", time: "09:30", status: "Approved" },
  { id: "b5", serviceId: "s6", doctorId: "d1", customerId: "c5", date: "2026-07-08", time: "14:00", status: "Cancelled" },
  { id: "b6", serviceId: "s4", doctorId: "d4", customerId: "c1", date: "2026-07-15", time: "17:00", status: "Pending" },
  { id: "b7", serviceId: "s7", doctorId: "d3", customerId: "c2", date: "2026-06-28", time: "10:30", status: "Completed" },
  { id: "b8", serviceId: "s8", doctorId: "d2", customerId: "c4", date: "2026-07-14", time: "15:00", status: "Approved" },
];

export const availability = {
  workingDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  startTime: "08:00",
  endTime: "20:00",
  lunch: { start: "13:00", end: "14:00" },
  slotDuration: 30,
};

export function generateSlots(): string[] {
  const slots: string[] = [];
  const [sh] = availability.startTime.split(":").map(Number);
  const [eh] = availability.endTime.split(":").map(Number);
  const [lh1] = availability.lunch.start.split(":").map(Number);
  const [lh2] = availability.lunch.end.split(":").map(Number);
  for (let h = sh; h < eh; h++) {
    if (h >= lh1 && h < lh2) continue;
    slots.push(`${String(h).padStart(2, "0")}:00`);
    slots.push(`${String(h).padStart(2, "0")}:30`);
  }
  return slots;
}

export const equipments: Equipment[] = [
  {
    id: "e1",
    name: "TENS Therapy Unit",
    category: "Pain Relief",
    description: "Portable electrical nerve stimulation device for drug-free pain relief at home.",
    benefits: [
      "Drug-free relief for chronic and acute pain",
      "Adjustable intensity with multiple therapy modes",
      "Compact, rechargeable and travel friendly",
      "Therapist-guided home usage protocol included",
    ],
    image: IMG("photo-1583912267550-d6c2ac3196c0", 800, 600),
  },
  {
    id: "e2",
    name: "Resistance Band Set",
    category: "Strength",
    description: "Colour-coded latex bands covering light to heavy resistance for guided home exercise.",
    benefits: [
      "Progressive strengthening at every stage of rehab",
      "Joint-friendly, low-impact loading",
      "Five resistance levels in one set",
      "Comes with a printed exercise card",
    ],
    image: IMG("photo-1598289431512-b97b0917affc", 800, 600),
  },
  {
    id: "e3",
    name: "Orthopaedic Knee Brace",
    category: "Support",
    description: "Hinged knee support offering stability after ligament injury or knee surgery.",
    benefits: [
      "Controlled range of motion during recovery",
      "Breathable, skin-friendly fabric",
      "Reduces swelling and instability",
      "Available in all sizes",
    ],
    image: IMG("photo-1576091160550-2173dba999ef", 800, 600),
  },
  {
    id: "e4",
    name: "Cervical Traction Kit",
    category: "Neck Care",
    description: "Home traction set for neck pain, cervical spondylosis and nerve compression relief.",
    benefits: [
      "Relieves pressure on cervical nerves",
      "Eases stiffness and radiating arm pain",
      "Simple over-the-door setup",
      "Weight adjustable per therapist advice",
    ],
    image: IMG("photo-1584464491033-06628f3a6b7b", 800, 600),
  },
  {
    id: "e5",
    name: "Balance & Wobble Board",
    category: "Balance",
    description: "Proprioception trainer used for ankle rehab, fall prevention and sports conditioning.",
    benefits: [
      "Improves balance and ankle stability",
      "Reduces risk of re-injury and falls",
      "Non-slip textured surface",
      "Suitable for elderly and athletes",
    ],
    image: IMG("photo-1571019614242-c5c5dee9f50b", 800, 600),
  },
  {
    id: "e6",
    name: "Hot & Cold Therapy Pack",
    category: "Recovery",
    description: "Reusable gel pack for contrast therapy to manage swelling and muscle soreness.",
    benefits: [
      "Reduces inflammation and muscle spasm",
      "Microwave and freezer safe",
      "Soft sleeve prevents skin irritation",
      "Ideal for post-session recovery",
    ],
    image: IMG("photo-1615461066841-6116e61058f4", 800, 600),
  },
];

export const whatsappNumber = "919000012345";
