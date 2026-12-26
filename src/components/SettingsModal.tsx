import { ChangeEvent, useRef, useState } from 'react';
import {
  Check,
  Download,
  Moon,
  RotateCcw,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import { SeminaryStudioState } from '../types/seminary';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: SeminaryStudioState;
  onToggleTheme: () => void;
  onImportJson: (raw: string) => { ok: boolean; error?: string };
  onResetAll: () => void;
}

export function SettingsModal({
  isOpen,
  onClose,
  state,
  onToggleTheme,
  onImportJson,
  onResetAll,
}: SettingsModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  if (!isOpen) return null;

  const handleExport = () => {
    try {
      const json = JSON.stringify(state, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const dateStr = new Date().toISOString().slice(0, 10);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `seminary-studio-backup-${dateStr}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      setFeedback({
        type: 'success',
        text: `Exported seminary-studio-backup-${dateStr}.json successfully.`,
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Unable to export backup JSON in this browser.',
      });
    }
  };

  const handleFileSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = onImportJson(text);
      if (result.ok) {
        setFeedback({
          type: 'success',
          text: `Restored backup from "${file.name}" — notes, hours, flashcards, and progress updated.`,
        });
      } else {
        setFeedback({
          type: 'error',
          text: result.error || 'Import failed.',
        });
      }
    } catch {
      setFeedback({
        type: 'error',
        text: 'Could not read the selected file.',
      });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleConfirmReset = () => {
    onResetAll();
    setConfirmingReset(false);
    setFeedback({
      type: 'success',
      text: 'Workspace restored to default 12-week curriculum, starter flashcards, and empty progress.',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-lg border border-[#D5DCE4] bg-white p-6 shadow-xl dark:border-[#26303F] dark:bg-[#11161E]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#D5DCE4] pb-4 dark:border-[#26303F]">
          <div>
            <h2
              id="settings-modal-title"
              className="font-serif text-2xl font-semibold text-[#12161C] dark:text-[#E8EDF4]"
            >
              Settings &amp; Backup
            </h2>
            <p className="mt-0.5 text-xs text-[#526071] dark:text-[#94A3B8]">
              All study progress saves automatically to local browser storage.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#526071] transition-colors hover:bg-[#F3F5F8] hover:text-[#12161C] dark:text-[#94A3B8] dark:hover:bg-[#1E2734] dark:hover:text-[#E8EDF4]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-6">
          {/* Theme toggle */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                Appearance
              </h3>
              <p className="text-xs text-[#526071] dark:text-[#94A3B8]">
                Switch between crisp white journal light mode and deep slate dark mode.
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-[#D5DCE4] bg-[#F3F5F8] px-3.5 text-xs font-medium text-[#12161C] transition-colors hover:bg-white dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4] dark:hover:bg-[#1E2734] whitespace-nowrap shrink-0"
            >
              {state.theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4" aria-hidden="true" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4" aria-hidden="true" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>

          {/* Export / Import Backup */}
          <div className="border-t border-[#D5DCE4] pt-5 dark:border-[#26303F]">
            <h3 className="text-sm font-semibold text-[#12161C] dark:text-[#E8EDF4]">
              JSON Backup &amp; Restore
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#526071] dark:text-[#94A3B8]">
              Download a full snapshot of your weekly notes, logged hours, reading checklists, custom flashcards, and Research Vault links, or restore from a previous export.
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#1B3B5A] px-4 text-xs font-medium text-white transition-colors hover:bg-[#142D45] dark:bg-[#3B6EA5] dark:hover:bg-[#2F5B8B] whitespace-nowrap"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Export JSON Backup</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-[#D5DCE4] bg-white px-4 text-xs font-medium text-[#12161C] transition-colors hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4] dark:hover:bg-[#1E2734] whitespace-nowrap"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>Import JSON Backup</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileSelected}
                className="hidden"
              />
            </div>

            {feedback && (
              <div
                role="status"
                className={`mt-3 flex items-start gap-2 rounded-md border px-3.5 py-2.5 text-xs leading-relaxed ${
                  feedback.type === 'success'
                    ? 'border-[#166534]/30 bg-[#166534]/[0.06] text-[#166534] dark:border-[#4ADE80]/30 dark:bg-[#4ADE80]/10 dark:text-[#86EFAC]'
                    : 'border-[#B91C1C]/30 bg-[#B91C1C]/[0.06] text-[#991B1B] dark:border-[#F87171]/30 dark:bg-[#F87171]/10 dark:text-[#FCA5A5]'
                }`}
              >
                {feedback.type === 'success' && (
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}
          </div>

          {/* Reset Section */}
          <div className="border-t border-[#D5DCE4] pt-5 dark:border-[#26303F]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                  Reset Study Progress
                </h3>
                <p className="text-xs text-[#526071] dark:text-[#94A3B8]">
                  Clears logged hours, custom cards, and notes back to initial defaults.
                </p>
              </div>
              {!confirmingReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmingReset(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#B91C1C]/35 bg-white px-3 text-xs font-medium text-[#B91C1C] transition-colors hover:bg-[#B91C1C]/[0.06] dark:border-[#F87171]/35 dark:bg-[#151B24] dark:text-[#F87171] whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset Data</span>
                </button>
              ) : (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    className="h-9 rounded-md border border-[#D5DCE4] px-3 text-xs font-medium text-[#526071] dark:border-[#26303F] dark:text-[#94A3B8]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmReset}
                    className="h-9 rounded-md bg-[#B91C1C] px-3 text-xs font-medium text-white hover:bg-[#991B1B]"
                  >
                    Confirm Reset
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
