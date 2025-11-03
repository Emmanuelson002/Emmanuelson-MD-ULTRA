// ♤ EMMANUELSON-MD-ULTRA ♤
// WhatsApp Bot using Baileys by Emmanuelson

import makeWASocket, {
  useMultiFileAuthState,
  makeCacheableSignalKeyStore,
  fetchLatestBaileysVersion,
  DisconnectReason
} from "@whiskeysockets/baileys";
import P from "pino";

async function startBot() {
  // Load auth state
  const { state, saveCreds } = await useMultiFileAuthState("./session");
  const { version } = await fetchLatestBaileysVersion();

  // Create socket connection
  const sock = makeWASocket({
    version,
    printQRInTerminal: false, // disable QR, we’ll use pairing code
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, P().child({ level: "fatal" })),
    },
    logger: P({ level: "silent" }),
  });

  // Connection updates
  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect } = update;
    if (connection === "close") {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      console.log("⚠️ Connection closed. Reconnecting...");
      if (shouldReconnect) startBot();
    } else if (connection === "open") {
      console.log("✅ EMMANUELSON-MD-ULTRA connected successfully!");
    }
  });

  sock.ev.on("creds.update", saveCreds);

  // Auto message reply
  sock.ev.on("messages.upsert", async (m) => {
    const msg = m.messages[0];
    if (!msg.message) return;
    const from = msg.key.remoteJid;
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text;

    if (!text) return;

    console.log("💬 Message from", from, ":", text);

    // Commands
    if (text.toLowerCase() === "hi") {
      await sock.sendMessage(from, { text: "👋 Hello! I’m *EMMANUELSON-MD-ULTRA* — your WhatsApp bot!" });
    }

    if (text.toLowerCase() === "ping") {
      await sock.sendMessage(from, { text: "🏓 Pong!" });
    }

    if (text.toLowerCase() === "help") {
      await sock.sendMessage(from, {
        text: `🧠 *EMMANUELSON-MD-ULTRA Commands*\n\nhi - Say hello\nping - Test bot\nhelp - Show this menu`,
      });
    }
  });
}

startBot();
