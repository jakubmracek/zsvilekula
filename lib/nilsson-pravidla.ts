// Dokumenty úřední desky z IS Nilsson (jediný zdroj pravdy, PRD Pravidla a postupy D24).
// Nilsson vydává veřejný JSON s platnými zveřejněnými verzemi; PDF vede na
// razítkovanou kopii s QR kódem, kterým lze ověřit, že je verze aktuální.
// Při výpadku Nilssonu vrací null → stránka ukáže statický seznam.

const NILSSON_URL = (process.env.NILSSON_URL ?? "https://nilsson.zsvilekula.cz").replace(/\/$/, "");

export type NilssonDokument = {
  id: string;
  nazev: string;
  kategorie: string;
  kategorie_poradi: number;
  verze: string;
  platnost_od: string;
  cj: string | null;
  schvalil: string | null;
  pdf_url: string;
  overeni_url: string;
  pripravena: { verze: string; platnost_od: string; pdf_url: string } | null;
};

function jeDokument(x: unknown): x is NilssonDokument {
  if (!x || typeof x !== "object") return false;
  const d = x as Record<string, unknown>;
  return (
    typeof d.id === "string" &&
    typeof d.nazev === "string" &&
    typeof d.verze === "string" &&
    typeof d.platnost_od === "string" &&
    typeof d.pdf_url === "string" &&
    d.pdf_url.startsWith("https://")
  );
}

export async function nactiDokumentyNilsson(): Promise<NilssonDokument[] | null> {
  try {
    const res = await fetch(`${NILSSON_URL}/api/verejne/pravidla`, {
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { dokumenty?: unknown };
    if (!Array.isArray(data.dokumenty)) return null;
    return data.dokumenty.filter(jeDokument);
  } catch {
    return null;
  }
}

export function datumCz(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${Number(d)}. ${Number(m)}. ${y}`;
}

/** Porovnání názvů bez diakritiky, velikosti písmen a doplňků typu „2025/2026". */
export function normalizujNazev(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\(.*?\)/g, " ")
    .replace(/\d{4}\s*\/\s*\d{2,4}/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
