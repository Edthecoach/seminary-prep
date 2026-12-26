export type NavView =
  | 'dashboard'
  | 'syllabus'
  | 'doctrines'
  | 'flashcards'
  | 'vault'
  | 'sermon'
  | 'tutor';

export type Discipline =
  | 'Biblical Studies'
  | 'Biblical Languages'
  | 'Systematic Theology'
  | 'Church History'
  | 'Practical Theology'
  | 'Ethics & Capstone';

export type FlashcardCategory =
  | 'Biblical Languages'
  | 'Theological Terms'
  | 'Church History';

export type FlashcardStatus = 'new' | 'review' | 'mastered';

export interface ReadingItem {
  id: string;
  label: string;
  type: 'Scripture' | 'Primary Text' | 'Lexical Study' | 'Creed';
}

export interface WeekCurriculum {
  week: number;
  title: string;
  discipline: Discipline;
  targetHours: number;
  summary: string;
  topics: string[];
  readings: ReadingItem[];
  keyTerms: string[];
  output: string;
  checkpoint?: {
    number: number;
    title: string;
    prompt: string;
  };
}

export interface StudyRhythmState {
  reading: boolean;
  language: boolean;
  comparative: boolean;
  synthesis: boolean;
}

export interface WeekProgress {
  completed: boolean;
  hoursLogged: number;
  readingsChecked: Record<string, boolean>;
  rhythm: StudyRhythmState;
  outputCompleted: boolean;
  checkpointPassed: boolean;
}

export interface Flashcard {
  id: string;
  category: FlashcardCategory;
  front: string;
  subtitle?: string;
  back: string;
  reference: string;
  status: FlashcardStatus;
  isCustom?: boolean;
}

export type VaultLinkType = 'Notebook' | 'Lecture' | 'Article' | 'Reference';

export interface VaultLink {
  id: string;
  title: string;
  url: string;
  type: VaultLinkType;
  weekRef: number | 'general';
  notes: string;
  createdAt: string;
}

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  mode?: string;
  weekContext?: number | 'general';
  timestamp: string;
}

export interface SermonDraft {
  id: string;
  title: string;
  passageRef: string;
  bigIdea: string;
  outline: string;
  roughNotes: string;
  organizedPreview: string;
  customBibleText: string;
  updatedAt: string;
}

export interface SeminaryStudioState {
  version: number;
  theme: 'light' | 'dark';
  currentWeek: number;
  weekProgress: Record<number, WeekProgress>;
  flashcards: Flashcard[];
  notes: Record<string, string>;
  links: VaultLink[];
  tutorHistory: TutorMessage[];
  sermons: SermonDraft[];
}

export type TraditionKey =
  | 'catholic'
  | 'orthodox'
  | 'reformed'
  | 'wesleyan'
  | 'pentecostal';

export interface DoctrineComparisonRow {
  id: string;
  doctrine: string;
  guidingQuestion: string;
  traditions: Record<TraditionKey, string>;
}

export interface ChristologyPassage {
  id: string;
  reference: string;
  pole: 'high' | 'low';
  excerpt: string;
  emphasis: string;
  synthesisNote: string;
}
