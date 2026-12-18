"use client";

/* Petits composants d'interface des outils vendeur (repris de PharmaConnect, couleurs ShopX). */

/** Squelette de chargement (lignes grises). */
export function Spinner({ rows = 4 }: { rows?: number }) {
  return (
    <div aria-busy="true" aria-label="Chargement" className="space-y-3 py-2">
      <div className="h-5 w-48 animate-pulse rounded bg-ink/[0.06]" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-14 animate-pulse rounded-md bg-ink/[0.04]" />
      ))}
    </div>
  );
}

export function Alert({ children, tone = "error" }: { children: React.ReactNode; tone?: "error" | "info" | "success" }) {
  const styles = {
    error: "border-danger/30 bg-danger-soft text-danger",
    info: "border-line bg-surface text-ink-soft",
    success: "border-success/30 bg-success-soft text-success",
  }[tone];
  return <div className={`rounded-md border px-3.5 py-2.5 text-sm ${styles}`}>{children}</div>;
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="panel px-6 py-14 text-center">
      <p className="font-medium">{title}</p>
      {children && <div className="mt-1.5 text-sm text-muted">{children}</div>}
    </div>
  );
}

export function PageTitle({ title, subtitle, eyebrow, children }: { title: React.ReactNode; subtitle?: React.ReactNode; eyebrow?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="font-display text-[28px] leading-tight font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1.5 text-[15px] text-muted">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

const TONES = {
  neutral: "bg-surface-2 text-brand",
  good: "bg-success-soft text-success",
  warn: "bg-accent-soft text-ink",
  bad: "bg-danger-soft text-danger",
  dark: "bg-brand text-on-brand",
};

export interface Stat {
  label: string;
  value: React.ReactNode;
  icon?: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  tone?: keyof typeof TONES;
  hint?: string;
}

/** Cartes de chiffres clés (icône dans un cercle coloré, libellé, valeur). */
export function StatStrip({ items }: { items: Stat[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((s) => {
        const Icon = s.icon;
        return (
          <div key={s.label} className="flex items-center gap-4 rounded-[20px] border border-line/60 bg-surface p-5">
            {Icon && (
              <span className={`grid size-14 shrink-0 place-items-center rounded-full ${TONES[s.tone ?? "neutral"]}`}>
                <Icon size={24} strokeWidth={1.9} />
              </span>
            )}
            <div className="min-w-0">
              <p className="text-sm text-muted">{s.label}</p>
              <p className="mt-0.5 text-[22px] leading-tight font-semibold tracking-tight break-words tabular-nums">{s.value}</p>
              {s.hint && <p className="mt-0.5 text-xs text-muted">{s.hint}</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}
