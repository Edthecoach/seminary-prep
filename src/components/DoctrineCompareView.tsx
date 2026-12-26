import { useState } from 'react';
import { Check, Eye, EyeOff } from 'lucide-react';
import {
  CHRISTOLOGY_PASSAGES,
  DOCTRINE_MATRIX,
  TRADITIONS,
} from '../data/doctrines';
import { TraditionKey } from '../types/seminary';

type ChristologyLens = 'split' | 'high' | 'low';
type MatrixViewMode = 'matrix' | 'focused';

export function DoctrineCompareView() {
  const [visibleTraditions, setVisibleTraditions] = useState<TraditionKey[]>([
    'catholic',
    'orthodox',
    'reformed',
    'wesleyan',
    'pentecostal',
  ]);
  const [matrixMode, setMatrixMode] = useState<MatrixViewMode>('matrix');
  const [focusedDoctrineId, setFocusedDoctrineId] = useState<string>(
    DOCTRINE_MATRIX[0].id
  );
  const [christologyLens, setChristologyLens] = useState<ChristologyLens>('split');
  const [showSynthesisNotes, setShowSynthesisNotes] = useState<boolean>(true);

  const toggleTradition = (key: TraditionKey) => {
    setVisibleTraditions((prev) => {
      if (prev.includes(key)) {
        if (prev.length <= 1) return prev;
        return prev.filter((item) => item !== key);
      }
      return TRADITIONS.map((t) => t.key).filter(
        (t) => prev.includes(t) || t === key
      );
    });
  };

  const activeTraditions = TRADITIONS.filter((t) =>
    visibleTraditions.includes(t.key)
  );
  const focusedDoctrine =
    DOCTRINE_MATRIX.find((d) => d.id === focusedDoctrineId) ?? DOCTRINE_MATRIX[0];

  const highPassages = CHRISTOLOGY_PASSAGES.filter((p) => p.pole === 'high');
  const lowPassages = CHRISTOLOGY_PASSAGES.filter((p) => p.pole === 'low');

  return (
    <div className="space-y-12">
      {/* Header */}
      <header className="flex flex-col gap-3 border-b border-[#D5DCE4] pb-6 dark:border-[#26303F] sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs text-[#526071] dark:text-[#94A3B8]">
            Tradition Lens · 5 Christian Traditions · 6 Core Doctrines
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-[#12161C] dark:text-[#E8EDF4] sm:text-4xl">
            Doctrine Compare
          </h1>
        </div>

        {/* View mode toggle */}
        <div
          className="inline-flex rounded-md border border-[#D5DCE4] bg-[#F3F5F8] p-1 dark:border-[#26303F] dark:bg-[#151B24]"
          role="tablist"
          aria-label="Comparison layout mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={matrixMode === 'matrix'}
            onClick={() => setMatrixMode('matrix')}
            className={`h-8 rounded px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              matrixMode === 'matrix'
                ? 'bg-white text-[#12161C] shadow-xs dark:bg-[#1E2734] dark:text-[#E8EDF4]'
                : 'text-[#526071] hover:text-[#12161C] dark:text-[#94A3B8] dark:hover:text-[#E8EDF4]'
            }`}
          >
            Full Matrix
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={matrixMode === 'focused'}
            onClick={() => setMatrixMode('focused')}
            className={`h-8 rounded px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              matrixMode === 'focused'
                ? 'bg-white text-[#12161C] shadow-xs dark:bg-[#1E2734] dark:text-[#E8EDF4]'
                : 'text-[#526071] hover:text-[#12161C] dark:text-[#94A3B8] dark:hover:text-[#E8EDF4]'
            }`}
          >
            Single Doctrine Focus
          </button>
        </div>
      </header>

      {/* Tradition Filter Toggles */}
      <section aria-label="Comparative Theology Matrix" className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-medium text-[#526071] dark:text-[#94A3B8]">
              Traditions:
            </span>
            {TRADITIONS.map((tradition) => {
              const selected = visibleTraditions.includes(tradition.key);
              return (
                <button
                  key={tradition.key}
                  type="button"
                  onClick={() => toggleTradition(tradition.key)}
                  aria-pressed={selected}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    selected
                      ? 'bg-[#1B3B5A] text-white dark:bg-[#3B6EA5]'
                      : 'border border-[#D5DCE4] bg-white text-[#526071] hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#94A3B8] dark:hover:bg-[#1E2734]'
                  }`}
                >
                  {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{tradition.label}</span>
                </button>
              );
            })}
          </div>
          {visibleTraditions.length < TRADITIONS.length && (
            <button
              type="button"
              onClick={() => setVisibleTraditions(TRADITIONS.map((t) => t.key))}
              className="self-start text-xs font-medium text-[#1B3B5A] underline underline-offset-4 hover:text-[#142D45] dark:text-[#7EB0E3] sm:self-auto whitespace-nowrap shrink-0"
            >
              Show All 5 Traditions
            </button>
          )}
        </div>

        {matrixMode === 'matrix' ? (
          <div className="overflow-x-auto rounded-lg border border-[#D5DCE4] bg-white dark:border-[#26303F] dark:bg-[#11161E]">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#D5DCE4] bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#151B24]">
                  <th className="w-44 px-5 py-4 text-xs font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                    Doctrine
                  </th>
                  {activeTraditions.map((tradition) => (
                    <th
                      key={tradition.key}
                      className="border-l border-[#D5DCE4] px-4 py-4 align-top dark:border-[#26303F]"
                    >
                      <div className="text-xs font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                        {tradition.label}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] font-normal text-[#526071] dark:text-[#94A3B8]">
                        {tradition.era}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D5DCE4] dark:divide-[#26303F]">
                {DOCTRINE_MATRIX.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-[#F3F5F8]/40 dark:hover:bg-[#151B24]/50"
                  >
                    <th
                      scope="row"
                      className="px-5 py-4 align-top font-normal"
                    >
                      <div className="font-serif text-base font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                        {row.doctrine}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#526071] dark:text-[#94A3B8]">
                        {row.guidingQuestion}
                      </p>
                    </th>
                    {activeTraditions.map((tradition) => (
                      <td
                        key={tradition.key}
                        className="border-l border-[#D5DCE4] px-4 py-4 align-top text-xs leading-relaxed text-[#12161C] dark:border-[#26303F] dark:text-[#D9E2EC]"
                      >
                        {row.traditions[tradition.key]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Doctrine selector tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              {DOCTRINE_MATRIX.map((row) => {
                const active = row.id === focusedDoctrine.id;
                return (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => setFocusedDoctrineId(row.id)}
                    className={`h-9 rounded-md px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#1B3B5A] text-white dark:bg-[#3B6EA5]'
                        : 'border border-[#D5DCE4] bg-white text-[#526071] hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#94A3B8]'
                    }`}
                  >
                    {row.doctrine}
                  </button>
                );
              })}
            </div>

            <div className="rounded-lg border border-[#D5DCE4] bg-white p-6 dark:border-[#26303F] dark:bg-[#11161E]">
              <h2 className="font-serif text-2xl font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                {focusedDoctrine.doctrine}
              </h2>
              <p className="mt-1 text-sm text-[#526071] dark:text-[#94A3B8]">
                {focusedDoctrine.guidingQuestion}
              </p>

              <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {activeTraditions.map((tradition) => (
                  <div
                    key={tradition.key}
                    className="border-t border-[#D5DCE4] pt-4 dark:border-[#26303F]"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                        {tradition.label}
                      </h3>
                      <span className="font-mono text-[11px] text-[#526071] dark:text-[#94A3B8]">
                        {tradition.era}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#526071] dark:text-[#B5C3D4]">
                      {focusedDoctrine.traditions[tradition.key]}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* High vs. Low Christology Biblical Passage Toggle */}
      <section
        aria-labelledby="christology-heading"
        className="rounded-lg border border-[#D5DCE4] bg-white p-6 dark:border-[#26303F] dark:bg-[#11161E] sm:p-8"
      >
        <div className="flex flex-col gap-4 border-b border-[#D5DCE4] pb-6 dark:border-[#26303F] lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-[#1B3B5A] dark:text-[#7EB0E3]">
              Week 5 &amp; Week 6 Synthesis Tool · Chalcedonian Tension
            </p>
            <h2
              id="christology-heading"
              className="mt-1 font-serif text-2xl font-semibold text-[#12161C] dark:text-[#E8EDF4]"
            >
              High (“From Above”) vs. Low (“From Below”) Christology
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#526071] dark:text-[#9FB0C4]">
              Compare New Testament texts starting from the eternal pre-existent Logos with passages anchored in the concrete earthly life, growth, and obedience of Jesus of Nazareth.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div
              className="inline-flex rounded-md border border-[#D5DCE4] bg-[#F3F5F8] p-1 dark:border-[#26303F] dark:bg-[#151B24]"
              role="tablist"
              aria-label="Christology passage view"
            >
              {(
                [
                  { id: 'split', label: 'Side-by-Side' },
                  { id: 'high', label: 'High Only' },
                  { id: 'low', label: 'Low Only' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={christologyLens === tab.id}
                  onClick={() => setChristologyLens(tab.id)}
                  className={`h-8 rounded px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    christologyLens === tab.id
                      ? 'bg-white text-[#12161C] shadow-xs dark:bg-[#1E2734] dark:text-[#E8EDF4]'
                      : 'text-[#526071] hover:text-[#12161C] dark:text-[#94A3B8] dark:hover:text-[#E8EDF4]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowSynthesisNotes((prev) => !prev)}
              className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[#D5DCE4] bg-white px-3 text-xs font-medium text-[#12161C] transition-colors hover:bg-[#F3F5F8] dark:border-[#26303F] dark:bg-[#151B24] dark:text-[#E8EDF4] dark:hover:bg-[#1E2734] whitespace-nowrap shrink-0"
            >
              {showSynthesisNotes ? (
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{showSynthesisNotes ? 'Hide Synthesis' : 'Reveal Synthesis'}</span>
            </button>
          </div>
        </div>

        <div
          className={`mt-6 grid gap-8 ${
            christologyLens === 'split' ? 'lg:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {(christologyLens === 'split' || christologyLens === 'high') && (
            <div className="space-y-4">
              <div className="border-b border-[#D5DCE4] pb-3 dark:border-[#26303F]">
                <h3 className="font-serif text-lg font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                  High Christology (“From Above”)
                </h3>
                <p className="mt-0.5 text-xs text-[#526071] dark:text-[#94A3B8]">
                  Begins with eternal deity, cosmic agency, and voluntary descent into flesh
                </p>
              </div>
              <div className="divide-y divide-[#D5DCE4] dark:divide-[#26303F]">
                {highPassages.map((item) => (
                  <article key={item.id} className="py-4 first:pt-1">
                    <div className="font-mono text-xs font-semibold text-[#1B3B5A] dark:text-[#7EB0E3]">
                      {item.reference}
                    </div>
                    <blockquote className="mt-2 font-serif text-[15px] italic leading-relaxed text-[#12161C] dark:text-[#E8EDF4]">
                      {item.excerpt}
                    </blockquote>
                    <p className="mt-2 text-xs leading-relaxed text-[#526071] dark:text-[#9FB0C4]">
                      <strong className="font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                        Emphasis:{' '}
                      </strong>
                      {item.emphasis}
                    </p>
                    {showSynthesisNotes && (
                      <p className="mt-2 rounded-md bg-[#F3F5F8] p-3 text-xs leading-relaxed text-[#12161C] dark:bg-[#151B24] dark:text-[#D9E2EC]">
                        <strong className="font-semibold text-[#1B3B5A] dark:text-[#7EB0E3]">
                          Chalcedonian Synthesis:{' '}
                        </strong>
                        {item.synthesisNote}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}

          {(christologyLens === 'split' || christologyLens === 'low') && (
            <div className="space-y-4">
              <div className="border-b border-[#D5DCE4] pb-3 dark:border-[#26303F]">
                <h3 className="font-serif text-lg font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                  Low Christology (“From Below”)
                </h3>
                <p className="mt-0.5 text-xs text-[#526071] dark:text-[#94A3B8]">
                  Begins with Jesus’s earthly humanity, development, suffering, and vindication
                </p>
              </div>
              <div className="divide-y divide-[#D5DCE4] dark:divide-[#26303F]">
                {lowPassages.map((item) => (
                  <article key={item.id} className="py-4 first:pt-1">
                    <div className="font-mono text-xs font-semibold text-[#1B3B5A] dark:text-[#7EB0E3]">
                      {item.reference}
                    </div>
                    <blockquote className="mt-2 font-serif text-[15px] italic leading-relaxed text-[#12161C] dark:text-[#E8EDF4]">
                      {item.excerpt}
                    </blockquote>
                    <p className="mt-2 text-xs leading-relaxed text-[#526071] dark:text-[#9FB0C4]">
                      <strong className="font-semibold text-[#12161C] dark:text-[#E8EDF4]">
                        Emphasis:{' '}
                      </strong>
                      {item.emphasis}
                    </p>
                    {showSynthesisNotes && (
                      <p className="mt-2 rounded-md bg-[#F3F5F8] p-3 text-xs leading-relaxed text-[#12161C] dark:bg-[#151B24] dark:text-[#D9E2EC]">
                        <strong className="font-semibold text-[#1B3B5A] dark:text-[#7EB0E3]">
                          Chalcedonian Synthesis:{' '}
                        </strong>
                        {item.synthesisNote}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
