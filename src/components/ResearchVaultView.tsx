import { FormEvent, useMemo, useState } from 'react';
import {
  Check,
  ExternalLink,
  GraduationCap,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { CURRICULUM } from '../data/curriculum';
import { VaultLink, VaultLinkType } from '../types/seminary';

interface ResearchVaultViewProps {
  notes: Record<string, string>;
  links: VaultLink[];
  activeNoteKey: string;
  onSelectNoteKey: (key: string) => void;
  onUpdateNote: (key: string, content: string) => void;
  onAddLink: (payload: {
    title: string;
    url: string;
    type: VaultLinkType;
    weekRef: number | 'general';
    notes: string;
  }) => void;
  onUpdateLink: (
    id: string,
    updates: Partial<Pick<VaultLink, 'title' | 'url' | 'notes' | 'type' | 'weekRef'>>
  ) => void;
  onDeleteLink: (id: string) => void;
  onSendDraftToTutor: (week: number | 'general', draftText: string) => void;
}

const LINK_TYPES: VaultLinkType[] = ['Notebook', 'Lecture', 'Article', 'Reference'];

export function ResearchVaultView({
  notes,
  links,
  activeNoteKey,
  onSelectNoteKey,
  onUpdateNote,
  onAddLink,
  onUpdateLink,
  onDeleteLink,
  onSendDraftToTutor,
}: ResearchVaultViewProps) {
  const [showAddLink, setShowAddLink] = useState(false);
  const [linkFilter, setLinkFilter] = useState<'all' | 'matching'>('all');
  const [editingLinkId, setEditingLinkId] = useState<string | null>(null);

  // Add link state
  const [linkTitle, setLinkTitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkType, setLinkType] = useState<VaultLinkType>('Notebook');
  const [linkNotes, setLinkNotes] = useState('');

  // Edit link state
  const [editTitle, setEditTitle] = useState('');
  const [editUrl, setEditUrl] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const activeWeekNum: number | 'general' = activeNoteKey.startsWith('week-')
    ? Number(activeNoteKey.replace('week-', ''))
    : 'general';

  const activeWeekMeta =
    typeof activeWeekNum === 'number'
      ? CURRICULUM.find((w) => w.week === activeWeekNum) ?? null
      : null;

  const currentNoteContent = notes[activeNoteKey] ?? '';

  const wordCount = useMemo(() => {
    const trimmed = currentNoteContent.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }, [currentNoteContent]);

  const displayedLinks = useMemo(() => {
    if (linkFilter === 'all') return links;
    return links.filter((link) => link.weekRef === activeWeekNum);
  }, [links, linkFilter, activeWeekNum]);

  const handleAddLinkSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!linkTitle.trim() || !linkUrl.trim()) return;
    onAddLink({
      title: linkTitle,
      url: linkUrl,
      type: linkType,
      weekRef: activeWeekNum,
      notes: linkNotes,
    });
    setLinkTitle('');
    setLinkUrl('');
    setLinkNotes('');
    setShowAddLink(false);
  };

  const beginEditLink = (link: VaultLink) => {
    setEditingLinkId(link.id);
    setEditTitle(link.title);
    setEditUrl(link.url);
    setEditNotes(link.notes);
  };

  const saveEditLink = (id: string) => {
    if (!editTitle.trim() || !editUrl.trim()) return;
    onUpdateLink(id, {
      title: editTitle,
      url: editUrl,
      notes: editNotes,
    });
    setEditingLinkId(null);
  };

  const insertStudyTemplate = () => {
    const template = activeWeekMeta
      ? `\n\n## Exegesis & Primary Text Notes\n- Passage / Text:\n- Historical & Literary Context:\n- Key Theological Claim:\n\n## Tradition Lens Notes\n- Catholic / Orthodox:\n- Reformed / Wesleyan / Pentecostal:\n\n## Draft for ${activeWeekMeta.output}\n`
      : `\n\n## Research Question\n- \n\n## Primary Sources & Citations\n- \n\n## Synthesis\n- \n`;
    onUpdateNote(activeNoteKey, currentNoteContent + template);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="flex flex-col gap-3 border-b border-[#D5DCE4] pb-6 dark:border-[#26303F] sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs text-[#526071] dark:text-[#94A3B8]">
            12 Weekly Notebooks · General Research Tab · {links.length} Saved Links
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-[#12161C] dark:text-[#E8EDF4] sm:text-4xl">
            Research Vault &amp; Notes
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={insertStudyTemplate}
            className="inline-flex h-10 items-center rounded-md border border-[#D5DCE4] bg-white px-3.5 text-xs font-medium text-[#12161C] transition-colors hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4] dark:hover:bg-[#1E2734] whitespace-nowrap shrink-0"
          >
            Insert Study Outline
          </button>
          <button
            type="button"
            onClick={() => onSendDraftToTutor(activeWeekNum, currentNoteContent)}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-[#1B3B5A] px-4 text-xs font-medium text-white transition-colors hover:bg-[#142D45] dark:bg-[#3B6EA5] dark:hover:bg-[#2F5B8B] whitespace-nowrap shrink-0"
          >
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
            <span>Review Draft in AI Tutor</span>
          </button>
        </div>
      </header>

      {/* Main Split Workspace: Notebook Selector + Editor */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Notebook Tabs Rail */}
        <aside className="lg:col-span-3">
          {/* Mobile dropdown */}
          <div className="lg:hidden">
            <label htmlFor="vault-note-select" className="block text-xs font-medium text-[#526071] dark:text-[#94A3B8]">
              Active Notebook
            </label>
            <select
              id="vault-note-select"
              value={activeNoteKey}
              onChange={(e) => onSelectNoteKey(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-md border border-[#D5DCE4] bg-white px-3 text-sm text-[#12161C] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4]"
            >
              <option value="general">General Research Notes</option>
              {CURRICULUM.map((w) => (
                <option key={w.week} value={`week-${w.week}`}>
                  Week {String(w.week).padStart(2, '0')} — {w.title}
                </option>
              ))}
            </select>
          </div>

          {/* Desktop vertical notebook list */}
          <nav
            aria-label="Research notebooks"
            className="hidden overflow-hidden rounded-lg border border-[#D5DCE4] bg-white dark:border-[#26303F] dark:bg-[#11161E] lg:block"
          >
            <div className="border-b border-[#D5DCE4] bg-[#F3F5F8] px-4 py-3 text-xs font-semibold text-[#526071] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#94A3B8]">
              Notebooks
            </div>
            <div className="divide-y divide-[#D5DCE4] dark:divide-[#26303F]">
              <button
                type="button"
                onClick={() => onSelectNoteKey('general')}
                className={`flex w-full items-center justify-between px-4 py-3 text-left text-xs transition-colors ${
                  activeNoteKey === 'general'
                    ? 'bg-[#1B3B5A] font-semibold text-white dark:bg-[#3B6EA5]'
                    : 'text-[#12161C] hover:bg-[#F3F5F8] dark:text-[#E8EDF4] dark:hover:bg-[#151B24]'
                }`}
              >
                <span className="truncate">General Research Notes</span>
              </button>

              {CURRICULUM.map((week) => {
                const key = `week-${week.week}`;
                const selected = activeNoteKey === key;
                return (
                  <button
                    key={week.week}
                    type="button"
                    onClick={() => onSelectNoteKey(key)}
                    className={`flex w-full items-baseline gap-2.5 px-4 py-2.5 text-left text-xs transition-colors ${
                      selected
                        ? 'bg-[#1B3B5A] font-semibold text-white dark:bg-[#3B6EA5]'
                        : 'text-[#12161C] hover:bg-[#F3F5F8] dark:text-[#E8EDF4] dark:hover:bg-[#151B24]'
                    }`}
                  >
                    <span
                      className={`font-mono shrink-0 ${
                        selected
                          ? 'text-white/85'
                          : 'text-[#526071] dark:text-[#94A3B8]'
                      }`}
                    >
                      W{String(week.week).padStart(2, '0')}
                    </span>
                    <span className="truncate">{week.title}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        </aside>

        {/* Right Editor Pane */}
        <section className="flex flex-col rounded-lg border border-[#D5DCE4] bg-white dark:border-[#26303F] dark:bg-[#11161E] lg:col-span-9">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D5DCE4] bg-[#F3F5F8] px-5 py-4 dark:border-[#26303F] dark:bg-[#151B24]">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                {activeWeekMeta
                  ? `Week ${String(activeWeekMeta.week).padStart(2, '0')} — ${activeWeekMeta.title}`
                  : 'General Research Notes'}
              </h2>
              {activeWeekMeta && (
                <p className="mt-0.5 text-xs text-[#526071] dark:text-[#94A3B8]">
                  Target Output: {activeWeekMeta.output}
                </p>
              )}
            </div>
            <div className="flex items-center gap-3 font-mono text-xs tabular-nums text-[#526071] dark:text-[#94A3B8]">
              <span>{wordCount} words</span>
              <span aria-hidden="true">·</span>
              <span>Auto-saved</span>
            </div>
          </div>

          <label htmlFor="vault-editor-textarea" className="sr-only">
            Study notes editor
          </label>
          <textarea
            id="vault-editor-textarea"
            value={currentNoteContent}
            onChange={(e) => onUpdateNote(activeNoteKey, e.target.value)}
            rows={18}
            placeholder="Write exegesis observations, reading reflections, lexical studies, or draft your weekly output here…"
            className="min-h-[380px] w-full flex-1 resize-y bg-transparent p-5 font-sans text-sm leading-relaxed text-[#12161C] placeholder:text-[#7A8797] focus:outline-none dark:text-[#E8EDF4] dark:placeholder:text-[#68798E] sm:p-6"
          />
        </section>
      </div>

      {/* Saved Links, Lectures & Study Notebooks */}
      <section
        aria-labelledby="saved-links-heading"
        className="rounded-lg border border-[#D5DCE4] bg-white p-6 dark:border-[#26303F] dark:bg-[#11161E]"
      >
        <div className="flex flex-col gap-3 border-b border-[#D5DCE4] pb-5 dark:border-[#26303F] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              id="saved-links-heading"
              className="font-serif text-xl font-semibold text-[#12161C] dark:text-[#E8EDF4]"
            >
              External Notebooks, Lectures &amp; Reference Links
            </h2>
            <p className="mt-0.5 text-xs text-[#526071] dark:text-[#94A3B8]">
              Organize YouTube seminary lectures, primary-source archives, and external study notebooks
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-md border border-[#D5DCE4] bg-[#F3F5F8] p-1 dark:border-[#26303F] dark:bg-[#151B24]">
              <button
                type="button"
                onClick={() => setLinkFilter('all')}
                className={`h-8 rounded px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  linkFilter === 'all'
                    ? 'bg-white text-[#12161C] dark:bg-[#1E2734] dark:text-[#E8EDF4]'
                    : 'text-[#526071] dark:text-[#94A3B8]'
                }`}
              >
                All Links ({links.length})
              </button>
              <button
                type="button"
                onClick={() => setLinkFilter('matching')}
                className={`h-8 rounded px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  linkFilter === 'matching'
                    ? 'bg-white text-[#12161C] dark:bg-[#1E2734] dark:text-[#E8EDF4]'
                    : 'text-[#526071] dark:text-[#94A3B8]'
                }`}
              >
                {typeof activeWeekNum === 'number'
                  ? `Week ${activeWeekNum} Only`
                  : 'General Only'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowAddLink((prev) => !prev)}
              className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#1B3B5A] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#142D45] dark:bg-[#3B6EA5] whitespace-nowrap shrink-0"
            >
              {showAddLink ? (
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{showAddLink ? 'Close' : 'Add Link'}</span>
            </button>
          </div>
        </div>

        {/* Add Link Form */}
        {showAddLink && (
          <form
            onSubmit={handleAddLinkSubmit}
            className="mt-5 rounded-md border border-[#D5DCE4] bg-[#F3F5F8] p-5 dark:border-[#26303F] dark:bg-[#151B24]"
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="link-title"
                  className="block text-xs font-medium text-[#12161C] dark:text-[#E8EDF4]"
                >
                  Title *
                </label>
                <input
                  id="link-title"
                  type="text"
                  required
                  value={linkTitle}
                  onChange={(e) => setLinkTitle(e.target.value)}
                  placeholder="e.g., N.T. Wright Lecture on Romans 3"
                  className="mt-1.5 h-10 w-full rounded-md border border-[#D5DCE4] bg-white px-3 text-sm text-[#12161C] focus:border-[#1B3B5A] focus:outline-none dark:border-[#26303F] dark:bg-[#11161E] dark:text-[#E8EDF4]"
                />
              </div>
              <div>
                <label
                  htmlFor="link-url"
                  className="block text-xs font-medium text-[#12161C] dark:text-[#E8EDF4]"
                >
                  URL *
                </label>
                <input
                  id="link-url"
                  type="url"
                  required
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://youtube.com/watch?v=..."
                  className="mt-1.5 h-10 w-full rounded-md border border-[#D5DCE4] bg-white px-3 text-sm text-[#12161C] focus:border-[#1B3B5A] focus:outline-none dark:border-[#26303F] dark:bg-[#11161E] dark:text-[#E8EDF4]"
                />
              </div>
              <div>
                <label
                  htmlFor="link-type"
                  className="block text-xs font-medium text-[#12161C] dark:text-[#E8EDF4]"
                >
                  Resource Type
                </label>
                <select
                  id="link-type"
                  value={linkType}
                  onChange={(e) => setLinkType(e.target.value as VaultLinkType)}
                  className="mt-1.5 h-10 w-full rounded-md border border-[#D5DCE4] bg-white px-3 text-sm text-[#12161C] focus:border-[#1B3B5A] focus:outline-none dark:border-[#26303F] dark:bg-[#11161E] dark:text-[#E8EDF4]"
                >
                  {LINK_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2 lg:col-span-4">
                <label
                  htmlFor="link-notes"
                  className="block text-xs font-medium text-[#12161C] dark:text-[#E8EDF4]"
                >
                  Brief Note (Optional)
                </label>
                <input
                  id="link-notes"
                  type="text"
                  value={linkNotes}
                  onChange={(e) => setLinkNotes(e.target.value)}
                  placeholder="Key timestamps, chapter citation, or why this source matters…"
                  className="mt-1.5 h-10 w-full rounded-md border border-[#D5DCE4] bg-white px-3 text-sm text-[#12161C] focus:border-[#1B3B5A] focus:outline-none dark:border-[#26303F] dark:bg-[#11161E] dark:text-[#E8EDF4]"
                />
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="font-mono text-xs text-[#526071] dark:text-[#94A3B8]">
                Tagged to:{' '}
                {typeof activeWeekNum === 'number'
                  ? `Week ${String(activeWeekNum).padStart(2, '0')}`
                  : 'General Research'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddLink(false)}
                  className="h-9 rounded-md border border-[#D5DCE4] bg-white px-3.5 text-xs font-medium text-[#526071] dark:border-[#26303F] dark:bg-[#11161E] dark:text-[#94A3B8]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 rounded-md bg-[#1B3B5A] px-4 text-xs font-medium text-white hover:bg-[#142D45] dark:bg-[#3B6EA5]"
                >
                  Save Resource
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Saved Links List */}
        {displayedLinks.length === 0 ? (
          <div className="mt-5 rounded-md bg-[#F3F5F8] p-8 text-center dark:bg-[#151B24]">
            <p className="text-sm font-medium text-[#12161C] dark:text-[#E8EDF4]">
              No saved resources for this selection yet.
            </p>
            <p className="mt-1 text-xs text-[#526071] dark:text-[#94A3B8]">
              Add a YouTube lecture, journal article, or external notebook link above.
            </p>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-[#D5DCE4] dark:divide-[#26303F]">
            {displayedLinks.map((link) => {
              const isEditing = editingLinkId === link.id;

              if (isEditing) {
                return (
                  <div key={link.id} className="space-y-3 py-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        aria-label="Edit link title"
                        className="h-9 rounded-md border border-[#D5DCE4] bg-white px-3 text-sm text-[#12161C] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4]"
                      />
                      <input
                        type="url"
                        value={editUrl}
                        onChange={(e) => setEditUrl(e.target.value)}
                        aria-label="Edit link URL"
                        className="h-9 rounded-md border border-[#D5DCE4] bg-white px-3 text-sm text-[#12161C] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4]"
                      />
                    </div>
                    <input
                      type="text"
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      aria-label="Edit link notes"
                      className="h-9 w-full rounded-md border border-[#D5DCE4] bg-white px-3 text-sm text-[#12161C] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4]"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingLinkId(null)}
                        className="h-8 rounded-md border border-[#D5DCE4] px-3 text-xs text-[#526071] dark:border-[#26303F] dark:text-[#94A3B8]"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => saveEditLink(link.id)}
                        className="inline-flex h-8 items-center gap-1 rounded-md bg-[#1B3B5A] px-3 text-xs font-medium text-white dark:bg-[#3B6EA5]"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Save</span>
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={link.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#526071] dark:text-[#94A3B8]">
                      <span className="font-mono font-medium text-[#1B3B5A] dark:text-[#7EB0E3]">
                        {link.type}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">
                        {typeof link.weekRef === 'number'
                          ? `Week ${String(link.weekRef).padStart(2, '0')}`
                          : 'General'}
                      </span>
                    </div>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-[#12161C] underline-offset-4 hover:text-[#1B3B5A] hover:underline dark:text-[#E8EDF4] dark:hover:text-[#7EB0E3]"
                    >
                      <span>{link.title}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                    {link.notes && (
                      <p className="mt-1 text-xs leading-relaxed text-[#526071] dark:text-[#9FB0C4]">
                        {link.notes}
                      </p>
                    )}
                    <p className="mt-1 truncate font-mono text-[11px] text-[#7A8797] dark:text-[#68798E]">
                      {link.url}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => beginEditLink(link)}
                      aria-label={`Edit ${link.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded text-[#526071] transition-colors hover:bg-[#F3F5F8] hover:text-[#12161C] dark:text-[#94A3B8] dark:hover:bg-[#1E2734] dark:hover:text-[#E8EDF4]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteLink(link.id)}
                      aria-label={`Delete ${link.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded text-[#526071] transition-colors hover:bg-[#F3F5F8] hover:text-[#B91C1C] dark:text-[#94A3B8] dark:hover:bg-[#1E2734] dark:hover:text-[#F87171]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
