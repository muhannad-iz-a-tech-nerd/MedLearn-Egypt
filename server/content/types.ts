export type EvidenceLevel = "established" | "model";
export type QuestionType = "mcq" | "multi" | "boolean";

export interface LessonSection {
  heading: string;
  body: string[];
  bullets?: string[];
  evidence: EvidenceLevel;
  refs: string[];
  note?: string;
}

export interface KeyTerm {
  ar: string;
  en: string;
  definition: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  prompt: string;
  options: string[];
  /** Zero-based indexes of every correct option. Never sent before an answer is submitted. */
  correct: number[];
  explanation: string;
  refs: string[];
  misconception: { id: string; labelAr: string };
}

export interface Lesson {
  slug: string;
  subjectId: string;
  stage: number;
  order: number;
  titleAr: string;
  titleEn: string;
  summary: string;
  duration: number;
  objectives: string[];
  sections: LessonSection[];
  keyTerms: KeyTerm[];
  connections: string;
  tutorConceptId?: string;
  quiz: Question[];
}

export interface Subject {
  id: string;
  titleAr: string;
  titleEn: string;
  tagline: string;
  description: string;
  outcomes: string[];
  icon: string;
  color: string;
  soft: string;
}

export interface Stage {
  id: number;
  titleAr: string;
  titleEn: string;
  description: string;
}

export interface Reference {
  id: string;
  title: string;
  authors: string;
  edition: string;
  year: string;
  publisher: string;
  url?: string;
  note: string;
  subjects: string[];
}

export interface IntegrativeQuestion extends Question {
  subjectId: string;
}
