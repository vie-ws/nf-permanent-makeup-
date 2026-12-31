// Netlify Function: checks a booking request and forwards it to Telegram.
// Secrets live only in Netlify environment variables:
//   TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const config = {
  path: "/api/booking",
  method: ["GET", "POST"],
  // Netlify answers 429 once one IP address goes over this limit
  rateLimit: { windowLimit: 12, windowSize: 60, aggregateBy: ["ip", "domain"] }
};

const MAX_BODY = 4096;
const FORM_MIN_AGE = 2000;               // a person cannot fill the form faster
const FORM_MAX_AGE = 2 * 60 * 60 * 1000;
const SENT_LIMIT = 5;                    // accepted requests per IP...
const SENT_WINDOW = 10 * 60 * 1000;      // ...in ten minutes (per server instance)

const SERVICES = [
  "Брови", "Губи", "Очі", "Тату / міні-тату",
  "Obočí", "Rty", "Oči", "Tetování / mini-tetování"
];
const LOCATIONS = [
  "Україна · Терново-Тячів", "Чехія · Наход / Градець Кралове",
  "Ukrajina · Ťačiv-Ternovo", "Česko · Náchod / Hradec Králové"
];

const usedTokens = new Map();
const sentByIp = new Map();

const reply = (status, body) => new Response(JSON.stringify(body), {
  status,
  headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
    "Strict-Transport-Security": "max-age=31536000"
  }
});
// Visitors get a short code only. Details stay in the server log, without personal data.
const fail = (status, code) => reply(status, { ok: false, error: code });

function hostOf(value) {
  try { return new URL(value).host; } catch { return ""; }
}

function fromThisSite(req) {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;
  const origin = hostOf(req.headers.get("origin") || "");
  if (!origin) return false;
  return [hostOf(req.url), hostOf(process.env.URL), hostOf(process.env.DEPLOY_PRIME_URL)].includes(origin);
}

function sign(payload, botToken) {
  const key = createHash("sha256").update("booking-form:" + botToken).digest();
  return createHmac("sha256", key).update(payload).digest("base64url");
}

function issueToken(botToken) {
  const payload = Date.now() + "." + randomBytes(12).toString("base64url");
  return payload + "." + sign(payload, botToken);
}

function validToken(token, botToken) {
  if (typeof token !== "string" || token.length > 120) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const given = Buffer.from(parts[2]);
  const expected = Buffer.from(sign(parts[0] + "." + parts[1], botToken));
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return false;
  const age = Date.now() - Number(parts[0]);
  return age >= FORM_MIN_AGE && age <= FORM_MAX_AGE && !usedTokens.has(token);
}

function forget(map, maxAge) {
  const now = Date.now();
  for (const [key, value] of map) {
    const last = Array.isArray(value) ? value[value.length - 1] : value;
    if (now - last > maxAge) map.delete(key);
  }
}

// One line of plain text: control and invisible direction characters are removed
const clean = (value) => typeof value === "string"
  ? value.normalize("NFC").replace(/[\p{Cc}\p{Cf}\u2028\u2029]+/gu, " ").replace(/\s+/g, " ").trim()
  : "";
const hasLink = (value) => /https?:|www\.|t\.me\/|\[url|<\s*a\b/i.test(value);
const escapeHtml = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function readBody(req) {
  if (Number(req.headers.get("content-length") || 0) > MAX_BODY) return null;
  const text = await req.text();
  if (Buffer.byteLength(text) > MAX_BODY) return null;
  try {
    const data = JSON.parse(text);
    return data && typeof data === "object" && !Array.isArray(data) ? data : null;
  } catch { return null; }
}

export default async (req, context) => {
  try {
    const botToken = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
    const chatId = (process.env.TELEGRAM_CHAT_ID || "").trim();
    if (!botToken || !chatId) {
      console.error("booking: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set");
      return fail(503, "unavailable");
    }

    if (req.method === "GET") return reply(200, { ok: true, token: issueToken(botToken) });
    if (req.method !== "POST") return fail(405, "method");
    if (!fromThisSite(req)) return fail(403, "forbidden");
    if (!/^application\/json\b/i.test(req.headers.get("content-type") || "")) return fail(415, "type");

    const data = await readBody(req);
    if (!data) return fail(400, "invalid");
    if (data.extra) return fail(400, "invalid");            // hidden field: only bots fill it
    if (!validToken(data.token, botToken)) return fail(403, "expired");

    const name = clean(data.name);
    const phone = clean(data.phone);
    const date = clean(data.date);
    const digits = phone.replace(/\D/g, "").length;
    if (!name || name.length > 80 || hasLink(name)) return fail(400, "invalid");
    if (phone.length > 40 || digits < 7 || digits > 20 || hasLink(phone)) return fail(400, "invalid");
    if (date.length > 60 || hasLink(date)) return fail(400, "invalid");
    if (!SERVICES.includes(data.service)) return fail(400, "invalid");
    const location = LOCATIONS.includes(data.location) ? data.location : "—";
    const lang = data.lang === "cz" ? "cz" : "ua";

    forget(usedTokens, FORM_MAX_AGE);
    forget(sentByIp, SENT_WINDOW);
    const ip = (context && context.ip) || "unknown";
    const recent = (sentByIp.get(ip) || []).filter((t) => Date.now() - t < SENT_WINDOW);
    if (recent.length >= SENT_LIMIT) return fail(429, "limit");

    const text =
      "🆕 <b>Нова заявка — NF Permanent Makeup</b>\n\n" +
      `👤 <b>Ім'я:</b> ${escapeHtml(name)}\n` +
      `📱 <b>Телефон:</b> ${escapeHtml(phone)}\n` +
      `💉 <b>Послуга:</b> ${escapeHtml(data.service)}\n` +
      `📍 <b>Локація:</b> ${escapeHtml(location)}\n` +
      `📅 <b>Бажана дата:</b> ${escapeHtml(date || "—")}\n\n` +
      `🌐 Мова сайту: ${lang}`;

    usedTokens.set(data.token, Date.now());                  // blocks parallel replays
    let sent = false;
    try {
      const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML", link_preview_options: { is_disabled: true } }),
        signal: AbortSignal.timeout(8000)
      });
      const result = await res.json().catch(() => null);
      sent = Boolean(res.ok && result && result.ok);
      if (!sent) console.error("booking: Telegram refused the message, HTTP status", res.status);
    } catch (err) {
      // the error text is not logged, because it could contain the request address with the token
      console.error("booking: Telegram is unreachable:", err && err.name);
    }
    if (!sent) return fail(502, "delivery");

    sentByIp.set(ip, [...recent, Date.now()]);
    return reply(200, { ok: true });
  } catch (err) {
    console.error("booking: unexpected error:", err && err.name);
    return fail(500, "server");
  }
};
