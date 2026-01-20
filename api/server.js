import express from "express";
import cors from "cors";

const app = express();

app.use(cors({
  origin: ["https://skarabarmerci.bg", "https://www.skarabarmerci.bg"],
  methods: ["POST"],
}));

app.use(express.json());

// Accept both naming conventions (.env locally may use BOT_TOKEN / GROUP_CHAT_ID)
const TELEGRAM_TOKEN = process.env.TELEGRAM_TOKEN || process.env.BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID || process.env.GROUP_CHAT_ID;

if (!TELEGRAM_TOKEN || !CHAT_ID) {
  console.error("Missing TELEGRAM_TOKEN/TELEGRAM_CHAT_ID (or BOT_TOKEN/GROUP_CHAT_ID)");
}

app.post("/order", async (req, res) => {
  try {
    const order = req.body;

    const message =
      `🛒 НОВЫЙ ЗАКАЗ\n` +
      `📅 ${new Date().toLocaleString("ru-RU")}\n\n` +
      `📦 Позиции:\n${order.items?.join("\n") || "—"}\n\n` +
      `💰 Сумма: ${order.total || "-"}\n` +
      `📍 Адрес: ${order.address || "-"}\n` +
      `📞 Телефон: ${order.phone || "-"}`;

    const tgRes = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: CHAT_ID,
          text: message,
        }),
      }
    );

    if (!tgRes.ok) {
      const t = await tgRes.text();
      return res.status(500).json({ ok: false, error: t });
    }

    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("API listening on port", PORT);
});