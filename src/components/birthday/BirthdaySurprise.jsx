import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./BirthdaySurprise.css";

// Porovnává se bez ohledu na velká písmena, diakritiku a mezery,
// takže projde i "Ochočený ježek".
const SECRET_PASSWORD = "ochocenyjezek";
const UNLOCK_STORAGE_KEY = "bd-gift-unlocked";
const HINT_AFTER_ATTEMPTS = 3;
// Dárek je schovaný, ukáže se po klávese D nebo po třech rychlých ťuknutích
// do pravého dolního rohu (na mobilu)
const REVEAL_KEY = "d";
const REVEAL_TAPS = 3;
const TAP_GAP_MS = 600;

const WRONG_MESSAGES = [
  "Ne-e. Zkus to znova 😏",
  "Pořád ne. Ale líbí se mi, jak se snažíš 😄",
  "Tohle teda fakt ne 🙈",
  "Skoro! (Nebylo to skoro.) 😅",
];

function normalize(text) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function readUnlocked() {
  try {
    return localStorage.getItem(UNLOCK_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function saveUnlocked() {
  try {
    localStorage.setItem(UNLOCK_STORAGE_KEY, "1");
  } catch {
    // nevadí, jen si to příště nezapamatuje
  }
}

export default function BirthdaySurprise() {
  const [wishOpen, setWishOpen] = useState(true);
  const [giftOpen, setGiftOpen] = useState(false);
  const [unlocked, setUnlocked] = useState(readUnlocked);
  const [password, setPassword] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);
  const [justUnlocked, setJustUnlocked] = useState(false);
  const [giftVisible, setGiftVisible] = useState(false);
  const inputRef = useRef(null);
  const tapsRef = useRef({ count: 0, last: 0 });

  const anyOpen = wishOpen || giftOpen;

  useEffect(() => {
    if (!anyOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setWishOpen(false);
        setGiftOpen(false);
      }
    };
    globalThis.addEventListener("keydown", handleKeyDown);
    return () => globalThis.removeEventListener("keydown", handleKeyDown);
  }, [anyOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.closest?.("input, textarea")) return;
      if (e.key.toLowerCase() === REVEAL_KEY) setGiftVisible(true);
    };
    globalThis.addEventListener("keydown", handleKeyDown);
    return () => globalThis.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (giftOpen && !unlocked) inputRef.current?.focus();
  }, [giftOpen, unlocked]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!password.trim()) return;

    if (normalize(password) === SECRET_PASSWORD) {
      setUnlocked(true);
      setJustUnlocked(true);
      saveUnlocked();
      return;
    }

    setAttempts((prev) => prev + 1);
    setShakeKey((prev) => prev + 1);
    setPassword("");
  };

  const handleSecretTap = () => {
    const taps = tapsRef.current;
    const now = Date.now();
    taps.count = now - taps.last < TAP_GAP_MS ? taps.count + 1 : 1;
    taps.last = now;
    if (taps.count >= REVEAL_TAPS) setGiftVisible(true);
  };

  return (
    <>
      {!wishOpen &&
        (giftVisible ? (
          <button
            className="bd-gift"
            onClick={() => setGiftOpen(true)}
            aria-label="Dárek"
          >
            🎁
          </button>
        ) : (
          <div
            className="bd-secret-spot"
            onClick={handleSecretTap}
            aria-hidden="true"
          />
        ))}

      {wishOpen &&
        createPortal(
          <WishCard onClose={() => setWishOpen(false)} />,
          document.body,
        )}

      {giftOpen &&
        createPortal(
          <Overlay
            onClose={() => setGiftOpen(false)}
            label="Tajný dárek"
            cardKey={shakeKey}
            shake={shakeKey > 0 && !unlocked}
          >
            {unlocked ? (
              <>
                {justUnlocked && (
                  <FloatingLayer
                    symbols={["🎉", "✨", "💖", "🎊", "💗"]}
                    count={12}
                  />
                )}
                <div className="bd-gift-icon bd-gift-icon--open" aria-hidden="true">
                  🎉
                </div>
                <SecretContent />
              </>
            ) : (
              <>
                <div className="bd-gift-icon" aria-hidden="true">
                  🎁
                </div>
                <p className="bd-text bd-text--lead">
                  Chceš vědět, co se skrývá uvnitř?
                  <br />
                  Zadej tajné heslo.
                </p>
                <form className="bd-form" onSubmit={handleSubmit}>
                  <input
                    ref={inputRef}
                    className="bd-input"
                    type="text"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Tajné heslo…"
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck="false"
                    aria-label="Tajné heslo"
                  />
                  <button className="bd-cta" type="submit">
                    Odemknout 🔓
                  </button>
                </form>
                {attempts > 0 && (
                  <p className="bd-error" role="status">
                    {WRONG_MESSAGES[(attempts - 1) % WRONG_MESSAGES.length]}
                  </p>
                )}
                {attempts >= HINT_AFTER_ATTEMPTS && (
                  <p className="bd-hint">
                    Nápověda: druhé rande, Stromovka… a někdo tam byl hodně
                    ochočenej 🦔
                  </p>
                )}
              </>
            )}
          </Overlay>,
          document.body,
        )}
    </>
  );
}

// Nejdřív zapečetěná obálka, po kliknutí se ukáže samotné přání
function WishCard({ onClose }) {
  const [opened, setOpened] = useState(false);

  return (
    <Overlay
      onClose={onClose}
      label="Přání k narozeninám a k Vánocům"
      cardKey={opened ? "card" : "envelope"}
      className="bd-card--winter"
    >
      <FloatingLayer symbols={["❄", "❅", "❆", "•"]} count={22} snow />
      <Lights />
      {opened ? (
        <>
          <p className="bd-stamp">Doručeno se zpožděním</p>

          <section className="bd-section">
            <h2 className="bd-title">
              Všechno nejlepší,
              <br />
              <em>Broučku!</em> 🎂
            </h2>
            <p className="bd-text">
              Trochu pozdě, ale o to víc od srdce. 20.&nbsp;listopadu ti bylo 20 a
              já ti přeju, ať jsi šťastná, zdravá a ať se ti splní všechno, co
              si přeješ. Ať máš spoustu důvodů se smát a nikdy neztratíš tu
              svoji bláznivou jiskru. ❤️
            </p>
          </section>

          <Divider />

          <section className="bd-section">
            <h3 className="bd-subtitle">Krásné Vánoce 🎄</h3>
            <p className="bd-text">
              Ať jsou plné klidu, pohody, pohádek a cukroví. Ať pod stromečkem najdeš něco, co ti udělá fakt radost.
              🎁
            </p>
            <p className="bd-text">
              A vím, že tě o prázdninách čeká i anatomie a další předměty. Držím palce,
              ty to dáš! Jen se u těch kostí a svalů nezapomeň taky trochu
              flákat. 🦴📚
            </p>
          </section>

          <Divider />

          <section className="bd-section">
            <h3 className="bd-subtitle">A šťastný nový rok ✨</h3>
            <p className="bd-text">
              Snad nás dva v roce 2027 čeká něco krásnějšího a
              pozitivnějšího, než byl konec toho letošního. Ať školu zvládáš
              levou zadní a hlavně ať jsi šťastná. 🥂
            </p>
          </section>

          <p className="bd-signature">Miluju tě! 😘</p>
          <button className="bd-cta" onClick={onClose}>
            Děkuju 💖
          </button>
        </>
      ) : (
        <>
          <p className="bd-eyebrow">Máš tu poštu</p>
          <button
            className="bd-envelope"
            onClick={() => setOpened(true)}
            aria-label="Otevřít přání"
          >
            <span className="bd-envelope-flap" />
            <span className="bd-seal">💗</span>
            <span className="bd-envelope-to">pro Broučka</span>
          </button>
          <p className="bd-text bd-text--lead">
            Trochu se zdržela cestou…
            <br />
            Klikni na ni a otevři ji.
          </p>
        </>
      )}
    </Overlay>
  );
}

function Lights() {
  return (
    <div className="bd-lights" aria-hidden="true">
      {Array.from({ length: 11 }, (_, i) => (
        <span key={i} className="bd-bulb" />
      ))}
    </div>
  );
}

function Divider() {
  return (
    <div className="bd-divider" aria-hidden="true">
      ❄
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// TAJNÝ OBSAH: sem doplň, co se má ukázat po zadání hesla.
// ─────────────────────────────────────────────────────────────
function SecretContent() {
  return (
    <>
      <p className="bd-eyebrow">Odemčeno</p>
      <h2 className="bd-title">
        Myslela sis, že už je to <em>všechno?</em> 😏
      </h2>
      <p className="bd-text">Ještě pro tebe mám jedno překvapení…</p>
    </>
  );
}

function Overlay({ children, onClose, label, cardKey, shake, className }) {
  return (
    <div
      className="bd-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        key={cardKey}
        className={["bd-card", shake && "bd-card--shake", className]
          .filter(Boolean)
          .join(" ")}
      >
        <button className="bd-close" onClick={onClose} aria-label="Zavřít">
          ✕
        </button>
        {children}
      </div>
    </div>
  );
}

function FloatingLayer({ symbols, count, snow }) {
  const [items] = useState(() =>
    Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${5 + Math.random() * 90}%`,
      // sníh má záporné zpoždění, aby padal hned po otevření
      delay: snow ? -Math.random() * 9 : Math.random() * 3,
      duration: snow ? 6 + Math.random() * 5 : 3 + Math.random() * 2.5,
      emoji: symbols[i % symbols.length],
    })),
  );

  return (
    <div
      className={snow ? "bd-floating bd-floating--snow" : "bd-floating"}
      aria-hidden="true"
    >
      {items.map((item) => (
        <span
          key={item.id}
          className="bd-floating-item"
          style={{
            left: item.left,
            animationDelay: `${item.delay}s`,
            animationDuration: `${item.duration}s`,
          }}
        >
          {item.emoji}
        </span>
      ))}
    </div>
  );
}
