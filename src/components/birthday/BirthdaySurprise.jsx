import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./BirthdaySurprise.css";

// Porovnává se bez ohledu na velká písmena, diakritiku a mezery,
// takže projde i "Ochočený ježek".
const SECRET_PASSWORD = "ochocenyjezek";
const UNLOCK_STORAGE_KEY = "bd-gift-unlocked";
const HINT_AFTER_ATTEMPTS = 3;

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

export default function BirthdaySurprise({ showWish }) {
  const [wishOpen, setWishOpen] = useState(showWish);
  const [giftOpen, setGiftOpen] = useState(false);
  const [unlocked, setUnlocked] = useState(readUnlocked);
  const [password, setPassword] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);
  const [justUnlocked, setJustUnlocked] = useState(false);
  const inputRef = useRef(null);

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

  return (
    <>
      {!wishOpen && (
        <button
          className="bd-gift"
          onClick={() => setGiftOpen(true)}
          aria-label="Dárek"
        >
          🎁
        </button>
      )}

      {wishOpen &&
        createPortal(
          <Overlay onClose={() => setWishOpen(false)} label="Narozeninové přání">
            <FloatingLayer
              symbols={["🎂", "💗", "✨", "🎈", "💕", "🎉"]}
              count={8}
            />
            <p className="bd-eyebrow">
              <span className="bd-big-number">20</span> 💗
            </p>
            <h2 className="bd-title">
              Všechno nejlepší,
              <br />
              <em>Broučku!</em> 🎂
            </h2>
            <p className="bd-text">
              20. června jsme začali, 20. listopadu ses narodila a dneska je ti
              20. Dvacítka je prostě naše číslo. 😄❤️
            </p>
            <p className="bd-text">
              Přeju ti, ať jsi šťastná, zdravá a ať se ti splní všechno, co si
              přeješ. Ať máš spoustu důvodů se smát a nikdy neztratíš tu svoji
              bláznivou jiskru. ❤️
            </p>
            <p className="bd-signature">Miluju tě! 😘</p>
            <button className="bd-cta" onClick={() => setWishOpen(false)}>
              Děkuju 💖
            </button>
          </Overlay>,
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

function Overlay({ children, onClose, label, cardKey, shake }) {
  return (
    <div
      className="bd-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div key={cardKey} className={shake ? "bd-card bd-card--shake" : "bd-card"}>
        <button className="bd-close" onClick={onClose} aria-label="Zavřít">
          ✕
        </button>
        {children}
      </div>
    </div>
  );
}

function FloatingLayer({ symbols, count }) {
  const [items] = useState(() =>
    Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${5 + Math.random() * 90}%`,
      delay: Math.random() * 3,
      duration: 3 + Math.random() * 2.5,
      emoji: symbols[i % symbols.length],
    })),
  );

  return (
    <div className="bd-floating" aria-hidden="true">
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
