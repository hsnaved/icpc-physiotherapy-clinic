/** Preview-only fixture data. Replace this module with verified API responses after OpenAPI is available. */
export type DemoPatient = {
  icpcId: string;
  name: string;
  phone: string;
  email: string;
  age: number;
  gender: "Male" | "Female";
};

export type DemoAvailability = {
  date: string;
  availableSlots: string[];
};

export const demoPatients: DemoPatient[] = [
  {
    icpcId: "DEMO-1048",
    name: "Asha Reddy",
    phone: "+91 90000 10001",
    email: "asha.demo@example.test",
    age: 34,
    gender: "Female",
  },
  {
    icpcId: "DEMO-1051",
    name: "Vikram Rao",
    phone: "+91 90000 10002",
    email: "vikram.demo@example.test",
    age: 48,
    gender: "Male",
  },
  {
    icpcId: "DEMO-1063",
    name: "Nisha Kumar",
    phone: "+91 90000 10003",
    email: "nisha.demo@example.test",
    age: 27,
    gender: "Female",
  },
];

export const demoPainConditions = [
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

const demoSlotPatterns = [
  ["09:00", "10:30", "11:30", "14:00", "16:00"],
  ["09:30", "11:00", "14:30", "16:30"],
  ["09:00", "10:00", "15:00", "17:00"],
  ["10:30", "11:30", "14:00", "15:30", "17:00"],
];

function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function createDemoAvailability(): DemoAvailability[] {
  const availableDates: DemoAvailability[] = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  for (let offset = 1; offset <= 28; offset += 1) {
    const date = new Date(cursor);
    date.setDate(cursor.getDate() + offset);
    if (date.getDay() === 0) continue;

    const patternIndex = (offset - 1) % demoSlotPatterns.length;
    const availableSlots = demoSlotPatterns[patternIndex];
    if (availableSlots) {
      availableDates.push({ date: toDateKey(date), availableSlots });
    }
  }

  return availableDates;
}

export const demoAvailability = createDemoAvailability();