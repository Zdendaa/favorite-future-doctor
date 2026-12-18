import { lazy, Suspense } from "react";

// Od kdy do kdy se přání ukazuje (měsíce v JS jsou od 0): 1. 12. 2026 – 6. 1. 2027
const SHOW_FROM = new Date(2026, 11, 1);
const SHOW_UNTIL = new Date(2027, 0, 6);

// Samotné překvapení (texty, heslo, styly) se stáhne, jen když má být vidět
const BirthdaySurprise = lazy(() => import("./BirthdaySurprise"));

function getToday() {
  // Jen pro lokální vývoj: http://localhost:5173/?testDate=2026-12-24
  // V produkčním buildu se tenhle blok úplně vypustí.
  if (import.meta.env.DEV) {
    const param = new URLSearchParams(globalThis.location.search).get(
      "testDate",
    );
    if (param) {
      const [y, m, d] = param.split("-").map(Number);
      if (y && m && d) return new Date(y, m - 1, d);
    }
  }

  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export default function BirthdayGate() {
  const today = getToday();

  if (today < SHOW_FROM || today > SHOW_UNTIL) return null;

  return (
    <Suspense fallback={null}>
      <BirthdaySurprise />
    </Suspense>
  );
}
