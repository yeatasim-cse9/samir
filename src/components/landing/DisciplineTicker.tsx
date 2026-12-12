const DISCIPLINES = [
  "STRUCTURAL GEOLOGY",
  "IGNEOUS PETROLOGY",
  "PLATE TECTONICS",
  "EARTH SCIENCE",
  "PHYSICS",
  "INTERACTIVE WEBGL LABS",
  "BILINGUAL KATEX",
] as const;

function TickerSegment({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul
      aria-hidden={hidden || undefined}
      className="flex shrink-0 items-center gap-7 pr-7 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ink-secondary)] whitespace-nowrap"
    >
      {DISCIPLINES.map((item) => (
        <li key={item} className="flex shrink-0 items-center gap-7 whitespace-nowrap">
          <span>{item}</span>
          <span
            aria-hidden="true"
            className="h-1 w-1 rounded-full bg-[var(--accent-primary)]"
          />
        </li>
      ))}
    </ul>
  );
}

function TickerHalf({
  isDuplicateHalf = false,
}: {
  isDuplicateHalf?: boolean;
}) {
  return (
    <div
      aria-hidden={isDuplicateHalf || undefined}
      className="flex shrink-0 items-center"
    >
      <TickerSegment hidden={isDuplicateHalf} />
      <TickerSegment hidden />
      <TickerSegment hidden />
    </div>
  );
}

export function DisciplineTicker() {
  return (
    <section
      aria-label="Supported scientific disciplines"
      className="ticker-shell w-full overflow-hidden border-y border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-3.5"
    >
      <div className="ticker-mask w-full overflow-hidden">
        <div className="ticker-track flex w-max items-center">
          <TickerHalf />
          <TickerHalf isDuplicateHalf />
        </div>
      </div>
    </section>
  );
}
