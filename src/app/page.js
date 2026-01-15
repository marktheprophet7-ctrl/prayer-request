"use client";

import "./prayer.css";
import { useMemo, useRef, useState } from "react";

function LogoMark(){
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="rgba(120,255,210,0.95)" />
          <stop offset="1" stopColor="rgba(79,115,255,0.85)" />
        </linearGradient>
      </defs>
      <path d="M12 3c3.2 0 6 1.8 7.5 4.7 1.6 2.9 1.5 6.3-.1 9.1-1.6 2.8-4.6 4.6-7.9 4.6s-6.3-1.8-7.9-4.6c-1.6-2.8-1.7-6.2-.1-9.1C6 4.8 8.8 3 12 3Z" fill="url(#g)" opacity="0.22"/>
      <path d="M12 6.6c2.5 0 4.6 2 4.6 4.5 0 2.9-2.8 5.9-4.1 7.2a.7.7 0 0 1-1 0C10.2 17 7.4 14 7.4 11.1c0-2.5 2.1-4.5 4.6-4.5Z" fill="url(#g)"/>
    </svg>
  );
}

function InfoIcon(){
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-12a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm-1 2h2v6h-2z" fill="rgba(255,255,255,.92)"/>
    </svg>
  );
}

function LockIcon(){
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M17 10V8a5 5 0 0 0-10 0v2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-1Zm-8 0V8a3 3 0 1 1 6 0v2H9Z" fill="rgba(11,18,32,.72)"/>
    </svg>
  );
}

export default function Page(){
  const [text,setText]=useState("");
  const [loading,setLoading]=useState(false);
  const [imPraying,setImPraying]=useState(true);

  const [toast,setToast]=useState({show:false,title:"",body:""});
  const toastTimer=useRef(null);

  const textareaRef=useRef(null);
  const count=useMemo(()=>text.trim().length,[text]);

  function showToast(title, body){
    if(toastTimer.current) clearTimeout(toastTimer.current);
    setToast({show:true,title,body});
    toastTimer.current=setTimeout(()=>setToast(t=>({...t,show:false})),5000);
  }

  async function submit(e){
    e.preventDefault();
    const trimmed=text.trim();
    if(!trimmed) return;

    setLoading(true);
    const res=await fetch("/api/messages",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({ text: trimmed, imPraying, hp: "" })
    });
    const data=await res.json().catch(()=>({}));
    setLoading(false);

    if(!res.ok){
      showToast("Couldn’t submit", data?.error || "Something went wrong.");
      return;
    }

    setText("");
    textareaRef.current?.focus();
    showToast("Submitted", imPraying ? "Received. I’ll be praying for you." : "Received. Thank you for sharing.");
  }

  function onKeyDown(e){
    const isCmdEnter=(e.metaKey || e.ctrlKey) && e.key==="Enter";
    if(isCmdEnter && !loading){
      e.preventDefault();
      submit({preventDefault:()=>{}});
    }
  }

  return (
    <>
      {/* Toast */}
      <div className="toastWrap" aria-live="polite" aria-atomic="true">
        <div className={`toast ${toast.show ? "show" : ""}`}>
          <div>
            <p className="toastTitle">{toast.title}</p>
            <p className="toastBody">{toast.body}</p>
          </div>
          <button className="toastX" type="button" aria-label="Close"
            onClick={()=>setToast(t=>({...t,show:false}))}>
            ✕
          </button>
        </div>
      </div>

      <div className="page">
        <div className="container">
          {/* Top bar */}
          <div className="top">
            <div className="brand">
              <div className="logo"><LogoMark/></div>
              <div className="brandText">
                <div className="brandName">Prayer Requests</div>
                <div className="brandTag">Private • Anonymous</div>
              </div>
            </div>

            <div className="pills">
              <div className="pill">
                <span className="dot" aria-hidden="true"></span>
                Anonymous
              </div>
              <button className="iconBtn" type="button" aria-label="Privacy"
                onClick={()=>showToast("Privacy", "No names or contact info. Please avoid identifying details. Messages are stored privately.")}>
                <InfoIcon/>
              </button>
            </div>
          </div>

          {/* Hero */}
          <div className="hero">
            <h1>How can I pray for you?</h1>
            <p className="sub">A calm, anonymous space. Share what’s on your heart.</p>
          </div>

          {/* Main */}
          <div className="grid">
            <div className="card">
              <div className="cardHead">
                <div className="cardTitle">
                  <LockIcon/> Your request
                </div>
                <div className="badge">Cmd/Ctrl + Enter</div>
              </div>

              <form className="form" onSubmit={submit}>
                <div className="field">
                  <textarea
                    ref={textareaRef}
                    value={text}
                    onChange={(e)=>setText(e.target.value)}
                    onKeyDown={onKeyDown}
                    placeholder="Write your request here…"
                    maxLength={1000}
                    required
                  />
                  <div className="meta">
                    <span>{count}/1000</span>
                    <span className="metaRight">Avoid names</span>
                  </div>
                </div>

                <div className="row">
                  <div className="toggle">
                    <input
                      id="imPraying"
                      type="checkbox"
                      checked={imPraying}
                      onChange={(e)=>setImPraying(e.target.checked)}
                    />
                    <label htmlFor="imPraying">Supportive confirmation</label>
                  </div>
                </div>

                <div className="sticky">
                  <div className="actions">
                    <button className="btn" disabled={loading}>
                      {loading ? (<><span className="spinner" aria-hidden="true"></span>Submitting…</>) : "Submit anonymously"}
                    </button>
                    <div style={{fontSize:12, color:"rgba(11,18,32,.50)", lineHeight:1.35}}>
                      Stored privately. You can close this page after submitting.
                    </div>
                  </div>
                </div>
              </form>
            </div>

            <div className="footer">
              If you’re in immediate danger, contact local emergency services.
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
