"use client";

import "./prayer.css";
import { useMemo, useRef, useState } from "react";

function Logo() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7fffd4"/>
          <stop offset="1" stopColor="#4f73ff"/>
        </linearGradient>
      </defs>
      <path
        d="M12 3c3.2 0 6 1.8 7.5 4.7 1.6 2.9 1.5 6.3-.1 9.1-1.6 2.8-4.6 4.6-7.9 4.6s-6.3-1.8-7.9-4.6c-1.6-2.8-1.7-6.2-.1-9.1C6 4.8 8.8 3 12 3Z"
        fill="url(#g)"
      />
    </svg>
  );
}

function Info() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24">
      <path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-12a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm-1 2h2v6h-2z" fill="white"/>
    </svg>
  );
}

export default function Page(){
  const [text,setText]=useState("");
  const [loading,setLoading]=useState(false);
  const [imPraying,setImPraying]=useState(true);

  const textareaRef=useRef(null);
  const count=useMemo(()=>text.trim().length,[text]);

  async function submit(e){
    e.preventDefault();
    if(!text.trim())return;

    setLoading(true);
    const res=await fetch("/api/messages",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({text,imPraying,hp:""})
    });
    setLoading(false);
    if(res.ok){
      setText("");
      textareaRef.current?.focus();
    }
  }

  return (
    <div className="page">
      <div className="container">
        <header className="header">
          <div className="brand">
            <div className="logo"><Logo/></div>
            <div>
              <div className="brandName">Prayer Requests</div>
              <div className="brandTag">Anonymous</div>
            </div>
          </div>
          <button className="iconBtn" onClick={()=>alert("Anonymous. No names or contact info.")}>
            <Info/>
          </button>
        </header>

        <h1>How can I pray for you?</h1>

        <main className="card">
          <form className="form" onSubmit={submit}>
            <div className="field">
              <textarea
                ref={textareaRef}
                value={text}
                onChange={e=>setText(e.target.value)}
                placeholder="Write your request…"
                maxLength={1000}
                required
              />
              <div className="meta">
                <span>{count}/1000</span>
                <span>Private</span>
              </div>
            </div>

            <div className="toggle">
              <input
                type="checkbox"
                checked={imPraying}
                onChange={e=>setImPraying(e.target.checked)}
              />
              <label>Supportive confirmation</label>
            </div>

            <div className="sticky">
              <div className="actions">
                <button className="btn" disabled={loading}>
                  {loading ? <span className="spinner"/> : "Submit"}
                </button>
              </div>
            </div>
          </form>
        </main>

        <footer className="footer">
          If you’re in immediate danger, contact local emergency services.
        </footer>
      </div>
    </div>
  );
}
