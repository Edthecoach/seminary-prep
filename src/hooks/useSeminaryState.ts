import { useCallback, useEffect, useState } from 'react';
import { CURRICULUM } from '../data/curriculum';
import { INITIAL_FLASHCARDS, INITIAL_VAULT_LINKS } from '../data/flashcards';
import {
  Flashcard,
  FlashcardCategory,
  FlashcardStatus,
  SeminaryStudioState,
  SermonDraft,
  StudyRhythmState,
  TutorMessage,
  VaultLink,
  VaultLinkType,
  WeekProgress,
} from '../types/seminary';

const STORAGE_KEY = 'seminary_studio_state_v1';
const STATE_VERSION = 1;

function createEmptyWeekProgress(): Record<number, WeekProgress> {
  const progress: Record<number, WeekProgress> = {};
  for (const week of CURRICULUM) {
    const readingsChecked: Record<string, boolean> = {};
    for (const reading of week.readings) {
      readingsChecked[reading.id] = false;
    }
    progress[week.week] = {
      completed: false,
      hoursLogged: 0,
      readingsChecked,
      rhythm: {
        reading: false,
        language: false,
        comparative: false,
        synthesis: false,
      },
      outputCompleted: false,
      checkpointPassed: false,
    };
  }
  return progress;
}

function createInitialNotes(): Record<string, string> {
  const notes: Record<string, string> = {
    general:
      '# General Theological Research Notes\n\nUse this space for cross-cutting questions, book citations, sermon seeds, and reflections spanning the 12-week curriculum.',
  };
  for (const week of CURRICULUM) {
    notes[`week-${week.week}`] =
      `# Week ${week.week}: ${week.title}\n\n## Key Observations\n- \n\n## Weekly Synthesis Output (${week.output})\n- `;
  }
  return notes;
}

function createInitialSermons(): SermonDraft[] {
  return [
    {
      id: 'sermon-week10-starter',
      title: 'The Mind of Christ: Humility That Heals',
      passageRef: 'Philippians 2:5–11',
      bigIdea:
        'Because Jesus voluntarily emptied Himself into humble obedience unto the cross and was exalted as Lord, the church is freed to pursue unity through self-giving love.',
      outline: `## Introduction\n- Hook / Human Tension: Why status-seeking divides communities while sacrificial humility restores them.\n- Context: Paul writes from Roman custody to a faithful yet pressured Philippian church.\n\n## Big Idea\nChrist's voluntary descent to the cross and exaltation as Lord reshape how believers love and serve one another.\n\n## I. The Mindset of Voluntary Descent (Phil 2:5–7)\n- Exegesis: "Form of God" (morphe) — kenosis by taking on servanthood, not losing deity.\n- Illustration & Application:\n\n## II. The Obedience of the Cross (Phil 2:8)\n- Exegesis: From cosmic sovereignty to Roman crucifixion.\n- Gospel Connection:\n\n## III. The Vindication & Lordship of Jesus (Phil 2:9–11)\n- Exegesis: Isaiah 45:23 echoed — every knee bows to Jesus as Kyrios.\n- Conclusion & Response:`,
      roughNotes: '',
      organizedPreview: '',
      customBibleText: '',
      updatedAt: new Date().toISOString(),
    },
  ];
}

export function createDefaultState(): SeminaryStudioState {
  return {
    version: STATE_VERSION,
    theme: 'light',
    currentWeek: 1,
    weekProgress: createEmptyWeekProgress(),
    flashcards: INITIAL_FLASHCARDS,
    notes: createInitialNotes(),
    links: INITIAL_VAULT_LINKS,
    tutorHistory: [],
    sermons: createInitialSermons(),
  };
}

function hydrateState(raw: unknown): SeminaryStudioState {
  const defaults = createDefaultState();
  if (!raw || typeof raw !== 'object') return defaults;

  const parsed = raw as Partial<SeminaryStudioState>;
  const mergedWeekProgress: Record<number, WeekProgress> = { ...defaults.weekProgress };

  if (parsed.weekProgress && typeof parsed.weekProgress === 'object') {
    for (const week of CURRICULUM) {
      const saved = parsed.weekProgress[week.week];
      if (saved && typeof saved === 'object') {
        mergedWeekProgress[week.week] = {
          completed: Boolean(saved.completed),
          hoursLogged:
            typeof saved.hoursLogged === 'number' && !Number.isNaN(saved.hoursLogged)
              ? Math.max(0, Math.round(saved.hoursLogged * 10) / 10)
              : 0,
          readingsChecked: {
            ...defaults.weekProgress[week.week].readingsChecked,
            ...(saved.readingsChecked && typeof saved.readingsChecked === 'object'
              ? saved.readingsChecked
              : {}),
          },
          rhythm: {
            reading: Boolean(saved.rhythm?.reading),
            language: Boolean(saved.rhythm?.language),
            comparative: Boolean(saved.rhythm?.comparative),
            synthesis: Boolean(saved.rhythm?.synthesis),
          },
          outputCompleted: Boolean(saved.outputCompleted),
          checkpointPassed: Boolean(saved.checkpointPassed),
        };
      }
    }
  }

  const mergedNotes: Record<string, string> = {
    ...defaults.notes,
    ...(parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {}),
  };

  const validCurrentWeek =
    typeof parsed.currentWeek === 'number' &&
    parsed.currentWeek >= 1 &&
    parsed.currentWeek <= 12
      ? parsed.currentWeek
      : defaults.currentWeek;

  return {
    version: STATE_VERSION,
    theme: parsed.theme === 'dark' ? 'dark' : 'light',
    currentWeek: validCurrentWeek,
    weekProgress: mergedWeekProgress,
    flashcards:
      Array.isArray(parsed.flashcards) && parsed.flashcards.length > 0
        ? parsed.flashcards
        : defaults.flashcards,
    notes: mergedNotes,
    links: Array.isArray(parsed.links) ? parsed.links : defaults.links,
    tutorHistory: Array.isArray(parsed.tutorHistory) ? parsed.tutorHistory : [],
    sermons:
      Array.isArray(parsed.sermons) && parsed.sermons.length > 0
        ? parsed.sermons
        : defaults.sermons,
  };
}

export function useSeminaryState() {
  const [state, setState] = useState<SeminaryStudioState>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      return hydrateState(JSON.parse(raw));
    } catch {
      return createDefaultState();
    }
  });

  // Persist to localStorage on every state update
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  // Synchronize Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light',
    }));
  }, []);

  const setCurrentWeek = useCallback((week: number) => {
    setState((prev) => ({
      ...prev,
      currentWeek: Math.min(12, Math.max(1, week)),
    }));
  }, []);

  const toggleReading = useCallback((week: number, readingId: string) => {
    setState((prev) => {
      const wp = prev.weekProgress[week];
      if (!wp) return prev;
      return {
        ...prev,
        weekProgress: {
          ...prev.weekProgress,
          [week]: {
            ...wp,
            readingsChecked: {
              ...wp.readingsChecked,
              [readingId]: !wp.readingsChecked[readingId],
            },
          },
        },
      };
    });
  }, []);

  const toggleRhythmBlock = useCallback(
    (week: number, blockKey: keyof StudyRhythmState, blockHours: number) => {
      setState((prev) => {
        const wp = prev.weekProgress[week];
        if (!wp) return prev;
        const nextChecked = !wp.rhythm[blockKey];
        const nextHours = Math.max(
          0,
          Math.round((wp.hoursLogged + (nextChecked ? blockHours : -blockHours)) * 10) / 10
        );
        return {
          ...prev,
          weekProgress: {
            ...prev.weekProgress,
            [week]: {
              ...wp,
              hoursLogged: nextHours,
              rhythm: {
                ...wp.rhythm,
                [blockKey]: nextChecked,
              },
            },
          },
        };
      });
    },
    []
  );

  const adjustHours = useCallback((week: number, delta: number) => {
    setState((prev) => {
      const wp = prev.weekProgress[week];
      if (!wp) return prev;
      const nextHours = Math.max(0, Math.round((wp.hoursLogged + delta) * 10) / 10);
      return {
        ...prev,
        weekProgress: {
          ...prev.weekProgress,
          [week]: {
            ...wp,
            hoursLogged: nextHours,
          },
        },
      };
    });
  }, []);

  const toggleWeekComplete = useCallback((week: number) => {
    setState((prev) => {
      const wp = prev.weekProgress[week];
      if (!wp) return prev;
      const nextCompleted = !wp.completed;
      return {
        ...prev,
        weekProgress: {
          ...prev.weekProgress,
          [week]: {
            ...wp,
            completed: nextCompleted,
          },
        },
      };
    });
  }, []);

  const toggleOutputComplete = useCallback((week: number) => {
    setState((prev) => {
      const wp = prev.weekProgress[week];
      if (!wp) return prev;
      return {
        ...prev,
        weekProgress: {
          ...prev.weekProgress,
          [week]: {
            ...wp,
            outputCompleted: !wp.outputCompleted,
          },
        },
      };
    });
  }, []);

  const toggleCheckpoint = useCallback((week: number) => {
    setState((prev) => {
      const wp = prev.weekProgress[week];
      if (!wp) return prev;
      return {
        ...prev,
        weekProgress: {
          ...prev.weekProgress,
          [week]: {
            ...wp,
            checkpointPassed: !wp.checkpointPassed,
          },
        },
      };
    });
  }, []);

  const setFlashcardStatus = useCallback((id: string, status: FlashcardStatus) => {
    setState((prev) => ({
      ...prev,
      flashcards: prev.flashcards.map((card) =>
        card.id === id ? { ...card, status } : card
      ),
    }));
  }, []);

  const addFlashcard = useCallback(
    (payload: {
      category: FlashcardCategory;
      front: string;
      subtitle?: string;
      back: string;
      reference: string;
    }) => {
      const newCard: Flashcard = {
        id: `fc-custom-${Date.now()}`,
        category: payload.category,
        front: payload.front.trim(),
        subtitle: payload.subtitle?.trim() || undefined,
        back: payload.back.trim(),
        reference: payload.reference.trim() || 'Personal Study Note',
        status: 'new',
        isCustom: true,
      };
      setState((prev) => ({
        ...prev,
        flashcards: [newCard, ...prev.flashcards],
      }));
    },
    []
  );

  const deleteFlashcard = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      flashcards: prev.flashcards.filter((card) => card.id !== id),
    }));
  }, []);

  const updateNote = useCallback((noteKey: string, content: string) => {
    setState((prev) => ({
      ...prev,
      notes: {
        ...prev.notes,
        [noteKey]: content,
      },
    }));
  }, []);

  const addVaultLink = useCallback(
    (payload: {
      title: string;
      url: string;
      type: VaultLinkType;
      weekRef: number | 'general';
      notes: string;
    }) => {
      let normalizedUrl = payload.url.trim();
      if (normalizedUrl && !/^https?:\/\//i.test(normalizedUrl)) {
        normalizedUrl = `https://${normalizedUrl}`;
      }
      const newLink: VaultLink = {
        id: `link-${Date.now()}`,
        title: payload.title.trim(),
        url: normalizedUrl,
        type: payload.type,
        weekRef: payload.weekRef,
        notes: payload.notes.trim(),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        links: [newLink, ...prev.links],
      }));
    },
    []
  );

  const updateVaultLink = useCallback(
    (id: string, updates: Partial<Pick<VaultLink, 'title' | 'url' | 'notes' | 'type' | 'weekRef'>>) => {
      setState((prev) => ({
        ...prev,
        links: prev.links.map((link) => {
          if (link.id !== id) return link;
          let url = updates.url !== undefined ? updates.url.trim() : link.url;
          if (url && !/^https?:\/\//i.test(url)) {
            url = `https://${url}`;
          }
          return {
            ...link,
            ...updates,
            url,
          };
        }),
      }));
    },
    []
  );

  const deleteVaultLink = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      links: prev.links.filter((link) => link.id !== id),
    }));
  }, []);

  const appendTutorMessages = useCallback((messages: TutorMessage[]) => {
    setState((prev) => ({
      ...prev,
      tutorHistory: [...prev.tutorHistory, ...messages].slice(-40),
    }));
  }, []);

  const createSermon = useCallback((passageRef = 'Philippians 2:5–11') => {
    const newSermon: SermonDraft = {
      id: `sermon-${Date.now()}`,
      title: 'Untitled Sermon Outline',
      passageRef,
      bigIdea: '',
      outline: `## Introduction\n- \n\n## I. First Movement\n- \n\n## II. Second Movement\n- \n\n## III. Third Movement & Gospel Application\n- \n\n## Conclusion\n- `,
      roughNotes: '',
      organizedPreview: '',
      customBibleText: '',
      updatedAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      sermons: [newSermon, ...prev.sermons],
    }));
    return newSermon.id;
  }, []);

  const updateSermon = useCallback(
    (id: string, updates: Partial<Omit<SermonDraft, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        sermons: prev.sermons.map((item) =>
          item.id === id
            ? {
                ...item,
                ...updates,
                updatedAt: new Date().toISOString(),
              }
            : item
        ),
      }));
    },
    []
  );

  const deleteSermon = useCallback((id: string) => {
    setState((prev) => {
      const remaining = prev.sermons.filter((item) => item.id !== id);
      return {
        ...prev,
        sermons: remaining.length > 0 ? remaining : createInitialSermons(),
      };
    });
  }, []);

  const clearTutorHistory = useCallback(() => {
    setState((prev) => ({
      ...prev,
      tutorHistory: [],
    }));
  }, []);

  const importStateJson = useCallback((rawJson: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(rawJson);
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'File must contain a valid Seminary Studio JSON object.' };
      }
      if (!('weekProgress' in parsed) && !('notes' in parsed) && !('flashcards' in parsed)) {
        return {
          ok: false,
          error: 'Unrecognized backup format. Expected Seminary Studio fields (weekProgress, notes, flashcards).',
        };
      }
      setState(hydrateState(parsed));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse JSON file. Please verify the file is valid JSON.' };
    }
  }, []);

  const resetAllData = useCallback(() => {
    const fresh = createDefaultState();
    setState((prev) => ({
      ...fresh,
      theme: prev.theme,
    }));
  }, []);

  return {
    state,
    toggleTheme,
    setCurrentWeek,
    toggleReading,
    toggleRhythmBlock,
    adjustHours,
    toggleWeekComplete,
    toggleOutputComplete,
    toggleCheckpoint,
    setFlashcardStatus,
    addFlashcard,
    deleteFlashcard,
    updateNote,
    addVaultLink,
    updateVaultLink,
    deleteVaultLink,
    appendTutorMessages,
    clearTutorHistory,
    createSermon,
    updateSermon,
    deleteSermon,
    importStateJson,
    resetAllData,
  };
}
