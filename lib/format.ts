/* Mise en forme partagée des outils vendeur (montants FCFA, dates, mois). */

const fcfa = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

export function formatPrice(value: string | number | null | undefined): string {
  return `${fcfa.format(Number(value ?? 0))} FCFA`;
}

export function formatDate(value: string | null | undefined, withTime = false): string {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

/** Champs « Clé : valeur » rangés dans la description d'une boutique (Adresse, Téléphone…). */
export function parseDetails(description: string | null | undefined): { fields: [string, string][]; text: string } {
  const fields: [string, string][] = [];
  const rest: string[] = [];
  for (const line of (description ?? "").split("\n")) {
    const m = line.match(/^\s*([A-Za-zÀ-ÿ' ]{3,20}?)\s*:\s*(.+)$/);
    if (m) fields.push([m[1].trim(), m[2].trim()]);
    else if (line.trim()) rest.push(line.trim());
  }
  return { fields, text: rest.join("\n") };
}

export function detail(description: string | null | undefined, key: string): string | undefined {
  return parseDetails(description).fields.find(([k]) => k.toLowerCase() === key.toLowerCase())?.[1];
}

/** Mois courts en français, même si le serveur les renvoie en anglais (« Jul » → « juil. »). */
const MONTHS_FR: Record<string, string> = { jan: "janv.", feb: "févr.", mar: "mars", apr: "avr.", may: "mai", jun: "juin", jul: "juil.", aug: "août", sep: "sept.", oct: "oct.", nov: "nov.", dec: "déc." };
export function monthFr(label: string): string {
  return MONTHS_FR[label.trim().slice(0, 3).toLowerCase()] ?? label;
}

/** Évolution en % d'un mois sur l'autre (null si le mois précédent est à zéro). */
export function monthTrend(current: number, previous: number): number | null {
  if (!previous) return null;
  return Math.round(((current - previous) / previous) * 100);
}
