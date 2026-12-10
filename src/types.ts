export type Lang = "am" | "en";

export type ApplicationStatus =
  | "registered"
  | "under_review"
  | "documents_pending"
  | "approved"
  | "rejected";

export const STATUSES: ApplicationStatus[] = [
  "registered",
  "under_review",
  "documents_pending",
  "approved",
  "rejected",
];

export type EnglishLevel = "none" | "basic" | "good" | "fluent";

export const ENGLISH_LEVELS: EnglishLevel[] = ["none", "basic", "good", "fluent"];

export interface StoredFile {
  name: string;
  type: string;
  dataUrl: string;
}

export interface StatusEvent {
  status: ApplicationStatus;
  at: string;
}

export interface Application {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  passportNo: string;
  address: string;
  country: string;
  jobSector: string;
  education: string;
  experienceYears: number;
  englishLevel: EnglishLevel;
  photo: string;
  documents: StoredFile[];
  signature: string;
  passkeyId: string | null;
  status: ApplicationStatus;
  createdAt: string;
  statusHistory: StatusEvent[];
}

export interface Bilingual {
  am: string;
  en: string;
}

export interface Job {
  id: string;
  title: Bilingual;
  country: Bilingual;
  sector: string;
  salary: string;
  slots: number;
}

export interface Story {
  id: string;
  name: string;
  country: string;
  job: string;
  quote: Bilingual;
  photoUrl: string;
}