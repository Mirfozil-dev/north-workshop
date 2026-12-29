#!/usr/bin/env node
/**
 * Prints the chat ids of everyone who has recently messaged your Telegram bot.
 *
 * Usage:
 *   1. Put TELEGRAM_BOT_TOKEN=... in .env.local
 *   2. Open Telegram and send any message (e.g. "hi") to your bot
 *   3. Run: pnpm telegram:chat-id
 */

import { existsSync, readFileSync } from "node:fs";

function readEnvFile(file) {
  if (!existsSync(file)) return {};
  const out = {};
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

const env = {
  ...readEnvFile(".env"),
  ...readEnvFile(".env.local"),
  ...process.env,
};

const token = (env.TELEGRAM_BOT_TOKEN || "").trim();

if (!token || token.includes("your_bot_token")) {
  console.error(
    "TELEGRAM_BOT_TOKEN is missing.\n" +
      "Create a bot with @BotFather, then add TELEGRAM_BOT_TOKEN=... to .env.local",
  );
  process.exit(1);
}

let data;
try {
  const response = await fetch(
    `https://api.telegram.org/bot${token}/getUpdates`,
  );
  data = await response.json();
} catch (error) {
  console.error("Could not reach the Telegram API:", error.message);
  process.exit(1);
}

if (!data.ok) {
  console.error(
    "Telegram responded with an error:",
    data.description ?? JSON.stringify(data),
  );
  process.exit(1);
}

const chats = new Map();
for (const update of data.result ?? []) {
  const payload =
    update.message ??
    update.channel_post ??
    update.edited_message ??
    update.edited_channel_post ??
    update.my_chat_member ??
    update.chat_member;
  const chat = payload?.chat;
  if (chat) chats.set(chat.id, chat);
}

if (chats.size === 0) {
  console.log(
    "No messages found yet.\n" +
      "Open Telegram, send any message to your bot (e.g. \"hi\"), then run this again.",
  );
  process.exit(0);
}

console.log("Chats that recently messaged your bot:\n");
for (const [id, chat] of chats) {
  const name =
    chat.title ??
    chat.username ??
    [chat.first_name, chat.last_name].filter(Boolean).join(" ") ??
    "(no name)";
  console.log(`${String(chat.type).padEnd(10)} ${String(id).padEnd(16)} ${name}`);
}

console.log(
  "\nAdd the id of your private chat (or group/channel) to .env.local:\n" +
    "TELEGRAM_CHAT_ID=<id>",
);
