import { KokoroTTS } from "kokoro-js";
import fs from "fs";

const lines = [
  "Episode Four. A new deterministic pipeline.",
  "Powered by code instead of random pixels, automated engines achieve frame-accurate consistency across the galaxy.",
  "Engaging hyperspace jump. Starfighter squadron entering sector seven."
];

console.log("Loading Kokoro-82M TTS model...");
const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", {
  dtype: "q8",
  device: "cpu",
});

console.log("Synthesizing narration...");
const audio = await tts.generate(lines.join(" "), { voice: "bm_george", speed: 1.05 });
audio.save("./public/narration.wav");

const wav = fs.readFileSync("./public/narration.wav");
const durationSec = Math.max(10, Math.ceil((wav.length - 44) / wav.readUInt32LE(28)) + 1);
const totalChars = lines.reduce((a, l) => a + l.length, 0);
let cur = 0.3;
const captions = lines.map((text) => {
  const dur = (text.length / totalChars) * (durationSec - 0.8);
  const item = { text, startSec: +cur.toFixed(2), endSec: +(cur + dur).toFixed(2) };
  cur += dur;
  return item;
});

fs.writeFileSync("./src/timeline.json", JSON.stringify({ durationSec, captions }, null, 2));
console.log("Saved narration.wav and timeline.json");
