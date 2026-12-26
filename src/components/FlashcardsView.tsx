import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  RotateCw,
  Shuffle,
  Trash2,
  X,
} from 'lucide-react';
import {
  Flashcard,
  FlashcardCategory,
  FlashcardStatus,
} from '../types/seminary';

interface FlashcardsViewProps {
  flashcards: Flashcard[];
  onSetStatus: (id: string, status: FlashcardStatus) => void;
  onAddCard: (payload: {
    category: FlashcardCategory;
    front: string;
    subtitle?: string;
    back: string;
    reference: string;
  }) => void;
  onDeleteCard: (id: string) => void;
}

const CATEGORIES: ('All' | FlashcardCategory)[] = [
  'All',
  'Biblical Languages',
  'Theological Terms',
  'Church History',
];

const STATUS_FILTERS: { value: 'all' | FlashcardStatus; label: string }[] = [
  { value: 'all', label: 'All Statuses' },
  { value: 'review', label: 'Needs Review' },
  { value: 'new', label: 'Unstudied' },
  { value: 'mastered', label: 'Mastered' },
];

export function FlashcardsView({
  flashcards,
  onSetStatus,
  onAddCard,
  onDeleteCard,
}: FlashcardsViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | FlashcardCategory>('All');
  const [selectedStatus, setSelectedStatus] = useState<'all' | FlashcardStatus>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // New card form fields
  const [newCategory, setNewCategory] = useState<FlashcardCategory>('Theological Terms');
  const [newFront, setNewFront] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newBack, setNewBack] = useState('');
  const [newReference, setNewReference] = useState('');

  const filteredDeck = useMemo(() => {
    const base = flashcards.filter((card) => {
      if (selectedCategory !== 'All' && card.category !== selectedCategory) {
        return false;
      }
      if (selectedStatus !== 'all' && card.status !== selectedStatus) {
        return false;
      }
      return true;
    });

    if (!shuffledOrder) return base;
    const rank = new Map(shuffledOrder.map((id, idx) => [id, idx]));
    return [...base].sort(
      (a, b) => (rank.get(a.id) ?? 9999) - (rank.get(b.id) ?? 9999)
    );
  }, [flashcards, selectedCategory, selectedStatus, shuffledOrder]);

  // Keep currentIndex within bounds when deck changes
  useEffect(() => {
    if (filteredDeck.length === 0) {
      setCurrentIndex(0);
      setIsFlipped(false);
    } else if (currentIndex >= filteredDeck.length) {
      setCurrentIndex(0);
      setIsFlipped(false);
    }
  }, [filteredDeck.length, currentIndex]);

  const activeCard = filteredDeck[currentIndex] ?? null;

  const totalMastered = flashcards.filter((c) => c.status === 'mastered').length;
  const totalReview = flashcards.filter((c) => c.status === 'review').length;
  const masteryPct =
    flashcards.length > 0 ? Math.round((totalMastered / flashcards.length) * 100) : 0;

  const goPrev = () => {
    if (filteredDeck.length === 0) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + filteredDeck.length) % filteredDeck.length);
  };

  const goNext = () => {
    if (filteredDeck.length === 0) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % filteredDeck.length);
  };

  const handleGrade = (status: FlashcardStatus) => {
    if (!activeCard) return;
    onSetStatus(activeCard.id, status);
    setIsFlipped(false);
    if (filteredDeck.length > 1) {
      setCurrentIndex((prev) => (prev + 1) % filteredDeck.length);
    }
  };

  const handleShuffle = () => {
    const ids = flashcards.map((c) => c.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setShuffledOrder(ids);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newFront.trim() || !newBack.trim()) return;
    onAddCard({
      category: newCategory,
      front: newFront,
      subtitle: newSubtitle,
      back: newBack,
      reference: newReference,
    });
    setNewFront('');
    setNewSubtitle('');
    setNewBack('');
    setNewReference('');
    setShowAddForm(false);
    setSelectedCategory('All');
    setSelectedStatus('all');
    setShuffledOrder(null);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="flex flex-col gap-3 border-b border-[#D5DCE4] pb-6 dark:border-[#26303F] sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs text-[#526071] dark:text-[#94A3B8]">
            Active Recall · {flashcards.length} Cards · {totalMastered} Mastered · {totalReview} Needs Review
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-[#12161C] dark:text-[#E8EDF4] sm:text-4xl">
            Flashcards
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-[#D5DCE4] bg-white px-3.5 text-xs font-medium text-[#12161C] transition-colors hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4] dark:hover:bg-[#1E2734] whitespace-nowrap shrink-0"
          >
            <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Shuffle Deck</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-[#1B3B5A] px-4 text-xs font-medium text-white transition-colors hover:bg-[#142D45] dark:bg-[#3B6EA5] dark:hover:bg-[#2F5B8B] whitespace-nowrap shrink-0"
          >
            {showAddForm ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Plus className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{showAddForm ? 'Close Form' : 'Add Custom Card'}</span>
          </button>
        </div>
      </header>

      {/* Mastery Progress Bar */}
      <section aria-label="Deck mastery progress" className="space-y-2">
        <div className="flex items-baseline justify-between text-xs">
          <span className="font-medium text-[#12161C] dark:text-[#E8EDF4]">
            Overall Deck Mastery
          </span>
          <span className="font-mono tabular-nums text-[#526071] dark:text-[#94A3B8]">
            {totalMastered} / {flashcards.length} mastered ({masteryPct}%)
          </span>
        </div>
        <div
          className="h-2 w-full overflow-hidden rounded-sm bg-[#F3F5F8] dark:bg-[#1C2430]"
          role="progressbar"
          aria-valuenow={totalMastered}
          aria-valuemin={0}
          aria-valuemax={flashcards.length}
        >
          <div
            className="h-full bg-[#1B3B5A] transition-all duration-200 dark:bg-[#6B9BD2]"
            style={{ width: `${masteryPct}%` }}
          />
        </div>
      </section>

      {/* Add Custom Card Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="rounded-lg border border-[#D5DCE4] bg-[#F3F5F8] p-6 dark:border-[#26303F] dark:bg-[#151B24]"
        >
          <h2 className="font-serif text-xl font-semibold text-[#12161C] dark:text-[#E8EDF4]">
            Create Custom Flashcard
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="fc-category"
                className="block text-xs font-medium text-[#12161C] dark:text-[#E8EDF4]"
              >
                Category
              </label>
              <select
                id="fc-category"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as FlashcardCategory)}
                className="mt-1.5 h-10 w-full rounded-md border border-[#D5DCE4] bg-white px-3 text-sm text-[#12161C] focus:border-[#1B3B5A] focus:outline-none dark:border-[#26303F] dark:bg-[#11161E] dark:text-[#E8EDF4]"
              >
                <option value="Biblical Languages">Biblical Languages</option>
                <option value="Theological Terms">Theological Terms</option>
                <option value="Church History">Church History</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="fc-reference"
                className="block text-xs font-medium text-[#12161C] dark:text-[#E8EDF4]"
              >
                Scripture / Historical Reference
              </label>
              <input
                id="fc-reference"
                type="text"
                value={newReference}
                onChange={(e) => setNewReference(e.target.value)}
                placeholder="e.g., Romans 3:21–26 or Council of Chalcedon"
                className="mt-1.5 h-10 w-full rounded-md border border-[#D5DCE4] bg-white px-3 text-sm text-[#12161C] focus:border-[#1B3B5A] focus:outline-none dark:border-[#26303F] dark:bg-[#11161E] dark:text-[#E8EDF4]"
              />
            </div>
            <div>
              <label
                htmlFor="fc-front"
                className="block text-xs font-medium text-[#12161C] dark:text-[#E8EDF4]"
              >
                Term or Date (Front) *
              </label>
              <input
                id="fc-front"
                type="text"
                required
                value={newFront}
                onChange={(e) => setNewFront(e.target.value)}
                placeholder="e.g., perichoresis or Edict of Milan"
                className="mt-1.5 h-10 w-full rounded-md border border-[#D5DCE4] bg-white px-3 text-sm text-[#12161C] focus:border-[#1B3B5A] focus:outline-none dark:border-[#26303F] dark:bg-[#11161E] dark:text-[#E8EDF4]"
              />
            </div>
            <div>
              <label
                htmlFor="fc-subtitle"
                className="block text-xs font-medium text-[#12161C] dark:text-[#E8EDF4]"
              >
                Script / Year Subtitle (Optional)
              </label>
              <input
                id="fc-subtitle"
                type="text"
                value={newSubtitle}
                onChange={(e) => setNewSubtitle(e.target.value)}
                placeholder="e.g., Greek · περιχώρησις or 313 AD"
                className="mt-1.5 h-10 w-full rounded-md border border-[#D5DCE4] bg-white px-3 text-sm text-[#12161C] focus:border-[#1B3B5A] focus:outline-none dark:border-[#26303F] dark:bg-[#11161E] dark:text-[#E8EDF4]"
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="fc-back"
                className="block text-xs font-medium text-[#12161C] dark:text-[#E8EDF4]"
              >
                Definition &amp; Significance (Back) *
              </label>
              <textarea
                id="fc-back"
                required
                rows={3}
                value={newBack}
                onChange={(e) => setNewBack(e.target.value)}
                placeholder="Write a concise, clear theological definition or historical explanation..."
                className="mt-1.5 w-full rounded-md border border-[#D5DCE4] bg-white p-3 text-sm text-[#12161C] focus:border-[#1B3B5A] focus:outline-none dark:border-[#26303F] dark:bg-[#11161E] dark:text-[#E8EDF4]"
              />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="h-10 rounded-md border border-[#D5DCE4] bg-white px-4 text-sm font-medium text-[#526071] hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#11161E] dark:text-[#94A3B8]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 rounded-md bg-[#1B3B5A] px-5 text-sm font-medium text-white hover:bg-[#142D45] dark:bg-[#3B6EA5]"
            >
              Save Card
            </button>
          </div>
        </form>
      )}

      {/* Deck Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Flashcard category">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedCategory(category);
                  setCurrentIndex(0);
                  setIsFlipped(false);
                }}
                className={`h-9 rounded-md px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#1B3B5A] text-white dark:bg-[#3B6EA5]'
                    : 'border border-[#D5DCE4] bg-white text-[#526071] hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#94A3B8]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="fc-status-filter" className="text-xs text-[#526071] dark:text-[#94A3B8]">
            Status:
          </label>
          <select
            id="fc-status-filter"
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value as 'all' | FlashcardStatus);
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            className="h-9 rounded-md border border-[#D5DCE4] bg-white px-3 text-xs font-medium text-[#12161C] focus:border-[#1B3B5A] focus:outline-none dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4]"
          >
            {STATUS_FILTERS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Interactive Flip Card Stage */}
      {activeCard ? (
        <section aria-label="Active flashcard stage" className="mx-auto max-w-3xl space-y-5">
          <div className="flex items-center justify-between text-xs text-[#526071] dark:text-[#94A3B8]">
            <span className="font-mono tabular-nums">
              Card {currentIndex + 1} of {filteredDeck.length}
            </span>
            <span>
              {activeCard.category} ·{' '}
              <strong className="font-medium text-[#12161C] dark:text-[#E8EDF4]">
                {activeCard.status === 'mastered'
                  ? 'Mastered'
                  : activeCard.status === 'review'
                  ? 'Needs Review'
                  : 'Unstudied'}
              </strong>
            </span>
          </div>

          {/* 3D Flip Card */}
          <div className="perspective-1000">
            <button
              type="button"
              onClick={() => setIsFlipped((prev) => !prev)}
              aria-label={isFlipped ? 'Show card front' : 'Flip card to reveal answer'}
              className="group relative block h-80 w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B5A] sm:h-[340px]"
            >
              <div
                className={`preserve-3d relative h-full w-full transition-transform duration-300 ${
                  isFlipped ? 'rotate-y-180' : ''
                }`}
              >
                {/* Front Face */}
                <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-lg border border-[#D5DCE4] bg-white p-8 dark:border-[#26303F] dark:bg-[#11161E]">
                  <div className="flex items-center justify-between text-xs text-[#526071] dark:text-[#94A3B8]">
                    <span>{activeCard.category}</span>
                    <span className="font-mono">Front · Click to reveal</span>
                  </div>

                  <div className="my-auto text-center">
                    <h2 className="font-serif text-3xl font-semibold text-[#12161C] dark:text-[#E8EDF4] sm:text-4xl">
                      {activeCard.front}
                    </h2>
                    {activeCard.subtitle && (
                      <p className="mt-3 font-mono text-sm text-[#1B3B5A] dark:text-[#7EB0E3]">
                        {activeCard.subtitle}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-center gap-1.5 text-xs text-[#526071] dark:text-[#94A3B8]">
                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Flip for definition &amp; reference</span>
                  </div>
                </div>

                {/* Back Face */}
                <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-lg border border-[#1B3B5A]/45 bg-[#F3F5F8] p-8 dark:border-[#7EB0E3]/45 dark:bg-[#151B24]">
                  <div className="flex items-center justify-between text-xs text-[#526071] dark:text-[#94A3B8]">
                    <span className="font-medium text-[#12161C] dark:text-[#E8EDF4]">
                      {activeCard.front}
                    </span>
                    <span className="font-mono">Definition</span>
                  </div>

                  <div className="my-auto space-y-4">
                    <p className="text-base leading-relaxed text-[#12161C] dark:text-[#E8EDF4] sm:text-lg">
                      {activeCard.back}
                    </p>
                    <p className="font-mono text-xs text-[#1B3B5A] dark:text-[#7EB0E3]">
                      Reference: {activeCard.reference}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#526071] dark:text-[#94A3B8]">
                    <span>Grade your recall below</span>
                    <span className="font-mono">Click to flip back</span>
                  </div>
                </div>
              </div>
            </button>
          </div>

          {/* Controls & Recall Buttons */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[#D5DCE4] bg-white px-3.5 text-xs font-medium text-[#12161C] transition-colors hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4] dark:hover:bg-[#1E2734] whitespace-nowrap shrink-0"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={() => setIsFlipped((prev) => !prev)}
                className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[#D5DCE4] bg-white px-3.5 text-xs font-medium text-[#12161C] transition-colors hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4] dark:hover:bg-[#1E2734] whitespace-nowrap shrink-0"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Flip Card</span>
              </button>
              <button
                type="button"
                onClick={goNext}
                className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[#D5DCE4] bg-white px-3.5 text-xs font-medium text-[#12161C] transition-colors hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4] dark:hover:bg-[#1E2734] whitespace-nowrap shrink-0"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleGrade('review')}
                className="inline-flex h-10 flex-1 items-center justify-center rounded-md border border-[#B45309]/40 bg-[#B45309]/[0.06] px-4 text-xs font-semibold text-[#92400E] transition-colors hover:bg-[#B45309]/12 dark:border-[#F59E0B]/40 dark:bg-[#F59E0B]/10 dark:text-[#FBBF24] sm:flex-none whitespace-nowrap shrink-0"
              >
                Needs Review
              </button>
              <button
                type="button"
                onClick={() => handleGrade('mastered')}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-md bg-[#1B3B5A] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#142D45] dark:bg-[#3B6EA5] dark:hover:bg-[#2F5B8B] sm:flex-none whitespace-nowrap shrink-0"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mastered</span>
              </button>
            </div>
          </div>
        </section>
      ) : (
        <div className="rounded-lg border border-[#D5DCE4] bg-[#F3F5F8] p-10 text-center dark:border-[#26303F] dark:bg-[#151B24]">
          <p className="font-serif text-lg font-medium text-[#12161C] dark:text-[#E8EDF4]">
            No flashcards in this filtered view.
          </p>
          <p className="mt-1 text-sm text-[#526071] dark:text-[#94A3B8]">
            Switch status or category filters to continue practicing, or add a new card.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSelectedStatus('all');
            }}
            className="mt-4 inline-flex h-10 items-center rounded-md bg-[#1B3B5A] px-4 text-sm font-medium text-white hover:bg-[#142D45] dark:bg-[#3B6EA5]"
          >
            Show All Cards
          </button>
        </div>
      )}

      {/* Full Deck Index Table */}
      <section aria-labelledby="deck-index-heading" className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2
            id="deck-index-heading"
            className="font-serif text-xl font-semibold text-[#12161C] dark:text-[#E8EDF4]"
          >
            Deck Index ({filteredDeck.length})
          </h2>
          <span className="text-xs text-[#526071] dark:text-[#94A3B8]">
            Select any row to jump directly to that card
          </span>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[#D5DCE4] bg-white dark:border-[#26303F] dark:bg-[#11161E]">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#D5DCE4] bg-[#F3F5F8] text-xs font-semibold text-[#526071] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#94A3B8]">
                <th className="px-4 py-3">Term / Date</th>
                <th className="px-4 py-3">Category</th>
                <th className="hidden px-4 py-3 md:table-cell">Reference</th>
                <th className="px-4 py-3">Status</th>
                <th className="w-14 px-4 py-3 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D5DCE4] dark:divide-[#26303F]">
              {filteredDeck.map((card, idx) => {
                const isSelected = activeCard?.id === card.id;
                return (
                  <tr
                    key={card.id}
                    className={`transition-colors ${
                      isSelected
                        ? 'bg-[#1B3B5A]/[0.06] dark:bg-[#7EB0E3]/[0.09]'
                        : 'hover:bg-[#F3F5F8]/60 dark:hover:bg-[#151B24]/60'
                    }`}
                  >
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentIndex(idx);
                          setIsFlipped(false);
                        }}
                        className="text-left font-medium text-[#12161C] hover:text-[#1B3B5A] dark:text-[#E8EDF4] dark:hover:text-[#7EB0E3]"
                      >
                        <span>{card.front}</span>
                        {card.subtitle && (
                          <span className="ml-2 font-mono text-xs font-normal text-[#526071] dark:text-[#94A3B8]">
                            {card.subtitle}
                          </span>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#526071] dark:text-[#94A3B8]">
                      {card.category}
                    </td>
                    <td className="hidden px-4 py-3 font-mono text-xs text-[#526071] dark:text-[#94A3B8] md:table-cell">
                      {card.reference}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium">
                      {card.status === 'mastered' ? (
                        <span className="text-[#166534] dark:text-[#4ADE80]">Mastered</span>
                      ) : card.status === 'review' ? (
                        <span className="text-[#92400E] dark:text-[#FBBF24]">Needs Review</span>
                      ) : (
                        <span className="text-[#526071] dark:text-[#94A3B8]">Unstudied</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteCard(card.id)}
                        aria-label={`Delete flashcard ${card.front}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-[#526071] transition-colors hover:bg-[#F3F5F8] hover:text-[#B91C1C] dark:text-[#94A3B8] dark:hover:bg-[#1E2734] dark:hover:text-[#F87171]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
