import { lazy, Suspense } from "react";

// 20. 11. (měsíce v JS jsou od 0)
const SPECIAL_MONTH = 10;
const SPECIAL_DAY = 20;
// Kolik dní po dni D ještě zůstane v rohu dárek
const GIFT_VISIBLE_DAYS = 7;

const DAY_MS = 24 * 60 * 60 * 1000;

// Samotné překvapení (texty, heslo, styly) se stáhne až v den D
const BirthdaySurprise = lazy(() => import("./BirthdaySurprise"));

function getToday() {
  // Jen pro lokální vývoj: http://localhost:5173/?testDate=2026-11-20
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
  const specialDay = new Date(today.getFullYear(), SPECIAL_MONTH, SPECIAL_DAY);
  const daysSince = Math.round((today - specialDay) / DAY_MS);

  if (daysSince < 0 || daysSince > GIFT_VISIBLE_DAYS) return null;

  return (
    <Suspense fallback={null}>
      <BirthdaySurprise showWish={daysSince === 0} />
    </Suspense>
  );
}
