import { FormEvent, useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Check,
  Columns2,
  FileText,
  GraduationCap,
  ListOrdered,
  Loader2,
  Plus,
  Quote,
  Search,
  Trash2,
} from 'lucide-react';
import {
  BibleVerse,
  PRESET_BIBLE_PASSAGES,
} from '../data/biblePassages';
import { SermonDraft } from '../types/seminary';

interface SermonPrepViewProps {
  sermons: SermonDraft[];
  onCreateSermon: (passageRef?: string) => string;
  onUpdateSermon: (id: string, updates: Partial<Omit<SermonDraft, 'id'>>) => void;
  onDeleteSermon: (id: string) => void;
  onSendToTutor: (draftText: string) => void;
}

type BibleSourceMode = 'presets' | 'lookup' | 'custom';
type RightPaneTab = 'outline' | 'rough';
type MobilePane = 'bible' | 'editor';
type SplitRatio = '50-50' | '40-60';
type FlowStyle = 'expository' | 'narrative' | 'teaching';
type BibleFontSize = 'sm' | 'md' | 'lg';

interface OrganizedFlowResult {
  suggestedTitle: string;
  bigIdea: string;
  flowRationale: string;
  organizedOutlineMarkdown: string;
}

const SAMPLE_ROUGH_NOTES = `- Phil 2:5-11 is probably an early Christian hymn (Carmen Christi) Paul quotes to solve church ego and rivalry.
- People in Philippi were proud of Roman citizenship and climbing the status ladder—very similar to how we obsess over titles, credit, and being noticed today.
- Key word: "emptied himself" (kenosis) does NOT mean Jesus stopped being God. He emptied himself BY adding servanthood (taking the form of a slave).
- Don't just tell people "try harder to be humble!" (moralism). Humility flows from union with Christ first (v. 5 "in Christ Jesus").
- Contrast Adam in Genesis 3 grasping for equality with God vs. Jesus in Phil 2:6 not exploiting His true equality with God.
- Climax in v. 9-11 echoes Isaiah 45:23—the YHWH text is applied directly to Jesus ("every knee bows", "Jesus Christ is Lord / Kyrios").
- Ending challenge: pick one unseen act of service in our community this week where nobody knows you did it.`;

export function SermonPrepView({
  sermons,
  onCreateSermon,
  onUpdateSermon,
  onDeleteSermon,
  onSendToTutor,
}: SermonPrepViewProps) {
  const [activeSermonId, setActiveSermonId] = useState<string>(
    () => sermons[0]?.id ?? ''
  );

  // Split-screen & mobile pane state
  const [splitRatio, setSplitRatio] = useState<SplitRatio>('50-50');
  const [mobilePane, setMobilePane] = useState<MobilePane>('bible');
  const [rightTab, setRightTab] = useState<RightPaneTab>('outline');

  // Bible reader state
  const [bibleMode, setBibleMode] = useState<BibleSourceMode>('presets');
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    PRESET_BIBLE_PASSAGES[0].id
  );
  const [lookupInput, setLookupInput] = useState<string>('Romans 8:1-11');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookedUpPassage, setLookedUpPassage] = useState<{
    reference: string;
    translation: string;
    verses: BibleVerse[];
  } | null>(null);
  const [bibleFontSize, setBibleFontSize] = useState<BibleFontSize>('md');
  const [citedNotice, setCitedNotice] = useState<string | null>(null);

  // AI Rough Notes Organizer state
  const [flowStyle, setFlowStyle] = useState<FlowStyle>('expository');
  const [organizing, setOrganizing] = useState(false);
  const [organizeError, setOrganizeError] = useState<string | null>(null);
  const [organizedResult, setOrganizedResult] = useState<OrganizedFlowResult | null>(
    null
  );
  const [applyFeedback, setApplyFeedback] = useState<string | null>(null);

  const activeSermon =
    sermons.find((s) => s.id === activeSermonId) ?? sermons[0];

  const activePreset =
    PRESET_BIBLE_PASSAGES.find((p) => p.id === selectedPresetId) ??
    PRESET_BIBLE_PASSAGES[0];

  const displayedPassage =
    bibleMode === 'lookup' && lookedUpPassage
      ? lookedUpPassage
      : {
          reference: activePreset.reference,
          translation: activePreset.translation,
          verses: activePreset.verses,
        };

  const outlineStats = useMemo(() => {
    const trimmed = activeSermon?.outline.trim() ?? '';
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const minutes = Math.max(1, Math.round(words / 130));
    return { words, minutes };
  }, [activeSermon?.outline]);

  const roughNotesWords = useMemo(() => {
    const trimmed = activeSermon?.roughNotes.trim() ?? '';
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [activeSermon?.roughNotes]);

  const handleSelectPreset = (presetId: string) => {
    setSelectedPresetId(presetId);
    const found = PRESET_BIBLE_PASSAGES.find((p) => p.id === presetId);
    if (found && activeSermon) {
      onUpdateSermon(activeSermon.id, { passageRef: found.reference });
    }
  };

  const handleLookupBible = async (e: FormEvent) => {
    e.preventDefault();
    const ref = lookupInput.trim();
    if (!ref || lookupLoading) return;
    setLookupLoading(true);
    setLookupError(null);

    try {
      const response = await fetch(`/api/bible?ref=${encodeURIComponent(ref)}`);
      const data = (await response.json()) as {
        reference?: string;
        translation?: string;
        verses?: BibleVerse[];
        error?: string;
      };

      if (!response.ok || !Array.isArray(data.verses) || data.verses.length === 0) {
        setLookupError(
          data.error || 'Could not load that passage. Try a standard reference like "Psalm 23".'
        );
        return;
      }

      setLookedUpPassage({
        reference: data.reference || ref,
        translation: data.translation || 'World English Bible (WEB)',
        verses: data.verses,
      });

      if (activeSermon) {
        onUpdateSermon(activeSermon.id, {
          passageRef: data.reference || ref,
        });
      }
    } catch {
      setLookupError(
        'Unable to reach the passage lookup service. Switch to Curriculum Passages or Paste Custom Text.'
      );
    } finally {
      setLookupLoading(false);
    }
  };

  const handleCiteVerse = (verse: BibleVerse) => {
    if (!activeSermon) return;
    const bookBase = displayedPassage.reference.split(':')[0] || displayedPassage.reference;
    const snippet =
      verse.text.length > 110 ? `${verse.text.slice(0, 107).trim()}…` : verse.text;
    const citationLine = `\n- (${bookBase}:${verse.verse}) "${snippet}"`;

    if (rightTab === 'rough') {
      onUpdateSermon(activeSermon.id, {
        roughNotes: (activeSermon.roughNotes ? activeSermon.roughNotes : '') + citationLine,
      });
    } else {
      onUpdateSermon(activeSermon.id, {
        outline: activeSermon.outline + citationLine,
      });
    }

    setCitedNotice(`Added v.${verse.verse} to ${rightTab === 'rough' ? 'Rough Notes' : 'Outline'}`);
    window.setTimeout(() => setCitedNotice(null), 1800);
  };

  const handleInsertThreePointTemplate = () => {
    if (!activeSermon) return;
    const refLabel = activeSermon.passageRef || displayedPassage.reference;
    const template = [
      `## Introduction (${refLabel})`,
      '- Human tension / opening question:',
      '- Historical & literary context of the passage:',
      '',
      '## Big Idea',
      `- ${activeSermon.bigIdea || '[State the single central truth of the text in one clear sentence]'}`,
      '',
      '## I. Main Point One (vv. ...)',
      '- Exegetical observation:',
      '- Illustration:',
      '- Implication:',
      '',
      '## II. Main Point Two (vv. ...)',
      '- Exegetical observation:',
      '- Illustration:',
      '- Implication:',
      '',
      '## III. Main Point Three & Gospel Fulfillment (vv. ...)',
      '- Exegetical observation:',
      '- How Christ fulfills the passage (indicative before imperative):',
      '- Concrete application without moralism:',
      '',
      '## Conclusion & Response',
      '- Restate Big Idea & closing invitation:',
    ].join('\n');

    onUpdateSermon(activeSermon.id, {
      outline: activeSermon.outline.trim()
        ? `${activeSermon.outline.trim()}\n\n${template}`
        : template,
    });
  };

  const handleOrganizeRoughNotes = async () => {
    if (!activeSermon || organizing) return;
    const rough = activeSermon.roughNotes.trim();
    if (rough.length < 15) {
      setOrganizeError(
        'Write or paste at least a few rough observations, thoughts, or bullet fragments first.'
      );
      return;
    }

    setOrganizing(true);
    setOrganizeError(null);
    setApplyFeedback(null);

    try {
      const response = await fetch('/api/sermon/organize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roughNotes: rough,
          passageRef: activeSermon.passageRef || displayedPassage.reference,
          sermonTitle: activeSermon.title,
          flowStyle,
        }),
      });

      const data = (await response.json()) as Partial<OrganizedFlowResult> & {
        error?: string;
      };

      if (!response.ok || !data.organizedOutlineMarkdown) {
        setOrganizeError(
          data.error || 'Could not organize rough notes right now. Please try again.'
        );
        return;
      }

      const result: OrganizedFlowResult = {
        suggestedTitle: data.suggestedTitle || activeSermon.title,
        bigIdea: data.bigIdea || activeSermon.bigIdea,
        flowRationale: data.flowRationale || '',
        organizedOutlineMarkdown: data.organizedOutlineMarkdown,
      };

      setOrganizedResult(result);
      onUpdateSermon(activeSermon.id, {
        organizedPreview: result.organizedOutlineMarkdown,
      });
    } catch {
      setOrganizeError(
        'Network error while reaching the AI organizer. Please check the server connection.'
      );
    } finally {
      setOrganizing(false);
    }
  };

  const applyOrganizedOutline = (mode: 'replace' | 'append') => {
    if (!activeSermon) return;
    const markdown =
      organizedResult?.organizedOutlineMarkdown || activeSermon.organizedPreview;
    if (!markdown.trim()) return;

    const nextOutline =
      mode === 'replace'
        ? markdown
        : `${activeSermon.outline.trim()}\n\n---\n\n${markdown}`;

    onUpdateSermon(activeSermon.id, {
      outline: nextOutline,
      ...(organizedResult?.bigIdea ? { bigIdea: organizedResult.bigIdea } : {}),
      ...(mode === 'replace' &&
      organizedResult?.suggestedTitle &&
      (activeSermon.title === 'Untitled Sermon Outline' || !activeSermon.title.trim())
        ? { title: organizedResult.suggestedTitle }
        : {}),
    });

    setApplyFeedback(
      mode === 'replace'
        ? 'Applied organized flow to your Sermon Outline.'
        : 'Appended organized flow to your Sermon Outline.'
    );
    setRightTab('outline');
    window.setTimeout(() => setApplyFeedback(null), 2600);
  };

  const handleNewSermon = () => {
    const newId = onCreateSermon(displayedPassage.reference);
    setActiveSermonId(newId);
    setOrganizedResult(null);
    setOrganizeError(null);
    setRightTab('outline');
  };

  const handleDeleteCurrentSermon = () => {
    if (!activeSermon || sermons.length <= 1) return;
    const next = sermons.find((s) => s.id !== activeSermon.id);
    onDeleteSermon(activeSermon.id);
    if (next) setActiveSermonId(next.id);
    setOrganizedResult(null);
  };

  const fontSizeClass =
    bibleFontSize === 'sm'
      ? 'text-[14px] leading-relaxed'
      : bibleFontSize === 'lg'
      ? 'text-[18px] leading-[1.85]'
      : 'text-[16px] leading-[1.75]';

  if (!activeSermon) return null;

  return (
    <div className="space-y-6">
      {/* Header & Sermon Switcher */}
      <header className="flex flex-col gap-4 border-b border-[#D5DCE4] pb-5 dark:border-[#26303F] lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-xs text-[#526071] dark:text-[#94A3B8]">
            Week 10 Homiletics Studio · Split-Screen Scripture &amp; Outline Workspace
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-[#12161C] dark:text-[#E8EDF4] sm:text-4xl">
            Sermon Prep
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="sermon-draft-select" className="sr-only">
            Select sermon draft
          </label>
          <select
            id="sermon-draft-select"
            value={activeSermon.id}
            onChange={(e) => {
              setActiveSermonId(e.target.value);
              setOrganizedResult(null);
              setOrganizeError(null);
            }}
            className="h-10 max-w-[230px] truncate rounded-md border border-[#D5DCE4] bg-white px-3 text-xs font-medium text-[#12161C] focus:border-[#1B3B5A] focus:outline-none dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4]"
          >
            {sermons.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title || 'Untitled Sermon'}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleNewSermon}
            className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#1B3B5A] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#142D45] dark:bg-[#3B6EA5] dark:hover:bg-[#2F5B8B] whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>New Sermon</span>
          </button>

          {sermons.length > 1 && (
            <button
              type="button"
              onClick={handleDeleteCurrentSermon}
              aria-label="Delete current sermon draft"
              title="Delete current sermon draft"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#D5DCE4] bg-white text-[#526071] transition-colors hover:bg-[#F3F5F8] hover:text-[#B91C1C] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#94A3B8] dark:hover:text-[#F87171]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          {/* Tablet / Laptop Split Ratio Switch */}
          <div
            className="hidden items-center rounded-md border border-[#D5DCE4] bg-[#F3F5F8] p-1 dark:border-[#26303F] dark:bg-[#151B24] md:inline-flex"
            role="group"
            aria-label="Split screen ratio"
          >
            <button
              type="button"
              onClick={() => setSplitRatio('50-50')}
              className={`inline-flex h-8 items-center gap-1.5 rounded px-2.5 font-mono text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                splitRatio === '50-50'
                  ? 'bg-white text-[#12161C] dark:bg-[#1E2734] dark:text-[#E8EDF4]'
                  : 'text-[#526071] hover:text-[#12161C] dark:text-[#94A3B8]'
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>50 / 50</span>
            </button>
            <button
              type="button"
              onClick={() => setSplitRatio('40-60')}
              className={`inline-flex h-8 items-center rounded px-2.5 font-mono text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                splitRatio === '40-60'
                  ? 'bg-white text-[#12161C] dark:bg-[#1E2734] dark:text-[#E8EDF4]'
                  : 'text-[#526071] hover:text-[#12161C] dark:text-[#94A3B8]'
              }`}
            >
              40 / 60
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Pane Toggle (below tablet md: breakpoint) */}
      <div
        className="grid grid-cols-2 rounded-md border border-[#D5DCE4] bg-[#F3F5F8] p-1 dark:border-[#26303F] dark:bg-[#151B24] md:hidden"
        role="tablist"
        aria-label="Sermon prep pane switcher"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === 'bible'}
          onClick={() => setMobilePane('bible')}
          className={`inline-flex h-9 items-center justify-center gap-2 rounded text-xs font-medium ${
            mobilePane === 'bible'
              ? 'bg-white text-[#12161C] dark:bg-[#1E2734] dark:text-[#E8EDF4]'
              : 'text-[#526071] dark:text-[#94A3B8]'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Bible Text</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === 'editor'}
          onClick={() => setMobilePane('editor')}
          className={`inline-flex h-9 items-center justify-center gap-2 rounded text-xs font-medium ${
            mobilePane === 'editor'
              ? 'bg-white text-[#12161C] dark:bg-[#1E2734] dark:text-[#E8EDF4]'
              : 'text-[#526071] dark:text-[#94A3B8]'
          }`}
        >
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Outline &amp; Notes</span>
        </button>
      </div>

      {/* Split-Screen Workspace (Side-by-side on Tablet md: and Laptop lg:) */}
      <div
        className={`grid grid-cols-1 gap-6 items-start ${
          splitRatio === '40-60'
            ? 'md:grid-cols-12'
            : 'md:grid-cols-2'
        }`}
      >
        {/* LEFT HALF: BIBLE PASSAGE READER */}
        <section
          aria-label="Bible passage reader"
          className={`flex flex-col overflow-hidden rounded-lg border border-[#D5DCE4] bg-white dark:border-[#26303F] dark:bg-[#11161E] md:sticky md:top-6 md:max-h-[calc(100vh-5rem)] ${
            splitRatio === '40-60' ? 'md:col-span-5' : ''
          } ${mobilePane === 'bible' ? 'flex' : 'hidden md:flex'}`}
        >
          {/* Bible Reader Header & Source Switcher */}
          <div className="space-y-3 border-b border-[#D5DCE4] bg-[#F3F5F8] p-4 dark:border-[#26303F] dark:bg-[#151B24]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen
                  className="h-4 w-4 text-[#1B3B5A] dark:text-[#7EB0E3]"
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                  Scripture Reader
                </span>
              </div>

              {/* Typography Size Control */}
              <div
                className="inline-flex items-center rounded border border-[#D5DCE4] bg-white p-0.5 dark:border-[#26303F] dark:bg-[#11161E]"
                role="group"
                aria-label="Bible text size"
              >
                {(['sm', 'md', 'lg'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setBibleFontSize(sz)}
                    className={`h-7 px-2 font-mono text-[11px] font-medium rounded-xs transition-colors ${
                      bibleFontSize === sz
                        ? 'bg-[#1B3B5A] text-white dark:bg-[#3B6EA5]'
                        : 'text-[#526071] hover:text-[#12161C] dark:text-[#94A3B8]'
                    }`}
                  >
                    {sz === 'sm' ? 'A-' : sz === 'md' ? 'A' : 'A+'}
                  </button>
                ))}
              </div>
            </div>

            {/* Source Mode Tabs */}
            <div
              className="grid grid-cols-3 gap-1 rounded-md border border-[#D5DCE4] bg-white p-1 dark:border-[#26303F] dark:bg-[#11161E]"
              role="tablist"
              aria-label="Bible text source"
            >
              {(
                [
                  { id: 'presets', label: 'Curriculum' },
                  { id: 'lookup', label: 'Lookup Any' },
                  { id: 'custom', label: 'Paste Text' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={bibleMode === tab.id}
                  onClick={() => setBibleMode(tab.id)}
                  className={`h-8 rounded px-2 text-xs font-medium transition-colors whitespace-nowrap truncate ${
                    bibleMode === tab.id
                      ? 'bg-[#1B3B5A] text-white dark:bg-[#3B6EA5]'
                      : 'text-[#526071] hover:text-[#12161C] dark:text-[#94A3B8] dark:hover:text-[#E8EDF4]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Source-specific controls */}
            {bibleMode === 'presets' && (
              <div>
                <label htmlFor="preset-passage-select" className="sr-only">
                  Select a curriculum Bible passage
                </label>
                <select
                  id="preset-passage-select"
                  value={selectedPresetId}
                  onChange={(e) => handleSelectPreset(e.target.value)}
                  className="h-10 w-full rounded-md border border-[#D5DCE4] bg-white px-3 text-xs font-medium text-[#12161C] focus:border-[#1B3B5A] focus:outline-none dark:border-[#26303F] dark:bg-[#11161E] dark:text-[#E8EDF4]"
                >
                  {PRESET_BIBLE_PASSAGES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.reference} — {p.title} (W{p.weekRef})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {bibleMode === 'lookup' && (
              <form onSubmit={handleLookupBible} className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#526071] dark:text-[#94A3B8]"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={lookupInput}
                    onChange={(e) => setLookupInput(e.target.value)}
                    placeholder="e.g., Ephesians 2:1-10 or Psalm 88"
                    aria-label="Bible passage reference"
                    className="h-10 w-full rounded-md border border-[#D5DCE4] bg-white pl-8 pr-3 text-xs text-[#12161C] focus:border-[#1B3B5A] focus:outline-none dark:border-[#26303F] dark:bg-[#11161E] dark:text-[#E8EDF4]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={lookupLoading || !lookupInput.trim()}
                  className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#1B3B5A] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#142D45] disabled:opacity-45 dark:bg-[#3B6EA5] whitespace-nowrap shrink-0"
                >
                  {lookupLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : null}
                  <span>Load</span>
                </button>
              </form>
            )}

            {lookupError && bibleMode === 'lookup' && (
              <p className="text-xs leading-relaxed text-[#991B1B] dark:text-[#FCA5A5]">
                {lookupError}
              </p>
            )}
          </div>

          {/* Bible Passage Body */}
          {bibleMode === 'custom' ? (
            <div className="flex flex-1 flex-col p-4 sm:p-5">
              <label
                htmlFor="custom-bible-textarea"
                className="text-xs font-medium text-[#526071] dark:text-[#94A3B8]"
              >
                Paste your preferred Bible translation (ESV, NIV, CSB, NRSV, Greek/Hebrew) to read side-by-side:
              </label>
              <textarea
                id="custom-bible-textarea"
                value={activeSermon.customBibleText}
                onChange={(e) =>
                  onUpdateSermon(activeSermon.id, {
                    customBibleText: e.target.value,
                  })
                }
                rows={16}
                placeholder="Paste Scripture passage here…"
                className={`mt-2.5 min-h-[360px] w-full flex-1 resize-y rounded-md border border-[#D5DCE4] bg-[#F3F5F8]/50 p-4 font-serif text-[#12161C] placeholder:font-sans placeholder:text-xs placeholder:text-[#7A8797] focus:border-[#1B3B5A] focus:bg-white focus:outline-none dark:border-[#26303F] dark:bg-[#151B24]/60 dark:text-[#E8EDF4] dark:focus:bg-[#0D1117] ${fontSizeClass}`}
              />
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D5DCE4] pb-3.5 dark:border-[#26303F]">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                    {displayedPassage.reference}
                  </h2>
                  <p className="mt-0.5 font-mono text-[11px] text-[#526071] dark:text-[#94A3B8]">
                    {displayedPassage.translation} · Click any verse’s Cite button to insert into notes
                  </p>
                </div>
                {citedNotice && (
                  <span className="font-mono text-[11px] font-medium text-[#1B3B5A] dark:text-[#7EB0E3]">
                    {citedNotice}
                  </span>
                )}
              </div>

              <div className={`mt-5 space-y-3 font-serif text-[#12161C] dark:text-[#E8EDF4] ${fontSizeClass}`}>
                {displayedPassage.verses.map((v, idx) => (
                  <div
                    key={`${displayedPassage.reference}-${v.verse}-${idx}`}
                    className="group flex items-start justify-between gap-3 rounded-md px-2 py-1.5 transition-colors hover:bg-[#F3F5F8] dark:hover:bg-[#151B24]"
                  >
                    <p className="flex-1">
                      <sup className="mr-1.5 font-mono text-[11px] font-semibold text-[#1B3B5A] dark:text-[#7EB0E3]">
                        {v.verse}
                      </sup>
                      <span>{v.text}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => handleCiteVerse(v)}
                      title={`Cite verse ${v.verse}`}
                      className="mt-0.5 inline-flex h-7 items-center gap-1 rounded border border-[#D5DCE4] bg-white px-2 font-sans text-[11px] font-medium text-[#526071] opacity-80 transition-opacity hover:border-[#1B3B5A] hover:text-[#1B3B5A] group-hover:opacity-100 dark:border-[#26303F] dark:bg-[#11161E] dark:text-[#94A3B8] dark:hover:border-[#7EB0E3] dark:hover:text-[#7EB0E3] shrink-0"
                    >
                      <Quote className="h-3 w-3" aria-hidden="true" />
                      <span>Cite</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* RIGHT HALF: SERMON OUTLINE / NOTES + AI ROUGH-NOTES ORGANIZER */}
        <section
          aria-label="Sermon outline and AI rough notes workspace"
          className={`flex flex-col overflow-hidden rounded-lg border border-[#D5DCE4] bg-white dark:border-[#26303F] dark:bg-[#11161E] ${
            splitRatio === '40-60' ? 'md:col-span-7' : ''
          } ${mobilePane === 'editor' ? 'flex' : 'hidden md:flex'}`}
        >
          {/* Right Pane Tab Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D5DCE4] bg-[#F3F5F8] px-4 py-3 dark:border-[#26303F] dark:bg-[#151B24]">
            <div
              className="inline-flex rounded-md border border-[#D5DCE4] bg-white p-1 dark:border-[#26303F] dark:bg-[#11161E]"
              role="tablist"
              aria-label="Sermon workspace mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === 'outline'}
                onClick={() => setRightTab('outline')}
                className={`inline-flex h-8 items-center gap-1.5 rounded px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  rightTab === 'outline'
                    ? 'bg-[#1B3B5A] text-white dark:bg-[#3B6EA5]'
                    : 'text-[#526071] hover:text-[#12161C] dark:text-[#94A3B8] dark:hover:text-[#E8EDF4]'
                }`}
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sermon Outline &amp; Notes</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === 'rough'}
                onClick={() => setRightTab('rough')}
                className={`inline-flex h-8 items-center gap-1.5 rounded px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  rightTab === 'rough'
                    ? 'bg-[#1B3B5A] text-white dark:bg-[#3B6EA5]'
                    : 'text-[#526071] hover:text-[#12161C] dark:text-[#94A3B8] dark:hover:text-[#E8EDF4]'
                }`}
              >
                <ListOrdered className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Rough Notes → AI Flow</span>
              </button>
            </div>

            <span className="font-mono text-[11px] tabular-nums text-[#526071] dark:text-[#94A3B8]">
              {rightTab === 'outline'
                ? `${outlineStats.words} words · ~${outlineStats.minutes} min · Auto-saved`
                : `${roughNotesWords} rough words`}
            </span>
          </div>

          {applyFeedback && (
            <div
              role="status"
              className="flex items-center gap-2 border-b border-[#166534]/25 bg-[#166534]/[0.06] px-5 py-2.5 text-xs font-medium text-[#166534] dark:border-[#4ADE80]/25 dark:bg-[#4ADE80]/10 dark:text-[#86EFAC]"
            >
              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{applyFeedback}</span>
            </div>
          )}

          {rightTab === 'outline' ? (
            <div className="flex flex-1 flex-col space-y-5 p-5 sm:p-6">
              {/* Metadata Inputs: Title, Passage Ref, Big Idea */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="sermon-title-input"
                    className="block text-xs font-semibold text-[#12161C] dark:text-[#E8EDF4]"
                  >
                    Sermon / Teaching Title
                  </label>
                  <input
                    id="sermon-title-input"
                    type="text"
                    value={activeSermon.title}
                    onChange={(e) =>
                      onUpdateSermon(activeSermon.id, { title: e.target.value })
                    }
                    placeholder="Enter sermon title…"
                    className="mt-1.5 h-10 w-full rounded-md border border-[#D5DCE4] bg-white px-3 font-serif text-base font-medium text-[#12161C] focus:border-[#1B3B5A] focus:outline-none dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="sermon-passage-input"
                    className="block text-xs font-semibold text-[#12161C] dark:text-[#E8EDF4]"
                  >
                    Primary Passage
                  </label>
                  <input
                    id="sermon-passage-input"
                    type="text"
                    value={activeSermon.passageRef}
                    onChange={(e) =>
                      onUpdateSermon(activeSermon.id, {
                        passageRef: e.target.value,
                      })
                    }
                    placeholder="e.g., Phil 2:5–11"
                    className="mt-1.5 h-10 w-full rounded-md border border-[#D5DCE4] bg-white px-3 font-mono text-xs text-[#12161C] focus:border-[#1B3B5A] focus:outline-none dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="sermon-big-idea"
                  className="block text-xs font-semibold text-[#12161C] dark:text-[#E8EDF4]"
                >
                  Central “Big Idea” (One-Sentence Thesis)
                </label>
                <textarea
                  id="sermon-big-idea"
                  rows={2}
                  value={activeSermon.bigIdea}
                  onChange={(e) =>
                    onUpdateSermon(activeSermon.id, { bigIdea: e.target.value })
                  }
                  placeholder="Distill what the passage is talking about (subject) and what it says about that subject (complement)…"
                  className="mt-1.5 w-full resize-none rounded-md border border-[#D5DCE4] bg-[#F3F5F8]/60 px-3.5 py-2.5 text-sm leading-relaxed text-[#12161C] focus:border-[#1B3B5A] focus:bg-white focus:outline-none dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4] dark:focus:bg-[#0D1117]"
                />
              </div>

              {/* Outline Editor */}
              <div className="flex flex-1 flex-col">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="sermon-outline-editor"
                    className="text-xs font-semibold text-[#12161C] dark:text-[#E8EDF4]"
                  >
                    Sermon Outline &amp; Preaching Notes
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleInsertThreePointTemplate}
                      className="h-8 rounded border border-[#D5DCE4] bg-white px-2.5 text-xs font-medium text-[#526071] transition-colors hover:bg-[#F3F5F8] hover:text-[#12161C] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#94A3B8] dark:hover:text-[#E8EDF4] whitespace-nowrap"
                    >
                      + 3-Point Template
                    </button>
                    <button
                      type="button"
                      onClick={() => setRightTab('rough')}
                      className="inline-flex h-8 items-center gap-1 rounded border border-[#1B3B5A]/35 bg-[#1B3B5A]/[0.05] px-2.5 text-xs font-medium text-[#1B3B5A] transition-colors hover:bg-[#1B3B5A]/10 dark:border-[#7EB0E3]/35 dark:bg-[#7EB0E3]/10 dark:text-[#7EB0E3] whitespace-nowrap"
                    >
                      <ListOrdered className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Organize Rough Notes</span>
                    </button>
                  </div>
                </div>

                <textarea
                  id="sermon-outline-editor"
                  rows={16}
                  value={activeSermon.outline}
                  onChange={(e) =>
                    onUpdateSermon(activeSermon.id, { outline: e.target.value })
                  }
                  placeholder="Build your expository points, exegetical notes, illustrations, and Christ-centered application here…"
                  className="mt-2 min-h-[340px] w-full flex-1 resize-y rounded-md border border-[#D5DCE4] bg-white p-4 font-sans text-sm leading-relaxed text-[#12161C] placeholder:text-[#7A8797] focus:border-[#1B3B5A] focus:outline-none dark:border-[#26303F] dark:bg-[#0D1117] dark:text-[#E8EDF4]"
                />
              </div>

              {/* Footer action */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D5DCE4] pt-4 dark:border-[#26303F]">
                <p className="text-xs text-[#526071] dark:text-[#94A3B8]">
                  Tip: Click <strong className="font-medium text-[#12161C] dark:text-[#E8EDF4]">Cite</strong> next to any Bible verse on the left to drop it straight into your outline.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onSendToTutor(
                      `Sermon Title: ${activeSermon.title}\nPassage: ${activeSermon.passageRef}\nBig Idea: ${activeSermon.bigIdea}\n\n${activeSermon.outline}`
                    )
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#D5DCE4] bg-white px-3.5 text-xs font-medium text-[#12161C] transition-colors hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4] dark:hover:bg-[#1E2734] whitespace-nowrap shrink-0"
                >
                  <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Critique in AI Tutor</span>
                </button>
              </div>
            </div>
          ) : (
            /* TAB 2: ROUGH NOTES -> AI LOGICAL FLOW ORGANIZER */
            <div className="flex flex-1 flex-col space-y-5 p-5 sm:p-6">
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-xl font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                      Rough Notes Scratchpad
                    </h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#526071] dark:text-[#94A3B8]">
                      Drop unordered observations, quotes, Greek/Hebrew notes, and illustrations below. AI will preserve your ideas and arrange them into a clear, logical sermon flow.
                    </p>
                  </div>
                  {!activeSermon.roughNotes.trim() && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSermon(activeSermon.id, {
                          roughNotes: SAMPLE_ROUGH_NOTES,
                        })
                      }
                      className="text-xs font-medium text-[#1B3B5A] underline underline-offset-4 hover:text-[#142D45] dark:text-[#7EB0E3] whitespace-nowrap shrink-0"
                    >
                      Load Sample Notes
                    </button>
                  )}
                </div>

                <label htmlFor="sermon-rough-notes" className="sr-only">
                  Rough sermon notes to organize
                </label>
                <textarea
                  id="sermon-rough-notes"
                  rows={9}
                  value={activeSermon.roughNotes}
                  onChange={(e) =>
                    onUpdateSermon(activeSermon.id, {
                      roughNotes: e.target.value,
                    })
                  }
                  placeholder="- Unordered verse observations&#10;- Story or illustration idea&#10;- Key word meaning or historical background&#10;- Main challenge or gospel takeaway..."
                  className="mt-3 w-full resize-y rounded-md border border-[#D5DCE4] bg-white p-4 text-sm leading-relaxed text-[#12161C] placeholder:text-[#7A8797] focus:border-[#1B3B5A] focus:outline-none dark:border-[#26303F] dark:bg-[#0D1117] dark:text-[#E8EDF4]"
                />
              </div>

              {/* Flow Style Selector & Organize CTA */}
              <div className="flex flex-col gap-3 rounded-md border border-[#D5DCE4] bg-[#F3F5F8] p-4 dark:border-[#26303F] dark:bg-[#151B24] sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <label
                    htmlFor="flow-style-select"
                    className="text-xs font-medium text-[#12161C] dark:text-[#E8EDF4]"
                  >
                    Flow Structure:
                  </label>
                  <select
                    id="flow-style-select"
                    value={flowStyle}
                    onChange={(e) => setFlowStyle(e.target.value as FlowStyle)}
                    className="h-9 rounded-md border border-[#D5DCE4] bg-white px-3 text-xs font-medium text-[#12161C] focus:border-[#1B3B5A] focus:outline-none dark:border-[#26303F] dark:bg-[#11161E] dark:text-[#E8EDF4]"
                  >
                    <option value="expository">3-Point Expository Outline</option>
                    <option value="narrative">Narrative / Inductive Flow</option>
                    <option value="teaching">Bible Study / Teaching Flow</option>
                  </select>
                </div>

                <button
                  type="button"
                  disabled={organizing || !activeSermon.roughNotes.trim()}
                  onClick={handleOrganizeRoughNotes}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#1B3B5A] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#142D45] disabled:opacity-45 dark:bg-[#3B6EA5] dark:hover:bg-[#2F5B8B] whitespace-nowrap shrink-0"
                >
                  {organizing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Organizing Flow…</span>
                    </>
                  ) : (
                    <>
                      <ListOrdered className="h-4 w-4" aria-hidden="true" />
                      <span>Organize into Logical Flow</span>
                    </>
                  )}
                </button>
              </div>

              {organizeError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-md border border-[#B91C1C]/35 bg-[#B91C1C]/[0.06] px-4 py-3 text-xs leading-relaxed text-[#991B1B] dark:border-[#F87171]/35 dark:bg-[#F87171]/10 dark:text-[#FCA5A5]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{organizeError}</span>
                </div>
              )}

              {/* Organized Flow Output Preview */}
              {(organizedResult || activeSermon.organizedPreview) && (
                <div className="space-y-4 rounded-md border border-[#1B3B5A]/30 bg-[#F3F5F8]/60 p-5 dark:border-[#7EB0E3]/30 dark:bg-[#151B24]/70">
                  <div className="flex flex-col gap-3 border-b border-[#D5DCE4] pb-4 dark:border-[#26303F] sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-mono text-[11px] font-medium text-[#1B3B5A] dark:text-[#7EB0E3]">
                        AI-Organized Homiletical Flow
                      </p>
                      {organizedResult?.suggestedTitle && (
                        <h3 className="mt-0.5 font-serif text-lg font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                          {organizedResult.suggestedTitle}
                        </h3>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => applyOrganizedOutline('append')}
                        className="inline-flex h-9 items-center rounded-md border border-[#D5DCE4] bg-white px-3 text-xs font-medium text-[#12161C] transition-colors hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#11161E] dark:text-[#E8EDF4] whitespace-nowrap"
                      >
                        Append to Outline
                      </button>
                      <button
                        type="button"
                        onClick={() => applyOrganizedOutline('replace')}
                        className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#1B3B5A] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#142D45] dark:bg-[#3B6EA5] whitespace-nowrap"
                      >
                        <span>Use as Outline</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {organizedResult?.bigIdea && (
                    <div className="rounded border border-[#D5DCE4] bg-white p-3.5 text-xs leading-relaxed dark:border-[#26303F] dark:bg-[#11161E]">
                      <span className="font-semibold text-[#1B3B5A] dark:text-[#7EB0E3]">
                        Distilled Big Idea:{' '}
                      </span>
                      <span className="text-[#12161C] dark:text-[#E8EDF4]">
                        {organizedResult.bigIdea}
                      </span>
                    </div>
                  )}

                  {organizedResult?.flowRationale && (
                    <p className="text-xs leading-relaxed text-[#526071] dark:text-[#9FB0C4]">
                      <strong className="font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                        Why this flow works:{' '}
                      </strong>
                      {organizedResult.flowRationale}
                    </p>
                  )}

                  <div className="tutor-prose rounded border border-[#D5DCE4] bg-white p-4 text-sm text-[#12161C] dark:border-[#26303F] dark:bg-[#0D1117] dark:text-[#E8EDF4]">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {organizedResult?.organizedOutlineMarkdown ||
                        activeSermon.organizedPreview}
                    </ReactMarkdown>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
