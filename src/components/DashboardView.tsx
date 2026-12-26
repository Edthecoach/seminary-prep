import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  GraduationCap,
  Plus,
} from 'lucide-react';
import {
  CURRICULUM,
  DISCIPLINES,
  STUDY_RHYTHM_BLOCKS,
  getDisciplineTargetHours,
} from '../data/curriculum';
import { SeminaryStudioState, StudyRhythmState } from '../types/seminary';

interface DashboardViewProps {
  state: SeminaryStudioState;
  onSetCurrentWeek: (week: number) => void;
  onToggleRhythmBlock: (week: number, blockKey: keyof StudyRhythmState, hours: number) => void;
  onAdjustHours: (week: number, delta: number) => void;
  onToggleWeekComplete: (week: number) => void;
  onToggleOutputComplete: (week: number) => void;
  onToggleCheckpoint: (week: number) => void;
  onOpenWeekNotes: (week: number) => void;
  onOpenWeekTutor: (week: number) => void;
  onNavigateSyllabus: () => void;
}

export function DashboardView({
  state,
  onSetCurrentWeek,
  onToggleRhythmBlock,
  onAdjustHours,
  onToggleWeekComplete,
  onToggleOutputComplete,
  onToggleCheckpoint,
  onOpenWeekNotes,
  onOpenWeekTutor,
  onNavigateSyllabus,
}: DashboardViewProps) {
  const activeWeekData =
    CURRICULUM.find((w) => w.week === state.currentWeek) ?? CURRICULUM[0];
  const activeProgress = state.weekProgress[activeWeekData.week];

  // Aggregate KPI metrics
  const weeksCompleted = CURRICULUM.filter(
    (w) => state.weekProgress[w.week]?.completed
  ).length;

  const totalHoursLogged = Math.round(
    CURRICULUM.reduce(
      (sum, w) => sum + (state.weekProgress[w.week]?.hoursLogged ?? 0),
      0
    ) * 10
  ) / 10;

  const totalTargetHours = 84;
  const flashcardsMastered = state.flashcards.filter(
    (c) => c.status === 'mastered'
  ).length;

  const checkpointWeeks = CURRICULUM.filter((w) => Boolean(w.checkpoint));
  const checkpointsPassed = checkpointWeeks.filter(
    (w) => state.weekProgress[w.week]?.checkpointPassed
  ).length;

  // Discipline hours aggregation
  const disciplineTargets = getDisciplineTargetHours();
  const disciplineLogged = DISCIPLINES.reduce<Record<string, number>>((acc, d) => {
    acc[d] = 0;
    return acc;
  }, {});

  for (const w of CURRICULUM) {
    disciplineLogged[w.discipline] =
      Math.round(
        ((disciplineLogged[w.discipline] ?? 0) +
          (state.weekProgress[w.week]?.hoursLogged ?? 0)) *
          10
      ) / 10;
  }

  const rhythmCompletedCount = STUDY_RHYTHM_BLOCKS.filter(
    (block) => activeProgress?.rhythm[block.key]
  ).length;

  const readingsCompletedCount = activeWeekData.readings.filter(
    (r) => activeProgress?.readingsChecked[r.id]
  ).length;

  return (
    <div className="space-y-10">
      {/* Page Header */}
      <header className="flex flex-col gap-3 border-b border-[#D5DCE4] pb-6 dark:border-[#26303F] sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs tracking-wide text-[#526071] dark:text-[#94A3B8]">
            12-Week M.Div. Track · 84 Target Hours · 7.0 hrs/week
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-[#12161C] dark:text-[#E8EDF4] sm:text-4xl">
            Study Dashboard
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onNavigateSyllabus}
            className="inline-flex items-center gap-2 rounded-md border border-[#D5DCE4] bg-white px-4 py-2 text-sm font-medium text-[#12161C] transition-colors hover:bg-[#F3F5F8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5A] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4] dark:hover:bg-[#1E2734] whitespace-nowrap shrink-0"
          >
            <span>View Full Syllabus</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* KPI Strip — Full-width 4-column editorial strip */}
      <section aria-label="Study progress summary">
        <div className="grid grid-cols-2 divide-y divide-[#D5DCE4] rounded-lg border border-[#D5DCE4] bg-[#F3F5F8] dark:divide-[#26303F] dark:border-[#26303F] dark:bg-[#151B24] lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          <div className="p-5">
            <p className="text-xs font-medium text-[#526071] dark:text-[#94A3B8]">
              Weeks Completed
            </p>
            <div className="mt-2 flex items-baseline gap-1.5 font-mono tabular-nums">
              <span className="text-3xl font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                {weeksCompleted}
              </span>
              <span className="text-sm text-[#526071] dark:text-[#94A3B8]">/ 12</span>
            </div>
            <p className="mt-1.5 text-xs text-[#526071] dark:text-[#94A3B8]">
              {Math.round((weeksCompleted / 12) * 100)}% of syllabus finished
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-[#526071] dark:text-[#94A3B8]">
              Hours Logged
            </p>
            <div className="mt-2 flex items-baseline gap-1.5 font-mono tabular-nums">
              <span className="text-3xl font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                {totalHoursLogged.toFixed(1)}
              </span>
              <span className="text-sm text-[#526071] dark:text-[#94A3B8]">
                / {totalTargetHours}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-[#526071] dark:text-[#94A3B8]">
              {Math.min(100, Math.round((totalHoursLogged / totalTargetHours) * 100))}% of 84-hour goal
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-[#526071] dark:text-[#94A3B8]">
              Flashcards Mastered
            </p>
            <div className="mt-2 flex items-baseline gap-1.5 font-mono tabular-nums">
              <span className="text-3xl font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                {flashcardsMastered}
              </span>
              <span className="text-sm text-[#526071] dark:text-[#94A3B8]">
                / {state.flashcards.length}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-[#526071] dark:text-[#94A3B8]">
              {state.flashcards.filter((c) => c.status === 'review').length} flagged for review
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-[#526071] dark:text-[#94A3B8]">
              Checkpoints Passed
            </p>
            <div className="mt-2 flex items-baseline gap-1.5 font-mono tabular-nums">
              <span className="text-3xl font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                {checkpointsPassed}
              </span>
              <span className="text-sm text-[#526071] dark:text-[#94A3B8]">/ 3</span>
            </div>
            <p className="mt-1.5 text-xs text-[#526071] dark:text-[#94A3B8]">
              Weeks 4, 8, and 12 milestones
            </p>
          </div>
        </div>
      </section>

      {/* Dominant Focal Anchor: Current Week Spotlight */}
      <section
        aria-labelledby="current-week-heading"
        className="rounded-lg border border-[#D5DCE4] bg-white p-6 dark:border-[#26303F] dark:bg-[#11161E] sm:p-8"
      >
        <div className="flex flex-col gap-4 border-b border-[#D5DCE4] pb-6 dark:border-[#26303F] md:flex-row md:items-start md:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#526071] dark:text-[#94A3B8]">
              <span className="font-mono font-semibold text-[#1B3B5A] dark:text-[#7EB0E3]">
                Current Focus · Week {String(activeWeekData.week).padStart(2, '0')}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeWeekData.discipline}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {activeProgress?.hoursLogged.toFixed(1) ?? '0.0'} / {activeWeekData.targetHours}.0 hrs
              </span>
            </div>
            <h2
              id="current-week-heading"
              className="mt-2 font-serif text-2xl font-semibold text-[#12161C] dark:text-[#E8EDF4] sm:text-3xl"
            >
              {activeWeekData.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#526071] dark:text-[#9FB0C4]">
              {activeWeekData.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex items-center rounded-md border border-[#D5DCE4] bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#151B24]">
              <button
                type="button"
                onClick={() => onSetCurrentWeek(activeWeekData.week - 1)}
                disabled={activeWeekData.week <= 1}
                aria-label="Previous week"
                className="inline-flex h-10 w-10 items-center justify-center text-[#12161C] transition-colors hover:bg-white disabled:opacity-35 dark:text-[#E8EDF4] dark:hover:bg-[#1E2734]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <label htmlFor="dashboard-week-select" className="sr-only">
                Select active study week
              </label>
              <select
                id="dashboard-week-select"
                value={activeWeekData.week}
                onChange={(e) => onSetCurrentWeek(Number(e.target.value))}
                className="h-10 bg-transparent px-2 font-mono text-xs font-medium text-[#12161C] focus:outline-none dark:text-[#E8EDF4]"
              >
                {CURRICULUM.map((w) => (
                  <option
                    key={w.week}
                    value={w.week}
                    className="bg-white text-[#12161C] dark:bg-[#151B24] dark:text-[#E8EDF4]"
                  >
                    Week {String(w.week).padStart(2, '0')}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => onSetCurrentWeek(activeWeekData.week + 1)}
                disabled={activeWeekData.week >= 12}
                aria-label="Next week"
                className="inline-flex h-10 w-10 items-center justify-center text-[#12161C] transition-colors hover:bg-white disabled:opacity-35 dark:text-[#E8EDF4] dark:hover:bg-[#1E2734]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onToggleWeekComplete(activeWeekData.week)}
              className={`inline-flex h-10 items-center gap-2 rounded-md px-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeProgress?.completed
                  ? 'bg-[#1B3B5A] text-white hover:bg-[#142D45] dark:bg-[#3B6EA5] dark:hover:bg-[#2F5B8B]'
                  : 'border border-[#1B3B5A] text-[#1B3B5A] hover:bg-[#1B3B5A]/5 dark:border-[#7EB0E3] dark:text-[#7EB0E3] dark:hover:bg-[#7EB0E3]/10'
              }`}
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>{activeProgress?.completed ? 'Week Completed' : 'Mark Week Complete'}</span>
            </button>
          </div>
        </div>

        {/* 4-Block Weekly Study Rhythm */}
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex items-baseline justify-between">
              <h3 className="text-sm font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                Weekly Study Rhythm (7.0 hrs)
              </h3>
              <span className="font-mono text-xs tabular-nums text-[#526071] dark:text-[#94A3B8]">
                {rhythmCompletedCount} of 4 blocks completed
              </span>
            </div>

            <div className="mt-3 divide-y divide-[#D5DCE4] rounded-md border border-[#D5DCE4] dark:divide-[#26303F] dark:border-[#26303F]">
              {STUDY_RHYTHM_BLOCKS.map((block) => {
                const checked = Boolean(activeProgress?.rhythm[block.key]);
                return (
                  <label
                    key={block.key}
                    className={`flex cursor-pointer items-start gap-3.5 p-4 transition-colors ${
                      checked
                        ? 'bg-[#F3F5F8] dark:bg-[#151B24]'
                        : 'bg-white hover:bg-[#F3F5F8]/60 dark:bg-[#11161E] dark:hover:bg-[#151B24]/60'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        onToggleRhythmBlock(activeWeekData.week, block.key, block.hours)
                      }
                      className="mt-0.5 h-4 w-4 rounded border-[#D5DCE4] accent-[#1B3B5A] dark:border-[#364457] dark:accent-[#7EB0E3]"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`text-sm font-medium ${
                            checked
                              ? 'text-[#526071] line-through dark:text-[#94A3B8]'
                              : 'text-[#12161C] dark:text-[#E8EDF4]'
                          }`}
                        >
                          {block.label}
                        </span>
                        <span className="font-mono text-xs font-medium tabular-nums text-[#1B3B5A] dark:text-[#7EB0E3] whitespace-nowrap shrink-0">
                          {block.hours.toFixed(1)} hrs
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#526071] dark:text-[#94A3B8]">
                        {block.description}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Right Column: Deliverable, Quick Actions, Manual Hours */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div className="space-y-5">
              <div>
                <h3 className="text-sm font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                  Weekly Deliverable
                </h3>
                <label className="mt-2.5 flex cursor-pointer items-start gap-3 rounded-md border border-[#D5DCE4] bg-[#F3F5F8] p-4 dark:border-[#26303F] dark:bg-[#151B24]">
                  <input
                    type="checkbox"
                    checked={Boolean(activeProgress?.outputCompleted)}
                    onChange={() => onToggleOutputComplete(activeWeekData.week)}
                    className="mt-0.5 h-4 w-4 rounded border-[#D5DCE4] accent-[#1B3B5A] dark:accent-[#7EB0E3]"
                  />
                  <div>
                    <p className="text-sm font-medium text-[#12161C] dark:text-[#E8EDF4]">
                      {activeWeekData.output}
                    </p>
                    <p className="mt-1 font-mono text-xs text-[#526071] dark:text-[#94A3B8]">
                      Readings checked: {readingsCompletedCount} / {activeWeekData.readings.length}
                    </p>
                  </div>
                </label>
              </div>

              {activeWeekData.checkpoint && (
                <div>
                  <h3 className="text-sm font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                    {activeWeekData.checkpoint.title}
                  </h3>
                  <label className="mt-2.5 flex cursor-pointer items-start gap-3 rounded-md border border-[#1B3B5A]/30 bg-[#1B3B5A]/[0.04] p-4 dark:border-[#7EB0E3]/30 dark:bg-[#7EB0E3]/[0.06]">
                    <input
                      type="checkbox"
                      checked={Boolean(activeProgress?.checkpointPassed)}
                      onChange={() => onToggleCheckpoint(activeWeekData.week)}
                      className="mt-0.5 h-4 w-4 rounded border-[#1B3B5A] accent-[#1B3B5A] dark:accent-[#7EB0E3]"
                    />
                    <span className="text-xs leading-relaxed text-[#12161C] dark:text-[#E8EDF4]">
                      {activeWeekData.checkpoint.prompt}
                    </span>
                  </label>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#526071] dark:text-[#94A3B8]">
                    Manual Hour Log (Week {activeWeekData.week})
                  </span>
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#12161C] dark:text-[#E8EDF4]">
                    {activeProgress?.hoursLogged.toFixed(1) ?? '0.0'} hrs
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onAdjustHours(activeWeekData.week, 0.5)}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-md border border-[#D5DCE4] bg-white px-3 text-xs font-medium text-[#12161C] transition-colors hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4] dark:hover:bg-[#1E2734] whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>0.5 hr</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAdjustHours(activeWeekData.week, 1.0)}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-md border border-[#D5DCE4] bg-white px-3 text-xs font-medium text-[#12161C] transition-colors hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4] dark:hover:bg-[#1E2734] whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>1.0 hr</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAdjustHours(activeWeekData.week, -0.5)}
                    disabled={(activeProgress?.hoursLogged ?? 0) <= 0}
                    className="inline-flex h-10 items-center justify-center rounded-md border border-[#D5DCE4] bg-white px-3 font-mono text-xs text-[#526071] transition-colors hover:bg-[#F3F5F8] disabled:opacity-40 dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#94A3B8] dark:hover:bg-[#1E2734] whitespace-nowrap"
                  >
                    -0.5
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-[#D5DCE4] pt-4 dark:border-[#26303F]">
              <button
                type="button"
                onClick={() => onOpenWeekNotes(activeWeekData.week)}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-md bg-[#1B3B5A] px-4 text-sm font-medium text-white transition-colors hover:bg-[#142D45] dark:bg-[#3B6EA5] dark:hover:bg-[#2F5B8B] whitespace-nowrap"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>Open Week Notes</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenWeekTutor(activeWeekData.week)}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-md border border-[#D5DCE4] bg-white px-4 text-sm font-medium text-[#12161C] transition-colors hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4] dark:hover:bg-[#1E2734] whitespace-nowrap"
              >
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                <span>Study with AI Tutor</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Two-Column Section: Discipline Hours Bar Chart + Mastery Checkpoints */}
      <section className="grid gap-8 lg:grid-cols-12">
        {/* Horizontal Bar Chart across 6 Disciplines */}
        <div className="rounded-lg border border-[#D5DCE4] bg-white p-6 dark:border-[#26303F] dark:bg-[#11161E] lg:col-span-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D5DCE4] pb-4 dark:border-[#26303F]">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                Hours by Theological Discipline
              </h2>
              <p className="mt-0.5 text-xs text-[#526071] dark:text-[#94A3B8]">
                Logged study hours compared against the 84-hour M.Div. track allocation
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-[#526071] dark:text-[#94A3B8]">
              {totalHoursLogged.toFixed(1)} / 84.0 hrs
            </span>
          </div>

          <div className="mt-5 space-y-4">
            {DISCIPLINES.map((discipline) => {
              const target = disciplineTargets[discipline];
              const logged = disciplineLogged[discipline] ?? 0;
              const pct = target > 0 ? Math.min(100, Math.round((logged / target) * 100)) : 0;

              return (
                <div key={discipline} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-4 text-sm">
                    <span className="font-medium text-[#12161C] dark:text-[#E8EDF4]">
                      {discipline}
                    </span>
                    <div className="flex items-baseline gap-3 font-mono text-xs tabular-nums text-[#526071] dark:text-[#94A3B8]">
                      <span>
                        <strong className="font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                          {logged.toFixed(1)}
                        </strong>{' '}
                        / {target}.0 hrs
                      </span>
                      <span className="w-9 text-right">{pct}%</span>
                    </div>
                  </div>
                  <div
                    className="h-2.5 w-full overflow-hidden rounded-sm bg-[#F3F5F8] dark:bg-[#1C2430]"
                    role="progressbar"
                    aria-label={`${discipline} hours progress`}
                    aria-valuenow={logged}
                    aria-valuemin={0}
                    aria-valuemax={target}
                  >
                    <div
                      className="h-full rounded-sm bg-[#1B3B5A] transition-all duration-200 dark:bg-[#6B9BD2]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mastery Checkpoints Ledger */}
        <div className="rounded-lg border border-[#D5DCE4] bg-white p-6 dark:border-[#26303F] dark:bg-[#11161E] lg:col-span-5">
          <div className="border-b border-[#D5DCE4] pb-4 dark:border-[#26303F]">
            <h2 className="font-serif text-xl font-semibold text-[#12161C] dark:text-[#E8EDF4]">
              Mastery Checkpoints
            </h2>
            <p className="mt-0.5 text-xs text-[#526071] dark:text-[#94A3B8]">
              Three cumulative oral and written benchmarks across the 12 weeks
            </p>
          </div>

          <div className="mt-4 divide-y divide-[#D5DCE4] dark:divide-[#26303F]">
            {checkpointWeeks.map((week) => {
              const passed = Boolean(state.weekProgress[week.week]?.checkpointPassed);
              return (
                <div key={week.week} className="py-4 first:pt-1 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={passed}
                        onChange={() => onToggleCheckpoint(week.week)}
                        className="mt-0.5 h-4 w-4 rounded border-[#D5DCE4] accent-[#1B3B5A] dark:accent-[#7EB0E3]"
                      />
                      <div>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono font-medium text-[#1B3B5A] dark:text-[#7EB0E3]">
                            Week {String(week.week).padStart(2, '0')}
                          </span>
                          <span aria-hidden="true" className="text-[#526071]">
                            ·
                          </span>
                          <span className="font-medium text-[#12161C] dark:text-[#E8EDF4]">
                            {week.checkpoint?.title}
                          </span>
                        </div>
                        <p
                          className={`mt-1.5 text-xs leading-relaxed ${
                            passed
                              ? 'text-[#526071] line-through dark:text-[#7F91A8]'
                              : 'text-[#526071] dark:text-[#9FB0C4]'
                          }`}
                        >
                          {week.checkpoint?.prompt}
                        </p>
                      </div>
                    </label>
                    <button
                      type="button"
                      onClick={() => onSetCurrentWeek(week.week)}
                      aria-label={`Focus Week ${week.week}`}
                      title={`Switch dashboard focus to Week ${week.week}`}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#526071] transition-colors hover:bg-[#F3F5F8] hover:text-[#12161C] dark:text-[#94A3B8] dark:hover:bg-[#1C2430] dark:hover:text-[#E8EDF4]"
                    >
                      <BookOpen className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
