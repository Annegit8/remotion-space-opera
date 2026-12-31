import { KokoroTTS } from "kokoro-js";
import fs from "fs";

const accentColor = "#f97316";
const toolName = "Treads ChaChing";
const voice = "af_bella";

const scenes = Array.of(
  {
    key: "hook",
    badge: "STOP MAKING VIDEOS",
    text: "A sixty-three-year-old struggling marketer went from spending hours creating videos to generating over three point two K using simple AI-powered Threads posts.",
    prompt: "dramatic warm orange and dark slate abstract digital waves, glowing social media notification icons floating in 3d space, clean minimalist studio background, no text"
  },
  {
    key: "pain",
    badge: "THE OLD STRUGGLE",
    text: "If you are tired of recording videos, complicated editing, and burning money on paid ads without earning commissions, there is a much simpler way.",
    prompt: "moody dark desk with tangled camera cables and glowing orange rim light, minimalist dark aesthetic, cinematic studio lighting, no text"
  },
  {
    key: "solution",
    badge: "TREADS CHACHING",
    text: "Introducing Treads ChaChing, the beginner-friendly A-to-Z blueprint by Jenelle and Ivana that turns short text posts into daily traffic and leads.",
    prompt: "sleek glowing orange smartphone floating over a dark futuristic glass grid, warm golden light rays, clean 3d product background, no text"
  },
  {
    key: "steps",
    badge: "AS SIMPLE AS 1-2-3",
    text: "Follow a simple twenty-minute daily routine: create engaging posts with AI, attract targeted followers, and monetize your attention without showing your face.",
    prompt: "three glowing orange geometric pillars ascending in dark space, modern tech minimalism, warm amber highlights, no text"
  },
  {
    key: "proof",
    badge: "REAL RESULTS",
    text: "Jenelle grew to over three thousand six hundred followers and hit one hundred thousand monthly views, while Ivana made one hundred fifty-five dollars from one single post.",
    prompt: "abstract upward glowing orange light chart curves against deep charcoal background, warm celebration bokeh particles, no text"
  },
  {
    key: "bonuses",
    badge: "4 BONUSES + CHALLENGE",
    text: "You get the complete playbook, thirty ready-to-use posts, four exclusive bonuses, plus the live sixty-day Treads ChaChing Challenge.",
    prompt: "luxury dark gift box with glowing orange ribbon and golden light particles floating in dark studio, no text"
  },
  {
    key: "cta",
    badge: "ONLY $22 TODAY",
    text: "Get five dollars off instantly at checkout and grab everything for just twenty-two dollars with a fourteen-day money-back guarantee. Tap the link now!",
    prompt: "energetic radial burst of warm orange and gold light beams on deep black background, clean modern commercial backdrop, no text"
  }
);

const host = "https://image." + "pollinations.ai/prompt/";
console.log("1. Fetching 7 scene images from Pollinations API...");
for (let i = 0; i < scenes.length; i++) {
  const imgFile = `treads_bg_${i}.jpg`;
  const url = `${host}${encodeURIComponent(scenes[i].prompt)}?width=1080&height=1920&seed=${100 + i}&nologo=true`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(`./public/${imgFile}`, buf);
    scenes[i].imageFile = imgFile;
    console.log(`   Saved public/${imgFile}`);
  } catch (err) {
    console.log(`   Fallback gradient for scene ${i}: ${err.message}`);
    scenes[i].imageFile = "";
  }
}

console.log(`2. Loading Kokoro-82M TTS (${voice})...`);
const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", {
  dtype: "q8",
  device: "cpu",
});

let cursorSec = 0.25;
const timelineSegments = Array.of();

for (let i = 0; i < scenes.length; i++) {
  const s = scenes[i];
  const audioFile = `treads_seg_${i}.wav`;
  console.log(`   Synthesizing [${i + 1}/${scenes.length}]: ${s.badge}...`);

  const audio = await tts.generate(s.text, { voice, speed: 1.02 });
  await audio.save(`./public/${audioFile}`);
  while (!fs.existsSync(`./public/${audioFile}`) || fs.statSync(`./public/${audioFile}`).size <= 44) {
    await new Promise((r) => setTimeout(r, 50));
  }

  const wav = fs.readFileSync(`./public/${audioFile}`);
  const exactDur = (wav.length - 44) / wav.readUInt32LE(28);
  const pauseAfter = 0.25;

  timelineSegments.push({
    key: s.key,
    badge: s.badge,
    text: s.text,
    imageFile: s.imageFile,
    audioFile,
    startSec: +cursorSec.toFixed(3),
    endSec: +(cursorSec + exactDur + pauseAfter).toFixed(3),
  });

  cursorSec += exactDur + pauseAfter;
}

const durationSec = Math.ceil(cursorSec + 0.5);
fs.writeFileSync("./src/treads-timeline.json", JSON.stringify({ toolName, accentColor, durationSec, segments: timelineSegments }, null, 2));
console.log(`✅ Done! Total video length: ${durationSec}s`);
