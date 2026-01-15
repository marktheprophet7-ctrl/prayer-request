"use client";

import "./prayer.css";
import { useMemo, useRef, useState } from "react";

function LogoMark() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="rgba(120,255,210,0.95)" />
          <stop offset="1" stopColor="rgba(79,115,255,0.85)" />
        </linearGradient>
      </defs>
      <path
        d="M12 2.5c3.2 0 6.1 1.8 7.6 4.7 1.6 2.9 1.5 6.3-.1 9.1-1.6 2.8-4.6 4.6-7.9 4.6s-6.3-1.8-7.9-4.6c-1.6-2.8-1.7-6.2-.1-9.1C5.9 4.3 8.8 2.5 12 2.5Z"
        fill="url(#g)"
        opacity="0.22"
      />
      <path
        d="M12 6.5c2.5 0 4.6 2 4.6 4.5 0 2.9-2.8 5.9-4.1 7.2a.7.7 0 0 1-1 0C10.2 16.9 7.4 13.9 7.4 11c0-2.5 2.1-4.5 4.6-4.5Z"
        fill="url(#g)"
      />
    </svg>
  );
}

function HeartHandsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 21s-7-4.7-9.2-9.2C1.4 9 2.7 6.7 5.1 6.2c1.5-.3 3 .3 3.9 1.4.9-1.1 2.4-1.7 3.9-1.4 2.4.5 3.7 2.8 2.3 5.6C19 16.3 12 21 12 21Z"
        fill="rgba(255,255,255,0.85)"
        opacity="0.95"
      />
    </svg>
  );
}

export default function Page() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [imPraying, setImPraying] = useState(true);

  const [toast, setToast] = useState({ show: false, title: "", body: "" });
  const toastTimer = useRef(null);

  const textareaRef = useRef(null);
  const count = useMemo(() => text.trim().length, [text]);

  function showToast(title, body) {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ show: true, title, body });
    toastTimer.current = setTimeout(() => {
      setToast((t) => ({ ...t, show: false }));
    }, 5000);
  }

  async function submit(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    setLoading(true);

    const payload = {
      text: trimmed,
      imPraying,
      hp: "",
    };

    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) {
      showToast("Couldn’t submit", data?.error || "Something went wrong.");
      return;
    }

    setText("");
    textareaRef.current?.focus();

    showToast(
      "Submitted",
      imPraying ? "Received. I’ll be praying for you." : "Received. Thank you for sharing."
    );
  }

  function onKeyDown(e) {
    const isCmdEnter = (e.metaKey || e.ctrlKey) && e.key === "Enter";
    if (isCmdEnter && !loading) {
      e.preventDefault();
      submit({ preventDefault: () => {} });
    }
  }

  return (
    <>
      <div className="toastWrap" aria-live="polite" aria-atomic="true">
        <div className={`toast ${toast.show ? "show" : ""}`}>
          <div>
            <p className="toastTitle">{toast.title}</p>
            <p className="toastBody">{toast.body}</p>
          </div>
          <button
            className="toastX"
            onClick={() => setToast((t) => ({ ...t, show: false }))}
            aria-label="Close"
            type="button"
          >
            ✕
          </button>
        </div>
      </div>

      <div className="page">
        <div className="container">
          <header className="header">
            <div className="topRow">
              <div className="brand" aria-label="Site brand">
                <div className="logo">
                  <LogoMark />
                </div>
                <div className="brandText">
                  <div className="brandName">Prayer Requests</div>
                  <div className="brandTag">Simple • Private • Anonymous</div>
                </div>
              </div>

              <div className="pill">
                <span className="dot" aria-hidden="true" />
                Anonymous • No names • No contact info
              </div>
            </div>

            <div className="titleRow">
              <div>
                <h1>How can I pray for you?</h1>
                <p className="lead">
                  Share anything on your heart. This form is intentionally minimal—no identifiers, no accounts.
                </p>
              </div>

              <button
                className="linkBtn"
                type="button"
                onClick={() =>
                  showToast(
                    "Privacy",
                    "Please avoid names or identifying details. Messages are stored privately and visible only to the site owner."
                  )
                }
              >
                Privacy
              </button>
            </div>

            <div className="illustration">
              <div className="illusIcon">
                <HeartHandsIcon />
              </div>
              <div className="illusText">
                This is a quiet space. Submit once and move on—no signups, no tracking, no replies required.
                <br />
                Tip: press <b>Cmd/Ctrl + Enter</b> to submit.
              </div>
            </div>
          </header>

          <main className="card">
            <form onSubmit={submit} className="form">
              <label className="label" htmlFor="prayer">
                Your request
              </label>

              <div className="field">
                <textarea
                  id="prayer"
                  ref={textareaRef}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={onKeyDown}
                  placeholder="Write your request here…"
                  rows={6}
                  maxLength={1000}
                  required
                />
                <div className="meta">
                  <span className="count">{count}/1000</span>
                  <span className="hint">Please avoid names or identifying details.</span>
                </div>
              </div>

              <div className="checkRow">
                <input
                  id="imPraying"
                  type="checkbox"
                  checked={imPraying}
                  onChange={(e) => setImPraying(e.target.checked)}
                />
                <label htmlFor="imPraying">
                  Show a more supportive confirmation message after I submit (recommended).
                </label>
              </div>

              <div className="sticky">
                <div className="actions">
                  <button className="btn" disabled={loading}>
                    {loading ? (
                      <>
                        <span className="spinner" aria-hidden="true" />
                        Submitting…
                      </>
                    ) : (
                      "Submit anonymously"
                    )}
                  </button>
                  <div className="fineprint">
                    Stored privately. You can close this page after submitting.
                  </div>
                </div>
              </div>
            </form>
          </main>

          <footer className="footer">
            If you’re in immediate danger or need urgent help, contact local emergency services.
          </footer>
        </div>
      </div>
    </>
  );
}
