import { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Columns2,
  FileText,
  GraduationCap,
  Plus,
  Search,
} from 'lucide-react';
import { CURRICULUM, DISCIPLINES } from '../data/curriculum';
import { Discipline, SeminaryStudioState } from '../types/seminary';

interface SyllabusViewProps {
  state: SeminaryStudioState;
  onSetCurrentWeek: (week: number) => void;
  onToggleReading: (week: number, readingId: string) => void;
  onAdjustHours: (week: number, delta: number) => void;
  onToggleWeekComplete: (week: number) => void;
  onToggleOutputComplete: (week: number) => void;
  onToggleCheckpoint: (week: number) => void;
  onOpenWeekNotes: (week: number) => void;
  onOpenWeekTutor: (week: number) => void;
  onOpenSermonPrep?: () => void;
}

type DisciplineFilter = 'All' | Discipline;

const FILTER_LABELS: { value: DisciplineFilter; label: string }[] = [
  { value: 'All', label: 'All' },
  { value: 'Biblical Studies', label: 'Biblical Studies' },
  { value: 'Biblical Languages', label: 'Languages' },
  { value: 'Systematic Theology', label: 'Systematic Theology' },
  { value: 'Church History', label: 'Church History' },
  { value: 'Practical Theology', label: 'Practical Theology' },
  { value: 'Ethics & Capstone', label: 'Ethics' },
];

export function SyllabusView({
  state,
  onSetCurrentWeek,
  onToggleReading,
  onAdjustHours,
  onToggleWeekComplete,
  onToggleOutputComplete,
  onToggleCheckpoint,
  onOpenWeekNotes,
  onOpenWeekTutor,
  onOpenSermonPrep,
}: SyllabusViewProps) {
  const [selectedDiscipline, setSelectedDiscipline] = useState<DisciplineFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedWeeks, setExpandedWeeks] = useState<Record<number, boolean>>(() => ({
    [state.currentWeek]: true,
  }));

  const filteredWeeks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return CURRICULUM.filter((week) => {
      if (selectedDiscipline !== 'All' && week.discipline !== selectedDiscipline) {
        return false;
      }
      if (!query) return true;
      const haystack = [
        `week ${week.week}`,
        week.title,
        week.discipline,
        week.summary,
        week.output,
        ...week.topics,
        ...week.keyTerms,
        ...week.readings.map((r) => r.label),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [selectedDiscipline, searchQuery]);

  const toggleExpand = (week: number) => {
    setExpandedWeeks((prev) => ({ ...prev, [week]: !prev[week] }));
  };

  const expandAllVisible = () => {
    const next: Record<number, boolean> = { ...expandedWeeks };
    for (const w of filteredWeeks) next[w.week] = true;
    setExpandedWeeks(next);
  };

  const collapseAllVisible = () => {
    const next: Record<number, boolean> = { ...expandedWeeks };
    for (const w of filteredWeeks) next[w.week] = false;
    setExpandedWeeks(next);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="flex flex-col gap-3 border-b border-[#D5DCE4] pb-6 dark:border-[#26303F] sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs text-[#526071] dark:text-[#94A3B8]">
            {DISCIPLINES.length} Disciplines · 12 Weeks · 84 Study Hours
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-[#12161C] dark:text-[#E8EDF4] sm:text-4xl">
            12-Week Syllabus
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={expandAllVisible}
            className="h-9 rounded-md border border-[#D5DCE4] bg-white px-3 text-xs font-medium text-[#12161C] transition-colors hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4] dark:hover:bg-[#1E2734] whitespace-nowrap shrink-0"
          >
            Expand All
          </button>
          <button
            type="button"
            onClick={collapseAllVisible}
            className="h-9 rounded-md border border-[#D5DCE4] bg-white px-3 text-xs font-medium text-[#12161C] transition-colors hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4] dark:hover:bg-[#1E2734] whitespace-nowrap shrink-0"
          >
            Collapse All
          </button>
        </div>
      </header>

      {/* Filter Bar & Search */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Filter syllabus by theological discipline"
        >
          {FILTER_LABELS.map((item) => {
            const active = selectedDiscipline === item.value;
            return (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedDiscipline(item.value)}
                className={`h-9 rounded-md px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#1B3B5A] text-white dark:bg-[#3B6EA5]'
                    : 'border border-[#D5DCE4] bg-white text-[#526071] hover:bg-[#F3F5F8] hover:text-[#12161C] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#94A3B8] dark:hover:bg-[#1E2734] dark:hover:text-[#E8EDF4]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#526071] dark:text-[#94A3B8]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search readings, terms, topics…"
            aria-label="Search syllabus"
            className="h-10 w-full rounded-md border border-[#D5DCE4] bg-white pl-9 pr-3 text-sm text-[#12161C] placeholder:text-[#7A8797] focus:border-[#1B3B5A] focus:outline-none dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4] dark:placeholder:text-[#68798E] dark:focus:border-[#7EB0E3]"
          />
        </div>
      </div>

      {/* Syllabus Week List */}
      {filteredWeeks.length === 0 ? (
        <div className="rounded-lg border border-[#D5DCE4] bg-[#F3F5F8] p-10 text-center dark:border-[#26303F] dark:bg-[#151B24]">
          <p className="font-serif text-lg font-medium text-[#12161C] dark:text-[#E8EDF4]">
            No curriculum weeks match your current filter.
          </p>
          <p className="mt-1 text-sm text-[#526071] dark:text-[#94A3B8]">
            Try clearing your search term or viewing all six disciplines.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedDiscipline('All');
              setSearchQuery('');
            }}
            className="mt-4 inline-flex h-10 items-center rounded-md bg-[#1B3B5A] px-4 text-sm font-medium text-white hover:bg-[#142D45] dark:bg-[#3B6EA5]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredWeeks.map((week) => {
            const wp = state.weekProgress[week.week];
            const isExpanded = Boolean(expandedWeeks[week.week]);
            const isCurrent = state.currentWeek === week.week;
            const checkedReadings = week.readings.filter(
              (r) => wp?.readingsChecked[r.id]
            ).length;

            return (
              <article
                key={week.week}
                className={`rounded-lg border transition-colors ${
                  isCurrent
                    ? 'border-[#1B3B5A]/55 bg-white dark:border-[#7EB0E3]/50 dark:bg-[#11161E]'
                    : 'border-[#D5DCE4] bg-white dark:border-[#26303F] dark:bg-[#11161E]'
                }`}
              >
                {/* Collapsible Summary Row */}
                <button
                  type="button"
                  onClick={() => toggleExpand(week.week)}
                  aria-expanded={isExpanded}
                  className="flex w-full items-start justify-between gap-4 p-5 text-left transition-colors hover:bg-[#F3F5F8]/60 dark:hover:bg-[#151B24]/60 sm:items-center sm:p-6"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#526071] dark:text-[#94A3B8]">
                      <span className="font-mono font-semibold text-[#1B3B5A] dark:text-[#7EB0E3]">
                        Week {String(week.week).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{week.discipline}</span>
                      {isCurrent && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-[#1B3B5A] dark:text-[#7EB0E3]">
                            Active Focus
                          </span>
                        </>
                      )}
                      {week.checkpoint && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-[#12161C] dark:text-[#E8EDF4]">
                            {week.checkpoint.title}
                          </span>
                        </>
                      )}
                    </div>
                    <h2 className="mt-1 font-serif text-xl font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                      {week.title}
                    </h2>
                  </div>

                  <div className="flex items-center gap-5 shrink-0">
                    <div className="hidden text-right sm:block">
                      <p className="font-mono text-xs font-semibold tabular-nums text-[#12161C] dark:text-[#E8EDF4]">
                        {(wp?.hoursLogged ?? 0).toFixed(1)} / {week.targetHours}.0 hrs
                      </p>
                      <p className="mt-0.5 text-xs text-[#526071] dark:text-[#94A3B8]">
                        {wp?.completed
                          ? 'Completed'
                          : `${checkedReadings}/${week.readings.length} readings`}
                      </p>
                    </div>
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#D5DCE4] text-[#526071] dark:border-[#26303F] dark:text-[#94A3B8]">
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                  </div>
                </button>

                {/* Expanded Detail Content */}
                {isExpanded && (
                  <div className="border-t border-[#D5DCE4] px-5 pb-6 pt-5 dark:border-[#26303F] sm:px-6">
                    <p className="max-w-3xl text-sm leading-relaxed text-[#526071] dark:text-[#9FB0C4]">
                      {week.summary}
                    </p>

                    <div className="mt-6 grid gap-8 lg:grid-cols-12">
                      {/* Left: Topics & Key Terms */}
                      <div className="space-y-5 lg:col-span-6">
                        <div>
                          <h3 className="text-xs font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                            Core Topics
                          </h3>
                          <ul className="mt-2.5 space-y-2 text-sm text-[#12161C] dark:text-[#D9E2EC]">
                            {week.topics.map((topic) => (
                              <li key={topic} className="flex items-start gap-2.5">
                                <span
                                  aria-hidden="true"
                                  className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#1B3B5A] dark:bg-[#7EB0E3]"
                                />
                                <span className="leading-relaxed">{topic}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="border-t border-[#D5DCE4] pt-4 dark:border-[#26303F]">
                          <h3 className="text-xs font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                            Key Terms
                          </h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-[#526071] dark:text-[#9FB0C4]">
                            {week.keyTerms.join(' · ')}
                          </p>
                        </div>
                      </div>

                      {/* Right: Readings Checkboxes & Weekly Output */}
                      <div className="space-y-5 lg:col-span-6">
                        <div>
                          <div className="flex items-baseline justify-between">
                            <h3 className="text-xs font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                              Primary Readings & Texts
                            </h3>
                            <span className="font-mono text-xs tabular-nums text-[#526071] dark:text-[#94A3B8]">
                              {checkedReadings} / {week.readings.length} checked
                            </span>
                          </div>
                          <div className="mt-2.5 divide-y divide-[#D5DCE4] rounded-md border border-[#D5DCE4] dark:divide-[#26303F] dark:border-[#26303F]">
                            {week.readings.map((reading) => {
                              const checked = Boolean(wp?.readingsChecked[reading.id]);
                              return (
                                <label
                                  key={reading.id}
                                  className="flex cursor-pointer items-start gap-3 px-3.5 py-2.5 text-sm transition-colors hover:bg-[#F3F5F8]/70 dark:hover:bg-[#151B24]"
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => onToggleReading(week.week, reading.id)}
                                    className="mt-0.5 h-4 w-4 rounded border-[#D5DCE4] accent-[#1B3B5A] dark:accent-[#7EB0E3]"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <span
                                      className={
                                        checked
                                          ? 'text-[#526071] line-through dark:text-[#7F91A8]'
                                          : 'text-[#12161C] dark:text-[#E8EDF4]'
                                      }
                                    >
                                      {reading.label}
                                    </span>
                                    <span className="ml-2 font-mono text-[11px] text-[#526071] dark:text-[#94A3B8]">
                                      / {reading.type}
                                    </span>
                                  </div>
                                </label>
                              );
                            })}
                          </div>
                        </div>

                        <div className="space-y-3">
                          <label className="flex cursor-pointer items-start gap-3 rounded-md border border-[#D5DCE4] bg-[#F3F5F8] p-3.5 dark:border-[#26303F] dark:bg-[#151B24]">
                            <input
                              type="checkbox"
                              checked={Boolean(wp?.outputCompleted)}
                              onChange={() => onToggleOutputComplete(week.week)}
                              className="mt-0.5 h-4 w-4 rounded border-[#D5DCE4] accent-[#1B3B5A] dark:accent-[#7EB0E3]"
                            />
                            <div className="text-sm">
                              <span className="block text-xs font-medium text-[#526071] dark:text-[#94A3B8]">
                                Weekly Output
                              </span>
                              <span className="font-medium text-[#12161C] dark:text-[#E8EDF4]">
                                {week.output}
                              </span>
                            </div>
                          </label>

                          {week.checkpoint && (
                            <label className="flex cursor-pointer items-start gap-3 rounded-md border border-[#1B3B5A]/30 bg-[#1B3B5A]/[0.04] p-3.5 dark:border-[#7EB0E3]/30 dark:bg-[#7EB0E3]/[0.06]">
                              <input
                                type="checkbox"
                                checked={Boolean(wp?.checkpointPassed)}
                                onChange={() => onToggleCheckpoint(week.week)}
                                className="mt-0.5 h-4 w-4 rounded border-[#1B3B5A] accent-[#1B3B5A] dark:accent-[#7EB0E3]"
                              />
                              <div className="text-sm">
                                <span className="block font-mono text-xs font-medium text-[#1B3B5A] dark:text-[#7EB0E3]">
                                  {week.checkpoint.title}
                                </span>
                                <span className="text-xs leading-relaxed text-[#12161C] dark:text-[#E8EDF4]">
                                  {week.checkpoint.prompt}
                                </span>
                              </div>
                            </label>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Interactive Action Footer */}
                    <div className="mt-6 flex flex-col gap-3 border-t border-[#D5DCE4] pt-5 dark:border-[#26303F] xl:flex-row xl:items-center xl:justify-between">
                      {/* Hour Logger */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold tabular-nums text-[#12161C] dark:text-[#E8EDF4]">
                          Logged: {(wp?.hoursLogged ?? 0).toFixed(1)} / {week.targetHours}.0 hrs
                        </span>
                        <button
                          type="button"
                          onClick={() => onAdjustHours(week.week, 0.5)}
                          className="inline-flex h-9 items-center gap-1 rounded-md border border-[#D5DCE4] bg-white px-3 font-mono text-xs font-medium text-[#12161C] transition-colors hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4] dark:hover:bg-[#1E2734] whitespace-nowrap shrink-0"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>0.5 hr</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onAdjustHours(week.week, 1.0)}
                          className="inline-flex h-9 items-center gap-1 rounded-md border border-[#D5DCE4] bg-white px-3 font-mono text-xs font-medium text-[#12161C] transition-colors hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4] dark:hover:bg-[#1E2734] whitespace-nowrap shrink-0"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>1.0 hr</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onAdjustHours(week.week, -0.5)}
                          disabled={(wp?.hoursLogged ?? 0) <= 0}
                          className="inline-flex h-9 items-center rounded-md border border-[#D5DCE4] bg-white px-2.5 font-mono text-xs text-[#526071] transition-colors hover:bg-[#F3F5F8] disabled:opacity-40 dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#94A3B8] dark:hover:bg-[#1E2734] whitespace-nowrap shrink-0"
                        >
                          -0.5
                        </button>
                      </div>

                      {/* Navigation & Completion Controls */}
                      <div className="flex flex-wrap items-center gap-2">
                        {!isCurrent && (
                          <button
                            type="button"
                            onClick={() => onSetCurrentWeek(week.week)}
                            className="inline-flex h-9 items-center rounded-md border border-[#D5DCE4] bg-white px-3 text-xs font-medium text-[#526071] transition-colors hover:bg-[#F3F5F8] hover:text-[#12161C] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#94A3B8] dark:hover:bg-[#1E2734] dark:hover:text-[#E8EDF4] whitespace-nowrap shrink-0"
                          >
                            Set Current Week
                          </button>
                        )}
                        {week.week === 10 && onOpenSermonPrep && (
                          <button
                            type="button"
                            onClick={onOpenSermonPrep}
                            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#1B3B5A]/40 bg-[#1B3B5A]/[0.06] px-3 text-xs font-medium text-[#1B3B5A] transition-colors hover:bg-[#1B3B5A]/12 dark:border-[#7EB0E3]/40 dark:bg-[#7EB0E3]/10 dark:text-[#7EB0E3] whitespace-nowrap shrink-0"
                          >
                            <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Open Sermon Prep</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onOpenWeekNotes(week.week)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#D5DCE4] bg-white px-3 text-xs font-medium text-[#12161C] transition-colors hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4] dark:hover:bg-[#1E2734] whitespace-nowrap shrink-0"
                        >
                          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Week Notes</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenWeekTutor(week.week)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#D5DCE4] bg-white px-3 text-xs font-medium text-[#12161C] transition-colors hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4] dark:hover:bg-[#1E2734] whitespace-nowrap shrink-0"
                        >
                          <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>AI Tutor</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleWeekComplete(week.week)}
                          className={`inline-flex h-9 items-center gap-1.5 rounded-md px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            wp?.completed
                              ? 'bg-[#1B3B5A] text-white hover:bg-[#142D45] dark:bg-[#3B6EA5] dark:hover:bg-[#2F5B8B]'
                              : 'border border-[#1B3B5A] text-[#1B3B5A] hover:bg-[#1B3B5A]/5 dark:border-[#7EB0E3] dark:text-[#7EB0E3] dark:hover:bg-[#7EB0E3]/10'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{wp?.completed ? 'Completed' : 'Mark Week Complete'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
