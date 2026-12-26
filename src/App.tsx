import { useState } from 'react';
import {
  BookOpen,
  Columns2,
  FileText,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Menu,
  Moon,
  Scale,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { AiTutorView } from './components/AiTutorView';
import { DashboardView } from './components/DashboardView';
import { DoctrineCompareView } from './components/DoctrineCompareView';
import { FlashcardsView } from './components/FlashcardsView';
import { ResearchVaultView } from './components/ResearchVaultView';
import { SermonPrepView } from './components/SermonPrepView';
import { SettingsModal } from './components/SettingsModal';
import { SyllabusView } from './components/SyllabusView';
import { CURRICULUM } from './data/curriculum';
import { useSeminaryState } from './hooks/useSeminaryState';
import { NavView } from './types/seminary';

const NAV_ITEMS: { id: NavView; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'syllabus', label: '12-Week Syllabus', icon: BookOpen },
  { id: 'doctrines', label: 'Doctrine Compare', icon: Scale },
  { id: 'flashcards', label: 'Flashcards', icon: Layers },
  { id: 'vault', label: 'Research Vault', icon: FileText },
  { id: 'sermon', label: 'Sermon Prep', icon: Columns2 },
  { id: 'tutor', label: 'AI Tutor', icon: GraduationCap },
];

export default function App() {
  const {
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
  } = useSeminaryState();

  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Cross-view contextual routing state
  const [activeNoteKey, setActiveNoteKey] = useState<string>(
    `week-${state.currentWeek}`
  );
  const [tutorWeek, setTutorWeek] = useState<number | 'general'>(state.currentWeek);
  const [tutorDraft, setTutorDraft] = useState<string>('');

  const totalHoursLogged =
    Math.round(
      CURRICULUM.reduce(
        (sum, w) => sum + (state.weekProgress[w.week]?.hoursLogged ?? 0),
        0
      ) * 10
    ) / 10;

  const handleNavigate = (view: NavView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenWeekNotes = (week: number) => {
    setActiveNoteKey(`week-${week}`);
    handleNavigate('vault');
  };

  const handleOpenWeekTutor = (week: number) => {
    setTutorWeek(week);
    handleNavigate('tutor');
  };

  const handleSendDraftToTutor = (week: number | 'general', draftText: string) => {
    setTutorWeek(week);
    setTutorDraft(draftText);
    handleNavigate('tutor');
  };

  const handleAppendTutorToNote = (noteKey: string, textToAppend: string) => {
    const existing = state.notes[noteKey] ?? '';
    updateNote(noteKey, existing + textToAppend);
  };

  return (
    <div className="min-h-screen bg-white text-[#12161C] dark:bg-[#0D1117] dark:text-[#E8EDF4]">
      {/* Mobile Header Bar (compact <= 56px, well within 15% mobile cap) */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#D5DCE4] bg-white/95 px-4 backdrop-blur-xs dark:border-[#26303F] dark:bg-[#0D1117]/95 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#12161C] hover:bg-[#F3F5F8] dark:text-[#E8EDF4] dark:hover:bg-[#151B24]"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => handleNavigate('dashboard')}
          className="font-serif text-lg font-semibold tracking-tight text-[#12161C] dark:text-[#E8EDF4] whitespace-nowrap shrink-0"
        >
          Seminary Studio
        </button>

        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          aria-label="Open settings and backup"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#526071] hover:bg-[#F3F5F8] hover:text-[#12161C] dark:text-[#94A3B8] dark:hover:bg-[#151B24] dark:hover:text-[#E8EDF4]"
        >
          <Settings className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Mobile Sidebar Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/45 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Fixed Left Sidebar Navigation */}
      <aside
        aria-label="Primary navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#D5DCE4] bg-[#F3F5F8] transition-transform duration-200 dark:border-[#26303F] dark:bg-[#11161E] lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-[#D5DCE4] px-6 dark:border-[#26303F]">
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="font-serif text-xl font-semibold tracking-tight text-[#12161C] dark:text-[#E8EDF4] whitespace-nowrap shrink-0"
          >
            Seminary Studio
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#526071] hover:bg-white hover:text-[#12161C] dark:text-[#94A3B8] dark:hover:bg-[#1C2430] lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 px-3 py-5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#1B3B5A] text-white dark:bg-[#3B6EA5]'
                    : 'text-[#526071] hover:bg-white hover:text-[#12161C] dark:text-[#9FB0C4] dark:hover:bg-[#1A222E] dark:hover:text-[#E8EDF4]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Quiet Study Progress Summary & Utility Controls */}
        <div className="border-t border-[#D5DCE4] p-4 dark:border-[#26303F]">
          <div className="mb-3 flex items-baseline justify-between px-1 font-mono text-xs tabular-nums text-[#526071] dark:text-[#94A3B8]">
            <span>Week {String(state.currentWeek).padStart(2, '0')} Focus</span>
            <span>{totalHoursLogged.toFixed(1)} / 84h</span>
          </div>
          <div className="mb-4 h-1.5 w-full overflow-hidden rounded-sm bg-[#D5DCE4] dark:bg-[#26303F]">
            <div
              className="h-full bg-[#1B3B5A] transition-all duration-200 dark:bg-[#6B9BD2]"
              style={{ width: `${Math.min(100, Math.round((totalHoursLogged / 84) * 100))}%` }}
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
              }
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-md border border-[#D5DCE4] bg-white px-3 text-xs font-medium text-[#12161C] transition-colors hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4] dark:hover:bg-[#1E2734] whitespace-nowrap"
            >
              {state.theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Dark</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-md border border-[#D5DCE4] bg-white px-3 text-xs font-medium text-[#12161C] transition-colors hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4] dark:hover:bg-[#1E2734] whitespace-nowrap"
            >
              <Settings className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Settings</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="lg:pl-64">
        <div
          className={`mx-auto px-5 py-8 sm:px-8 sm:py-10 lg:px-10 ${
            activeView === 'sermon' ? 'max-w-[1400px]' : 'max-w-[1160px]'
          }`}
        >
          {activeView === 'dashboard' && (
            <DashboardView
              state={state}
              onSetCurrentWeek={setCurrentWeek}
              onToggleRhythmBlock={toggleRhythmBlock}
              onAdjustHours={adjustHours}
              onToggleWeekComplete={toggleWeekComplete}
              onToggleOutputComplete={toggleOutputComplete}
              onToggleCheckpoint={toggleCheckpoint}
              onOpenWeekNotes={handleOpenWeekNotes}
              onOpenWeekTutor={handleOpenWeekTutor}
              onNavigateSyllabus={() => handleNavigate('syllabus')}
            />
          )}

          {activeView === 'syllabus' && (
            <SyllabusView
              state={state}
              onSetCurrentWeek={setCurrentWeek}
              onToggleReading={toggleReading}
              onAdjustHours={adjustHours}
              onToggleWeekComplete={toggleWeekComplete}
              onToggleOutputComplete={toggleOutputComplete}
              onToggleCheckpoint={toggleCheckpoint}
              onOpenWeekNotes={handleOpenWeekNotes}
              onOpenWeekTutor={handleOpenWeekTutor}
              onOpenSermonPrep={() => handleNavigate('sermon')}
            />
          )}

          {activeView === 'doctrines' && <DoctrineCompareView />}

          {activeView === 'flashcards' && (
            <FlashcardsView
              flashcards={state.flashcards}
              onSetStatus={setFlashcardStatus}
              onAddCard={addFlashcard}
              onDeleteCard={deleteFlashcard}
            />
          )}

          {activeView === 'vault' && (
            <ResearchVaultView
              notes={state.notes}
              links={state.links}
              activeNoteKey={activeNoteKey}
              onSelectNoteKey={setActiveNoteKey}
              onUpdateNote={updateNote}
              onAddLink={addVaultLink}
              onUpdateLink={updateVaultLink}
              onDeleteLink={deleteVaultLink}
              onSendDraftToTutor={handleSendDraftToTutor}
            />
          )}

          {activeView === 'sermon' && (
            <SermonPrepView
              sermons={state.sermons}
              onCreateSermon={createSermon}
              onUpdateSermon={updateSermon}
              onDeleteSermon={deleteSermon}
              onSendToTutor={(draft) => handleSendDraftToTutor(10, draft)}
            />
          )}

          {activeView === 'tutor' && (
            <AiTutorView
              selectedWeek={tutorWeek}
              onSelectWeek={setTutorWeek}
              draftText={tutorDraft}
              onChangeDraftText={setTutorDraft}
              notes={state.notes}
              history={state.tutorHistory}
              onAppendMessages={appendTutorMessages}
              onClearHistory={clearTutorHistory}
              onAppendToNote={handleAppendTutorToNote}
            />
          )}
        </div>
      </main>

      {/* Settings & Backup Modal */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        state={state}
        onToggleTheme={toggleTheme}
        onImportJson={importStateJson}
        onResetAll={resetAllData}
      />
    </div>
  );
}
