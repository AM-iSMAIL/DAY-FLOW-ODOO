export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-9 items-center justify-center rounded-md border border-primary/25 bg-primary text-primary-foreground">
        <span className="font-display text-lg leading-none">d</span>
      </span>
      <div className="leading-none">
        <div className="flex items-baseline gap-1.5">
          <span className="font-display text-xl tracking-tight text-foreground">dayflow</span>
          <span className="rounded border border-gold/45 bg-gold-soft/60 px-1 py-px text-[0.6rem] font-bold tracking-[0.14em] text-foreground/70">
            HRMS
          </span>
        </div>
        {!compact ? (
          <p className="mt-1.5 text-[0.7rem] tracking-wide text-muted-foreground">
            Every workday, perfectly aligned.
          </p>
        ) : null}
      </div>
    </div>
  );
}
