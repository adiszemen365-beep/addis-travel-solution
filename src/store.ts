import { toast } from "sonner";
import { DEMO_APPLICATION_ID, STORY_PHOTOS } from "./constants";
import type { Application, ApplicationStatus, Job, Story } from "./types";

const APPS_KEY = "aets_applications_v1";
const JOBS_KEY = "aets_jobs_v1";
const STORIES_KEY = "aets_stories_v1";

const ID_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateApplicationId(): string {
  let out = "";
  for (let i = 0; i < 6; i += 1) {
    out += ID_CHARS[Math.floor(Math.random() * ID_CHARS.length)];
  }
  return `AETS-${out}`;
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    toast.error(
      "ማስቀመጥ አልተቻለም። የማከማቻ ቦታ ሙሉ ሊሆን ይችላል — እባክዎ የፋይል መጠን ይቀንሱ።",
    );
    return false;
  }
}

const seedJobs: Job[] = [
  {
    id: "job-saudi-domestic",
    title: { am: "የቤት ውስጥ ሠራተኛ", en: "Domestic worker" },
    country: { am: "ሳዑዲ አረቢያ", en: "Saudi Arabia" },
    sector: "domestic",
    salary: "1,400 SAR / ወር",
    slots: 25,
  },
  {
    id: "job-uae-hospitality",
    title: { am: "የሆቴል አስተናጋጅ", en: "Hotel hospitality staff" },
    country: { am: "ዱባይ፣ ኤምሬትስ", en: "Dubai, UAE" },
    sector: "hospitality",
    salary: "2,000 AED / ወር",
    slots: 18,
  },
  {
    id: "job-qatar-construction",
    title: { am: "የግንባታ ሠራተኛ", en: "Construction worker" },
    country: { am: "ዶሃ፣ ቀጠር", en: "Doha, Qatar" },
    sector: "construction",
    salary: "1,900 QAR / ወር",
    slots: 40,
  },
  {
    id: "job-kuwait-driver",
    title: { am: "የግል አሽከርካሪ", en: "Private driver" },
    country: { am: "ኩዌት ሲቲ", en: "Kuwait City" },
    sector: "driving",
    salary: "160 KWD / ወር",
    slots: 12,
  },
];

const seedStories: Story[] = [
  {
    id: "story-1",
    name: "ሰላማዊት ተስፋዬ",
    country: "ሳዑዲ አረቢያ",
    job: "የቤት ውስጥ ሠራተኛ",
    quote: {
      am: "ውሉ ከመወጣቴ በፊት በአማርኛ ተብራርቶልኝ ነበር። ወደ ሪያድ ስደርስ አሠሪዬ በራሱ መኪና አስቀበለኝ።",
      en: "My contract was explained to me in Amharic before I signed. When I landed in Riyadh my employer picked me up himself.",
    },
    photoUrl: STORY_PHOTOS[0],
  },
  {
    id: "story-2",
    name: "ዳዊት መኮንን",
    country: "ዱባይ፣ ኤምሬትስ",
    job: "የሆቴል አስተናጋጅ",
    quote: {
      am: "የእንግሊዝኛ ሥልጠናውን በኤጀንሲው ጨረስኩ። ዛሬ በአምስት ኮከብ ሆቴል እሠራለሁ።",
      en: "I finished my English training at the agency. Today I work in a five-star hotel.",
    },
    photoUrl: STORY_PHOTOS[1],
  },
  {
    id: "story-3",
    name: "ብርቱካን አለሙ",
    country: "ዶሃ፣ ቀጠር",
    job: "የግንባታ ሠራተኛ",
    quote: {
      am: "ሁኔታዬን በስልኬ ቁጥሩን አስገብቼ በየሳምንቱ አየሁ። ምንም ሳልጠይቅ መቼ እንደምጓዝ አወቅኩ።",
      en: "I checked my status weekly with my reference number. I knew my departure date without asking anyone.",
    },
    photoUrl: STORY_PHOTOS[2],
  },
];

const seedDemoApplication: Application = {
  id: DEMO_APPLICATION_ID,
  fullName: "ሰላማዊት ተስፋዬ",
  phone: "+251 912 445 118",
  passportNo: "EP4820193",
  address: "አዲስ አበባ፣ ኮልፌ ቀራኒዮ",
  country: "ሳዑዲ አረቢያ",
  jobSector: "የቤት ውስጥ ሠራተኛ",
  education: "10ኛ ክፍል",
  experienceYears: 3,
  englishLevel: "basic",
  photo: "",
  documents: [],
  signature: "",
  passkeyId: null,
  status: "under_review",
  createdAt: "2025-11-04T08:20:00.000Z",
  statusHistory: [
    { status: "registered", at: "2025-11-04T08:20:00.000Z" },
    { status: "under_review", at: "2025-11-06T10:05:00.000Z" },
  ],
};

export function getApplications(): Application[] {
  const stored = read<Application[]>(APPS_KEY, []);
  if (stored.length > 0) return stored;
  write(APPS_KEY, [seedDemoApplication]);
  return [seedDemoApplication];
}

export function saveApplication(application: Application): boolean {
  const all = getApplications();
  const index = all.findIndex((item) => item.id === application.id);
  if (index >= 0) all[index] = application;
  else all.unshift(application);
  return write(APPS_KEY, all);
}

export function findApplication(query: string): Application | undefined {
  const needle = query.trim().toUpperCase();
  if (!needle) return undefined;
  return getApplications().find((item) => item.id.toUpperCase() === needle);
}

export function updateStatus(id: string, status: ApplicationStatus): boolean {
  const all = getApplications();
  const target = all.find((item) => item.id === id);
  if (!target) return false;
  target.status = status;
  target.statusHistory = [
    ...target.statusHistory,
    { status, at: new Date().toISOString() },
  ];
  return write(APPS_KEY, all);
}

export function getJobs(): Job[] {
  const stored = read<Job[]>(JOBS_KEY, []);
  if (stored.length > 0) return stored;
  write(JOBS_KEY, seedJobs);
  return seedJobs;
}

export function addJob(job: Job): boolean {
  return write(JOBS_KEY, [job, ...getJobs()]);
}

export function deleteJob(id: string): boolean {
  return write(JOBS_KEY, getJobs().filter((job) => job.id !== id));
}

export function getStories(): Story[] {
  const stored = read<Story[]>(STORIES_KEY, []);
  if (stored.length > 0) return stored;
  write(STORIES_KEY, seedStories);
  return seedStories;
}

export function addStory(story: Story): boolean {
  return write(STORIES_KEY, [story, ...getStories()]);
}

export function deleteStory(id: string): boolean {
  return write(STORIES_KEY, getStories().filter((story) => story.id !== id));
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("የፋይል ንባብ አልተሳካም"));
    reader.readAsDataURL(file);
  });
}