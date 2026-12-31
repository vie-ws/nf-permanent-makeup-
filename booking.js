// Netlify serverless function: forwards booking form leads to Telegram
const BOT_TOKEN = "8642366379:AAGl1SZ5o_pN-t0OfvmSq4B7mrkZX1sp1BE";
const CHAT_ID = "1739764787";

exports.handler = async function (event) {
  const cors = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: cors, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers: cors, body: JSON.stringify({ ok: false, error: "Method not allowed" }) };
  }

  try {
    const data = JSON.parse(event.body || "{}");
    const name = (data.name || "").trim() || "—";
    const phone = (data.phone || "").trim() || "—";
    const service = (data.service || "").trim() || "—";
    const location = (data.location || "").trim() || "—";
    const date = (data.date || "").trim() || "—";
    const lang = data.lang || "ua";

    const text =
      "🆕 *Нова заявка — NF Permanent Makeup*\n\n" +
      `👤 *Ім'я:* ${name}\n` +
      `📱 *Телефон:* ${phone}\n` +
      `💉 *Послуга:* ${service}\n` +
      `📍 *Локація:* ${location}\n` +
      `📅 *Бажана дата:* ${date}\n\n` +
      `🌐 Мова сайту: ${lang}`;

    const tgRes = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: CHAT_ID, text, parse_mode: "Markdown" })
    });

    const tgData = await tgRes.json();
    if (!tgData.ok) {
      throw new Error(tgData.description || "Telegram API error");
    }

    return { statusCode: 200, headers: cors, body: JSON.stringify({ ok: true }) };
  } catch (err) {
    return { statusCode: 500, headers: cors, body: JSON.stringify({ ok: false, error: String(err.message || err) }) };
  }
};
