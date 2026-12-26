import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  AlertCircle,
  BookOpen,
  Check,
  FilePlus2,
  Loader2,
  Send,
  Trash2,
} from 'lucide-react';
import { CURRICULUM } from '../data/curriculum';
import { TutorMessage } from '../types/seminary';

interface AiTutorViewProps {
  selectedWeek: number | 'general';
  onSelectWeek: (week: number | 'general') => void;
  draftText: string;
  onChangeDraftText: (text: string) => void;
  notes: Record<string, string>;
  history: TutorMessage[];
  onAppendMessages: (messages: TutorMessage[]) => void;
  onClearHistory: () => void;
  onAppendToNote: (noteKey: string, textToAppend: string) => void;
}

type TutorMode = 'quiz' | 'review' | 'explain' | 'chat';

export function AiTutorView({
  selectedWeek,
  onSelectWeek,
  draftText,
  onChangeDraftText,
  notes,
  history,
  onAppendMessages,
  onClearHistory,
  onAppendToNote,
}: AiTutorViewProps) {
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [apiConfigured, setApiConfigured] = useState<boolean | null>(null);
  const [showDraftBox, setShowDraftBox] = useState(() => draftText.trim().length > 0);
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);

  const threadEndRef = useRef<HTMLDivElement | null>(null);

  const activeWeekMeta =
    typeof selectedWeek === 'number'
      ? CURRICULUM.find((w) => w.week === selectedWeek) ?? null
      : null;

  useEffect(() => {
    let active = true;
    fetch('/api/tutor/status')
      .then((res) => res.json())
      .then((data: { configured?: boolean }) => {
        if (active) setApiConfigured(Boolean(data.configured));
      })
      .catch(() => {
        if (active) setApiConfigured(null);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (draftText.trim().length > 0) {
      setShowDraftBox(true);
    }
  }, [draftText]);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history.length, isLoading]);

  const sendTutorRequest = async (
    promptMessage: string,
    mode: TutorMode,
    includeDraft: boolean
  ) => {
    const trimmedPrompt = promptMessage.trim();
    const trimmedDraft = includeDraft ? draftText.trim() : '';

    if (!trimmedPrompt && !trimmedDraft) {
      setErrorMessage('Enter a question or paste a reflection draft to begin.');
      return;
    }

    setErrorMessage(null);
    setIsLoading(true);

    const userVisibleContent =
      includeDraft && trimmedDraft
        ? `${trimmedPrompt}\n\n> *Attached reflection draft (${trimmedDraft.split(/\s+/).length} words)*`
        : trimmedPrompt;

    const userMessage: TutorMessage = {
      id: `msg-user-${Date.now()}`,
      role: 'user',
      content: userVisibleContent,
      mode:
        mode === 'quiz'
          ? 'Quiz Me (3 Questions)'
          : mode === 'review'
          ? 'Review Reflection Draft'
          : mode === 'explain'
          ? 'Explain Term or Passage'
          : 'Study Dialogue',
      weekContext: selectedWeek,
      timestamp: new Date().toISOString(),
    };

    try {
      const response = await fetch('/api/tutor/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmedPrompt,
          mode,
          weekContextLabel: activeWeekMeta
            ? `Week ${activeWeekMeta.week}: ${activeWeekMeta.title} (${activeWeekMeta.discipline})`
            : 'General 12-Week Theology Curriculum',
          weekTopics: activeWeekMeta?.topics ?? [],
          weekReadings: activeWeekMeta?.readings.map((r) => r.label) ?? [],
          weekOutput: activeWeekMeta?.output ?? '',
          draftText: trimmedDraft,
          history: history.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = (await response.json()) as {
        reply?: string;
        error?: string;
        configured?: boolean;
      };

      if (typeof data.configured === 'boolean') {
        setApiConfigured(data.configured);
      }

      if (!response.ok || !data.reply) {
        setErrorMessage(
          data.error || 'The AI Study Tutor could not complete your request. Please try again.'
        );
        return;
      }

      const assistantMessage: TutorMessage = {
        id: `msg-ai-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        mode: userMessage.mode,
        weekContext: selectedWeek,
        timestamp: new Date().toISOString(),
      };

      onAppendMessages([userMessage, assistantMessage]);
      if (mode === 'chat') {
        setInputText('');
      }
    } catch {
      setErrorMessage(
        'Network error while connecting to the Study Tutor endpoint. Please verify the server is running and try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleOneClickMode = (mode: 'quiz' | 'review' | 'explain') => {
    if (isLoading) return;
    if (mode === 'quiz') {
      const prompt = activeWeekMeta
        ? `Quiz me with 3 graduate-level active-recall questions on Week ${activeWeekMeta.week} (${activeWeekMeta.title}), drawing directly from the readings (${activeWeekMeta.readings.map((r) => r.label).join('; ')}) and key terms.`
        : 'Quiz me with 3 cumulative active-recall questions spanning Biblical Studies, Systematic Theology, and Church History.';
      void sendTutorRequest(prompt, 'quiz', false);
      return;
    }

    if (mode === 'review') {
      if (!draftText.trim()) {
        setShowDraftBox(true);
        setErrorMessage(
          'Paste your reflection or weekly synthesis draft into the Draft Workspace below (or load it from your Research Vault), then click "Review My Reflection Draft" again.'
        );
        return;
      }
      const prompt = activeWeekMeta
        ? `Please review my reflection draft for Week ${activeWeekMeta.week} (${activeWeekMeta.title}) against the target deliverable: "${activeWeekMeta.output}".`
        : 'Please review my theological reflection draft below for biblical accuracy, historical precision, and clarity.';
      void sendTutorRequest(prompt, 'review', true);
      return;
    }

    // mode === 'explain'
    const subject =
      inputText.trim() ||
      (activeWeekMeta
        ? `${activeWeekMeta.keyTerms[0] ?? activeWeekMeta.title} and ${activeWeekMeta.readings[0]?.label ?? activeWeekMeta.title}`
        : 'High ("from above") vs. Low ("from below") Christology across John 1:1–14 and Hebrews 5:7–8');
    const prompt = `Explain ${subject} with original-language/historical context, High vs. Low or canonical dynamics where applicable, and how historic Christian traditions interpret it.`;
    void sendTutorRequest(prompt, 'explain', false);
    setInputText('');
  };

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isLoading || !inputText.trim()) return;
    void sendTutorRequest(inputText, 'chat', showDraftBox && draftText.trim().length > 0);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && inputText.trim()) {
        void sendTutorRequest(inputText, 'chat', showDraftBox && draftText.trim().length > 0);
      }
    }
  };

  const loadNoteIntoDraft = () => {
    const key = typeof selectedWeek === 'number' ? `week-${selectedWeek}` : 'general';
    const noteText = notes[key] ?? '';
    onChangeDraftText(noteText);
    setShowDraftBox(true);
    setErrorMessage(null);
  };

  const handleSaveReplyToVault = (msg: TutorMessage) => {
    const targetKey =
      typeof msg.weekContext === 'number'
        ? `week-${msg.weekContext}`
        : typeof selectedWeek === 'number'
        ? `week-${selectedWeek}`
        : 'general';
    const formatted = `\n\n---\n### AI Study Tutor Note (${msg.mode || 'Dialogue'})\n${msg.content}\n`;
    onAppendToNote(targetKey, formatted);
    setSavedNoticeId(msg.id);
    window.setTimeout(() => setSavedNoticeId(null), 2200);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col gap-3 border-b border-[#D5DCE4] pb-6 dark:border-[#26303F] sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs text-[#526071] dark:text-[#94A3B8]">
            Gemini Study Tutor · Curriculum-Aware Exegesis, Quiz &amp; Draft Critique
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-[#12161C] dark:text-[#E8EDF4] sm:text-4xl">
            AI Study Tutor
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#D5DCE4] bg-white px-3 text-xs font-medium text-[#526071] transition-colors hover:bg-[#F3F5F8] hover:text-[#12161C] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#94A3B8] dark:hover:bg-[#1E2734] dark:hover:text-[#E8EDF4] whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Thread</span>
            </button>
          )}
        </div>
      </header>

      {/* Graceful fallback banner when no Gemini API key is configured */}
      {apiConfigured === false && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-lg border border-[#B45309]/35 bg-[#B45309]/[0.06] p-4 text-sm text-[#78350F] dark:border-[#F59E0B]/35 dark:bg-[#F59E0B]/10 dark:text-[#FDE68A]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold">Gemini API Key Not Configured</p>
            <p className="text-xs leading-relaxed">
              The AI Study Tutor requires a server-side <code className="font-mono">GEMINI_API_KEY</code> secret in this workspace environment (Settings &gt; Secrets). All other Seminary Studio features—Syllabus tracking, Doctrine Compare, Flashcards, and Research Vault—work completely offline in your browser.
            </p>
          </div>
        </div>
      )}

      {/* Context Selector + One-Click Modes */}
      <section className="rounded-lg border border-[#D5DCE4] bg-[#F3F5F8] p-5 dark:border-[#26303F] dark:bg-[#151B24]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex-1">
            <label
              htmlFor="tutor-week-context"
              className="block text-xs font-semibold text-[#12161C] dark:text-[#E8EDF4]"
            >
              Curriculum Context
            </label>
            <select
              id="tutor-week-context"
              value={selectedWeek}
              onChange={(e) => {
                const val = e.target.value;
                onSelectWeek(val === 'general' ? 'general' : Number(val));
              }}
              className="mt-1.5 h-10 w-full max-w-xl rounded-md border border-[#D5DCE4] bg-white px-3 text-sm text-[#12161C] focus:border-[#1B3B5A] focus:outline-none dark:border-[#26303F] dark:bg-[#11161E] dark:text-[#E8EDF4]"
            >
              <option value="general">General 12-Week Curriculum (All Disciplines)</option>
              {CURRICULUM.map((w) => (
                <option key={w.week} value={w.week}>
                  Week {String(w.week).padStart(2, '0')}: {w.title} ({w.discipline})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadNoteIntoDraft}
              className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[#D5DCE4] bg-white px-3.5 text-xs font-medium text-[#12161C] transition-colors hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#11161E] dark:text-[#E8EDF4] dark:hover:bg-[#1E2734] whitespace-nowrap shrink-0"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Load Week Notes as Draft</span>
            </button>
            <button
              type="button"
              onClick={() => setShowDraftBox((prev) => !prev)}
              className="inline-flex h-10 items-center rounded-md border border-[#D5DCE4] bg-white px-3.5 text-xs font-medium text-[#526071] transition-colors hover:bg-[#F3F5F8] hover:text-[#12161C] dark:border-[#26303F] dark:bg-[#11161E] dark:text-[#94A3B8] dark:hover:text-[#E8EDF4] whitespace-nowrap shrink-0"
            >
              {showDraftBox ? 'Hide Draft Box' : 'Paste Reflection Draft'}
            </button>
          </div>
        </div>

        {activeWeekMeta && (
          <p className="mt-3 text-xs leading-relaxed text-[#526071] dark:text-[#94A3B8]">
            <strong className="font-semibold text-[#12161C] dark:text-[#E8EDF4]">
              Active Readings:{' '}
            </strong>
            {activeWeekMeta.readings.map((r) => r.label).join(' · ')}
          </p>
        )}

        {/* Reflection Draft Area */}
        {showDraftBox && (
          <div className="mt-4 border-t border-[#D5DCE4] pt-4 dark:border-[#26303F]">
            <div className="flex items-baseline justify-between">
              <label
                htmlFor="tutor-draft-textarea"
                className="text-xs font-semibold text-[#12161C] dark:text-[#E8EDF4]"
              >
                Reflection / Synthesis Draft Workspace
              </label>
              <span className="font-mono text-[11px] tabular-nums text-[#526071] dark:text-[#94A3B8]">
                {draftText.trim() ? draftText.trim().split(/\s+/).length : 0} words
              </span>
            </div>
            <textarea
              id="tutor-draft-textarea"
              rows={5}
              value={draftText}
              onChange={(e) => onChangeDraftText(e.target.value)}
              placeholder="Paste your weekly synthesis, lexical study, or sermon outline draft here for faculty-style feedback…"
              className="mt-1.5 w-full rounded-md border border-[#D5DCE4] bg-white p-3 text-sm leading-relaxed text-[#12161C] placeholder:text-[#7A8797] focus:border-[#1B3B5A] focus:outline-none dark:border-[#26303F] dark:bg-[#11161E] dark:text-[#E8EDF4]"
            />
          </div>
        )}

        {/* Three One-Click Prompt Modes */}
        <div className="mt-4 border-t border-[#D5DCE4] pt-4 dark:border-[#26303F]">
          <p className="mb-2.5 text-xs font-medium text-[#526071] dark:text-[#94A3B8]">
            One-Click Study Prompts:
          </p>
          <div className="grid gap-2.5 md:grid-cols-3">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleOneClickMode('quiz')}
              className="flex flex-col items-start rounded-md border border-[#D5DCE4] bg-white p-3.5 text-left transition-colors hover:border-[#1B3B5A] hover:bg-[#1B3B5A]/[0.03] disabled:opacity-50 dark:border-[#26303F] dark:bg-[#11161E] dark:hover:border-[#7EB0E3] dark:hover:bg-[#7EB0E3]/[0.06]"
            >
              <span className="text-xs font-semibold text-[#1B3B5A] dark:text-[#7EB0E3]">
                Quiz Me (3 Questions)
              </span>
              <span className="mt-1 text-xs leading-snug text-[#526071] dark:text-[#94A3B8]">
                Test recall on readings, creeds, and key terms with a self-check key.
              </span>
            </button>

            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleOneClickMode('review')}
              className="flex flex-col items-start rounded-md border border-[#D5DCE4] bg-white p-3.5 text-left transition-colors hover:border-[#1B3B5A] hover:bg-[#1B3B5A]/[0.03] disabled:opacity-50 dark:border-[#26303F] dark:bg-[#11161E] dark:hover:border-[#7EB0E3] dark:hover:bg-[#7EB0E3]/[0.06]"
            >
              <span className="text-xs font-semibold text-[#1B3B5A] dark:text-[#7EB0E3]">
                Review My Reflection Draft
              </span>
              <span className="mt-1 text-xs leading-snug text-[#526071] dark:text-[#94A3B8]">
                Receive structured critique on exegesis, creedal precision, and clarity.
              </span>
            </button>

            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleOneClickMode('explain')}
              className="flex flex-col items-start rounded-md border border-[#D5DCE4] bg-white p-3.5 text-left transition-colors hover:border-[#1B3B5A] hover:bg-[#1B3B5A]/[0.03] disabled:opacity-50 dark:border-[#26303F] dark:bg-[#11161E] dark:hover:border-[#7EB0E3] dark:hover:bg-[#7EB0E3]/[0.06]"
            >
              <span className="text-xs font-semibold text-[#1B3B5A] dark:text-[#7EB0E3]">
                Explain a Term or Passage
              </span>
              <span className="mt-1 text-xs leading-snug text-[#526071] dark:text-[#94A3B8]">
                Analyze with High/Low lens, original language, and historical context.
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Error Message Banner */}
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-[#B91C1C]/35 bg-[#B91C1C]/[0.06] px-4 py-3 text-xs leading-relaxed text-[#991B1B] dark:border-[#F87171]/35 dark:bg-[#F87171]/10 dark:text-[#FCA5A5]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Conversation Thread */}
      <section
        aria-label="Tutor conversation transcript"
        className="flex min-h-[340px] flex-col justify-between rounded-lg border border-[#D5DCE4] bg-white dark:border-[#26303F] dark:bg-[#11161E]"
      >
        <div className="max-h-[540px] flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
          {history.length === 0 ? (
            <div className="mx-auto max-w-xl py-12 text-center">
              <h2 className="font-serif text-xl font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                Ready for Theological Dialogue
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#526071] dark:text-[#94A3B8]">
                Select any week above and click one of the three study modes, or type a specific passage, Greek/Hebrew term, or doctrinal question below.
              </p>
            </div>
          ) : (
            history.map((msg) => (
              <article
                key={msg.id}
                className={`rounded-md border p-4 sm:p-5 ${
                  msg.role === 'user'
                    ? 'ml-auto max-w-3xl border-[#1B3B5A]/25 bg-[#F3F5F8] dark:border-[#7EB0E3]/25 dark:bg-[#151B24]'
                    : 'max-w-4xl border-[#D5DCE4] bg-white dark:border-[#26303F] dark:bg-[#0D1117]'
                }`}
              >
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#D5DCE4]/70 pb-2 text-xs dark:border-[#26303F]">
                  <div className="flex items-center gap-2 text-[#526071] dark:text-[#94A3B8]">
                    <span className="font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                      {msg.role === 'user' ? 'Student' : 'Seminary Tutor'}
                    </span>
                    {msg.mode && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{msg.mode}</span>
                      </>
                    )}
                    {typeof msg.weekContext === 'number' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">
                          Week {String(msg.weekContext).padStart(2, '0')}
                        </span>
                      </>
                    )}
                  </div>

                  {msg.role === 'assistant' && (
                    <button
                      type="button"
                      onClick={() => handleSaveReplyToVault(msg)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B3B5A] hover:underline dark:text-[#7EB0E3]"
                    >
                      {savedNoticeId === msg.id ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Appended to Vault</span>
                        </>
                      ) : (
                        <>
                          <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Save to Week Notes</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                <div className="tutor-prose text-sm text-[#12161C] dark:text-[#E8EDF4]">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.content}
                  </ReactMarkdown>
                </div>
              </article>
            ))
          )}

          {isLoading && (
            <div className="flex items-center gap-2.5 rounded-md border border-[#D5DCE4] bg-[#F3F5F8] px-4 py-3 text-xs text-[#526071] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#94A3B8]">
              <Loader2 className="h-4 w-4 animate-spin text-[#1B3B5A] dark:text-[#7EB0E3]" />
              <span>Consulting Scripture, primary sources, and curriculum context…</span>
            </div>
          )}

          <div ref={threadEndRef} />
        </div>

        {/* Free-form Chat Composer */}
        <form
          onSubmit={handleChatSubmit}
          className="border-t border-[#D5DCE4] bg-[#F3F5F8] p-4 dark:border-[#26303F] dark:bg-[#151B24]"
        >
          <label htmlFor="tutor-chat-input" className="sr-only">
            Ask the Seminary Study Tutor a question
          </label>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <textarea
              id="tutor-chat-input"
              rows={2}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                activeWeekMeta
                  ? `Ask a question about Week ${activeWeekMeta.week} (${activeWeekMeta.title}), or enter a term/passage to explain…`
                  : 'Ask a theological, exegetical, or church history question…'
              }
              className="w-full flex-1 resize-none rounded-md border border-[#D5DCE4] bg-white px-3.5 py-2.5 text-sm text-[#12161C] placeholder:text-[#7A8797] focus:border-[#1B3B5A] focus:outline-none dark:border-[#26303F] dark:bg-[#11161E] dark:text-[#E8EDF4]"
            />
            <button
              type="submit"
              disabled={isLoading || !inputText.trim()}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#1B3B5A] px-5 text-sm font-medium text-white transition-colors hover:bg-[#142D45] disabled:opacity-45 dark:bg-[#3B6EA5] dark:hover:bg-[#2F5B8B] whitespace-nowrap shrink-0"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Send</span>
            </button>
          </div>
          <p className="mt-2 text-[11px] text-[#526071] dark:text-[#94A3B8]">
            Tip: Type a term or passage (e.g., <code className="font-mono">Philippians 2:5–11</code> or <code className="font-mono">homoousios</code>) and click “Explain a Term or Passage” for structured historical analysis.
          </p>
        </form>
      </section>
    </div>
  );
}
