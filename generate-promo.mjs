import { KokoroTTS } from "kokoro-js";
import { ensureBrowser } from "@remotion/renderer";
import { execFileSync } from "child_process";
import fs from "fs";

const data = JSON.parse(fs.readFileSync("./promo-data.json", "utf8"));
const accent = data.accentColor || "#38bdf8";

// 1. Always generate a crisp, instant vector dashboard card (public/hero.svg)
const featSvg = data.features
  .map((f, i) => `
    <rect x="80" y="${290 + i * 135}" width="1120" height="105" rx="18" fill="#1e293b" />
    <rect x="80" y="${290 + i * 135}" width="10" height="105" rx="5" fill="${accent}" />
    <text x="125" y="${354 + i * 135}" fill="#f8fafc" font-family="sans-serif" font-size="34" font-weight="700">✓  ${f.badge}</text>
  `)
  .join("");

const svg = `<svg xmlns="http://w3.org" width="1280" height="800" viewBox="0 0 1280 800">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#020617"/>
    </linearGradient>
  </defs>
  <rect width="1280" height="800" fill="url(#bg)"/>
  <text x="80" y="130" fill="${accent}" font-family="sans-serif" font-size="26" font-weight="800" letter-spacing="4">FEATURED AI PLATFORM</text>
  <text x="80" y="215" fill="#ffffff" font-family="sans-serif" font-size="68" font-weight="900">${data.toolName}</text>
  ${featSvg}
</svg>`;
fs.writeFileSync("./public/hero.svg", svg);

// 2. Optionally capture live webpage screenshot if salesPageUrl is provided
let imageFile = "hero.svg";
if (data.salesPageUrl && data.salesPageUrl.startsWith("http")) {
  try {
    console.log(`Capturing live screenshot of ${data.salesPageUrl}...`);
    const browserInfo = await ensureBrowser();
    execFileSync(browserInfo.path, [
      "--headless=new",
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "--window-size=1280,800",
      "--screenshot=./public/hero.png",
      data.salesPageUrl
    ], { timeout: 15000 });
    if (fs.existsSync("./public/hero.png")) imageFile = "hero.png";
  } catch (e) {
    console.log("Using vector dashboard card (hero.svg).");
  }
}

// 3. Synthesize Kokoro TTS audio & segment timings
const segments = Array.of(
  { key: "hook", badge: data.toolName, text: data.hook },
  ...data.features.map((f, idx) => ({ key: `feat_${idx}`, badge: f.badge, text: f.narration })),
  { key: "cta", badge: "GET STARTED", text: data.cta }
);

const fullText = segments.map((s) => s.text).join(" ");
console.log(`Loading Kokoro-82M TTS (${data.voice || "af_bella"})...`);
const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", {
  dtype: "q8",
  device: "cpu",
});

const audio = await tts.generate(fullText, { voice: data.voice || "af_bella", speed: 1.02 });
audio.save("./public/promo-voice.wav");

const wav = fs.readFileSync("./public/promo-voice.wav");
const durationSec = Math.max(12, Math.ceil((wav.length - 44) / wav.readUInt32LE(28)) + 1);
const totalChars = segments.reduce((a, s) => a + s.text.length, 0);

let cur = 0.3;
const timelineSegments = segments.map((seg) => {
  const dur = (seg.text.length / totalChars) * (durationSec - 0.8);
  const item = {
    key: seg.key,
    badge: seg.badge,
    text: seg.text,
    startSec: +cur.toFixed(2),
    endSec: +(cur + dur).toFixed(2),
  };
  cur += dur;
  return item;
});

fs.writeFileSync(
  "./src/promo-timeline.json",
  JSON.stringify({
    toolName: data.toolName,
    accentColor: accent,
    imageFile,
    durationSec,
    segments: timelineSegments,
  }, null, 2)
);
console.log(`Saved ${imageFile}, promo-voice.wav (${durationSec}s), and src/promo-timeline.json!`);
