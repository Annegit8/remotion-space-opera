import { KokoroTTS } from "kokoro-js";
import fs from "fs";

const accentColor = "#f97316";
const toolName = "Treads ChaChing";
const voice = "af_bella";

// Leave imageFile: "" for watermarks-free procedural Aurora + Particles,
// OR drop any image into public/ and put its filename (e.g. "box.png") in imageFile!
const scenes = Array.of(
  {
    key: "hook",
    badge: "STOP MAKING VIDEOS",
    text: "A sixty-three-year-old struggling marketer went from spending hours creating videos to generating over three point two K using simple AI-powered Threads posts.",
    imageFile: ""
  },
  {
    key: "pain",
    badge: "THE OLD STRUGGLE",
    text: "If you are tired of recording videos, complicated editing, and burning money on paid ads without earning commissions, there is a much simpler way.",
    imageFile: ""
  },
  {
    key: "solution",
    badge: "TREADS CHACHING",
    text: "Introducing Treads ChaChing, the beginner-friendly A-to-Z blueprint by Jenelle and Ivana that turns short text posts into daily traffic and leads.",
    imageFile: ""
  },
  {
    key: "steps",
    badge: "AS SIMPLE AS 1-2-3",
    text: "Follow a simple twenty-minute daily routine: create engaging posts with AI, attract targeted followers, and monetize your attention without showing your face.",
    imageFile: ""
  },
  {
    key: "proof",
    badge: "REAL RESULTS",
    text: "Jenelle grew to over three thousand six hundred followers and hit one hundred thousand monthly views, while Ivana made one hundred fifty-five dollars from one single post.",
    imageFile: ""
  },
  {
    key: "bonuses",
    badge: "4 BONUSES + CHALLENGE",
    text: "You get the complete playbook, thirty ready-to-use posts, four exclusive bonuses, plus the live sixty-day Treads ChaChing Challenge.",
    imageFile: ""
  },
  {
    key: "cta",
    badge: "ONLY $22 TODAY",
    text: "Get five dollars off instantly at checkout and grab everything for just twenty-two dollars with a fourteen-day money-back guarantee. Tap the bio link now.",
    imageFile: ""
  }
);

console.log(`Loading Kokoro-82M TTS (${voice})...`);
const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", {
  dtype: "q8",
  device: "cpu",
});

let cursorSec = 0.25;
const timelineSegments = Array.of();

for (let i = 0; i < scenes.length; i++) {
  const s = scenes[i];
  const audioFile = `treads_seg_${i}.wav`;
  console.log(`Synthesizing [${i + 1}/${scenes.length}]: ${s.badge}...`);

  const audio = await tts.generate(s.text, { voice, speed: 1.02 });
  await audio.save(`./public/${audioFile}`);
  while (!fs.existsSync(`./public/${audioFile}`) || fs.statSync(`./public/${audioFile}`).size <= 44) {
    await new Promise((r) => setTimeout(r, 50));
  }

  const wav = fs.readFileSync(`./public/${audioFile}`);
  const exactDur = (wav.length - 44) / wav.readUInt32LE(28);
  const pauseAfter = 0.25;

  const validImg = s.imageFile && fs.existsSync(`./public/${s.imageFile}`) ? s.imageFile : "";

  timelineSegments.push({
    key: s.key,
    badge: s.badge,
    text: s.text,
    imageFile: validImg,
    audioFile,
    startSec: +cursorSec.toFixed(3),
    endSec: +(cursorSec + exactDur + pauseAfter).toFixed(3),
  });

  cursorSec += exactDur + pauseAfter;
}

const durationSec = Math.ceil(cursorSec + 0.5);
fs.writeFileSync("./src/treads-timeline.json", JSON.stringify({ toolName, accentColor, durationSec, segments: timelineSegments }, null, 2));
console.log(`✅ Done! Total video length: ${durationSec}s (Procedural + Optional Image mode)`);
