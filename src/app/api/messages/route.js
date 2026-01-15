import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Basic in-memory rate limit.
// For serverless deployments this may reset between invocations, but still helps.
const RATE_WINDOW_MS = 60_000; // 1 minute
const RATE_MAX = 8; // 8 submissions/min per IP
const ipHits = new Map(); // ip -> timestamps[]

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

function getIP(req) {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  const xr = req.headers.get("x-real-ip");
  if (xr) return xr.trim();
  return "unknown";
}

function rateLimit(ip) {
  const now = Date.now();
  const arr = ipHits.get(ip) || [];
  const fresh = arr.filter((t) => now - t < RATE_WINDOW_MS);
  fresh.push(now);
  ipHits.set(ip, fresh);
  return fresh.length <= RATE_MAX;
}

export async function POST(req) {
  try {
    const ip = getIP(req);

    if (!rateLimit(ip)) {
      return NextResponse.json(
        { error: "Too many submissions. Please wait a minute and try again." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));

    // Honeypot: if filled, pretend OK but do not insert.
    const hp = String(body?.hp ?? "");
    if (hp.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    const text = String(body?.text ?? "").trim();
    if (text.length < 3) {
      return NextResponse.json({ error: "Please write a bit more." }, { status: 400 });
    }
    if (text.length > 1000) {
      return NextResponse.json({ error: "Please keep it under 1000 characters." }, { status: 400 });
    }

    const imPraying = Boolean(body?.imPraying);

    // Insert only text by default; optionally also store checkbox if column exists.
    const insertRow = { text, im_praying: imPraying };

    const { error } = await supabase.from("messages").insert([insertRow]);

    // If column doesn't exist, fall back to inserting only text.
    if (error && String(error.message || "").includes("im_praying")) {
      const fallback = await supabase.from("messages").insert([{ text }]);
      if (fallback.error) {
        return NextResponse.json({ error: fallback.error.message }, { status: 500 });
      }
      return NextResponse.json({ ok: true });
    }

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
