import assert from "node:assert/strict";
import { test } from "node:test";
import { whatsappChatUrl } from "../whatsapp-link.js";

test("normalizes Indonesian phone numbers for WhatsApp chat links", () => {
  assert.equal(whatsappChatUrl("0812 3456-7890"), "https://wa.me/6281234567890");
  assert.equal(whatsappChatUrl("+62 (812) 3456-7890"), "https://wa.me/6281234567890");
  assert.equal(whatsappChatUrl("81234567890"), "https://wa.me/6281234567890");
  assert.equal(whatsappChatUrl("001-415-555-2671"), "https://wa.me/14155552671");
  assert.equal(whatsappChatUrl("wa.me/6281234567890"), "https://wa.me/6281234567890");
  assert.equal(whatsappChatUrl("https://wa.me/6281234567890"), "https://wa.me/6281234567890");
  assert.equal(whatsappChatUrl("https://api.whatsapp.com/send?phone=6281234567890"), "https://wa.me/6281234567890");
});

test("opens WhatsApp Business on Android with a WhatsApp web fallback", () => {
  assert.equal(
    whatsappChatUrl("0812 3456-7890", "Mozilla/5.0 (Linux; Android 14) Chrome/131"),
    "intent://send?phone=6281234567890#Intent;scheme=whatsapp;package=com.whatsapp.w4b;S.browser_fallback_url=https%3A%2F%2Fwa.me%2F6281234567890;end"
  );
  assert.equal(
    whatsappChatUrl("0812 3456-7890", "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)"),
    "https://wa.me/6281234567890"
  );
});

test("does not create WhatsApp links for missing, masked, or invalid numbers", () => {
  assert.equal(whatsappChatUrl(""), "");
  assert.equal(whatsappChatUrl("0812•••••321"), "");
  assert.equal(whatsappChatUrl("0812abc789"), "");
  assert.equal(whatsappChatUrl("12345"), "");
});
