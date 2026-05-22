/**
 * ⚡ Next-Gen Chatbot (Gemini + Baileys)
 * Smart, multilingual, context-aware WhatsApp bot.
 * Behaves like ChatGPT — understands any language and keeps conversation memory.
 */

import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState,
  Browsers,
  delay,
  fetchLatestBaileysVersion,
} from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import axios from 'axios';
import dotenv from 'dotenv';
import pino from 'pino';
import qrcode from 'qrcode-terminal';
import http from 'http';

dotenv.config();

const GEMINI_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const AUTH_DIR = 'baileys_auth_info';
const PORT = process.env.PORT || 3000;

const logger = pino({ level: 'silent' });

if (!GEMINI_KEY) {
  console.error('❌ Missing GEMINI_API_KEY in .env');
  process.exit(1);
}

/* 🧠 Short-Term Context Memory (per user) */
const memory = new Map();
const MAX_MEMORY = 10; // last 10 messages per user

function updateMemory(user, role, text) {
  if (!memory.has(user)) memory.set(user, []);
  const conv = memory.get(user);
  conv.push({ role, text });
  if (conv.length > MAX_MEMORY) conv.shift();
  memory.set(user, conv);
}

function getMemoryPrompt(user) {
  const conv = memory.get(user) || [];
  if (conv.length === 0) return '';
  return conv
    .map(
      (msg) =>
        `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.text}`
    )
    .join('\n');
}

/* ⚙️ Generate reply using Gemini API */
async function getSmartReply(user, message, retries = 2) {
  const systemPrompt = `
You are a highly advanced conversational assistant.
Your tasks:
- Understand and reply naturally in the same language as the user.
- Be context-aware: use recent conversation history to stay consistent.
- Give clear, concise, and intelligent answers like ChatGPT.
- Never mention you are an AI or model.
- Support creative writing, factual questions, code, and reasoning.
`;

  const memoryContext = getMemoryPrompt(user);

  const prompt = `
${systemPrompt}

Conversation so far:
${memoryContext}

User: "${message}"
Assistant:
`;

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.7,
      topK: 40,
      topP: 0.9,
      maxOutputTokens: 512,
    },
  };

  try {
    const res = await axios.post(`${GEMINI_URL}?key=${GEMINI_KEY}`, payload, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 15000,
    });

    const reply =
      res.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      "I'm not sure about that yet -- could you rephrase?";

    // Save conversation context
    updateMemory(user, 'user', message);
    updateMemory(user, 'assistant', reply);

    return reply;
  } catch (err) {
    console.error('⚠️ Gemini Error:', err.response?.data?.error?.message || err.message);

    if (retries > 0) {
      await delay(1500);
      return getSmartReply(user, message, retries - 1);
    }

    return 'Sorry, something went wrong while generating the reply.';
  }
}

/* 🪄 WhatsApp Connection */
async function connectToWhatsApp() {
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    logger,
    auth: state,
    printQRInTerminal: false,
    browser: Browsers.macOS('Desktop'),
  });

  sock.ev.on('connection.update', async (update) => {
    const { connection, qr, lastDisconnect } = update;

    if (qr) {
      console.log('\n📱 Scan the QR code below:\n');
      qrcode.generate(qr, { small: true });
      console.log('\n⏳ Waiting for scan...');
    }

    if (connection === 'open') {
      console.log('\n✅ Smart Chatbot is ONLINE (Gemini-powered)');
      console.log(
        `📅 ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`
      );
    }

    if (connection === 'close') {
      const reason = lastDisconnect?.error instanceof Boom
        ? lastDisconnect.error.output.statusCode
        : 'Unknown';
      const shouldReconnect =
        lastDisconnect?.error instanceof Boom &&
        reason !== DisconnectReason.loggedOut;

      console.log(`⚠️ Connection closed (${reason}).`);
      if (shouldReconnect) {
        console.log('🔁 Reconnecting in 3s...');
        setTimeout(connectToWhatsApp, 3000);
      } else {
        console.log('🔴 Logged out. Delete auth folder and restart.');
        process.exit(0);
      }
    }
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;

    for (const msg of messages) {
      try {
        if (!msg.message) continue;
        if (msg.key.fromMe) continue;
        if (msg.key.remoteJid === 'status@broadcast') continue;

        const sender = msg.key.remoteJid;
        const messageText =
          msg.message.conversation ||
          msg.message.extendedTextMessage?.text ||
          msg.message.imageMessage?.caption ||
          msg.message.videoMessage?.caption ||
          '';

        if (!messageText.trim()) continue;

        console.log(`📩 [${sender}] → ${messageText}`);

        const reply = await getSmartReply(sender, messageText);
        console.log(`💬 [Bot] → ${reply}\n`);

        await sock.sendMessage(sender, { text: reply });
      } catch (err) {
        console.error('❌ Message handling error:', err.message);
      }
    }
  });

  return sock;
}

/* 🌍 Health Server */
http
  .createServer((req, res) => {
    if (req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          status: 'online',
          uptime: Math.floor(process.uptime()),
          timestamp: new Date().toISOString(),
          model: GEMINI_MODEL,
        })
      );
    } else {
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end('Smart Chatbot (Gemini) is running 🚀\n');
    }
  })
  .listen(PORT, () => console.log(`🌐 Health server at http://localhost:${PORT}`));

/* 🧩 Error Handling */
process.on('unhandledRejection', (err) =>
  console.error('Unhandled Rejection:', err)
);
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

/* 🚀 Start */
console.log('🚀 Starting Smart Chatbot (Gemini + Baileys)...\n');
connectToWhatsApp().catch((err) => {
  console.error('Failed to start bot:', err.message);
  process.exit(1);
});
