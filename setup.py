import os, subprocess

for d in [".devcontainer", "src", "public", "out"]:
    os.makedirs(d, exist_ok=True)

open(".devcontainer/devcontainer.json", "w").write("""{
  "name": "Remotion Space Opera Studio",
  "image": "https://microsoft.com",
  "postCreateCommand": "sudo apt-get update && sudo apt-get install -y libnss3 libdbus-1-3 libatk1.0-0 libasound2 libxrandr2 libxkbcommon-dev libxfixes3 libxcomposite1 libxdamage1 libgbm-dev libcups2 libcairo2 libpango-1.0-0 libatk-bridge2.0-0 && npm install && npx remotion browser ensure",
  "postAttachCommand": "npx remotion studio src/index.ts --port 3000",
  "forwardPorts":,
  "portsAttributes": {
    "3000": { "label": "Remotion Studio", "onAutoForward": "openBrowser" }
  }
}
""")

open("package.json", "w").write("""{
  "name": "remotion-space-opera",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "npx remotion studio src/index.ts --port 3000",
    "tts": "node generate-audio.mjs",
    "render": "npx remotion render src/index.ts SpaceOpera out/space-opera.mp4 --gl=swangle --concurrency=2 --crf=20 --pixel-format=yuv420p"
  },
  "dependencies": {
    "@react-three/drei": "^9.114.0",
    "@react-three/fiber": "^8.17.10",
    "@remotion/cli": "^4.0.0",
    "@remotion/three": "^4.0.0",
    "@types/react": "^18.3.12",
    "@types/three": "^0.169.0",
    "kokoro-js": "^1.2.1",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "remotion": "^4.0.0",
    "three": "^0.169.0",
    "typescript": "^5.6.3"
  }
}
""")

open("generate-audio.mjs", "w").write("""import { KokoroTTS } from "kokoro-js";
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
""")

open("src/index.ts", "w").write("""import { registerRoot } from 'remotion';
import { RemotionRoot } from './Root';
registerRoot(RemotionRoot);
""")

open("src/Root.tsx", "w").write("""import React from 'react';
import { Composition } from 'remotion';
import { SpaceOpera } from './SpaceOpera';
import timeline from './timeline.json';

export const RemotionRoot: React.FC = () => {
  const fps = 30;
  return React.createElement(Composition, {
    id: 'SpaceOpera',
    component: SpaceOpera,
    durationInFrames: Math.max(330, timeline.durationSec * fps),
    fps,
    width: 1080,
    height: 1920,
  });
};
""")

open("src/SpaceOpera.tsx", "w").write("""import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import timeline from './timeline.json';

const h = React.createElement;
const rnd = (s: number) => { const x = Math.sin(s * 9999.91) * 10000; return x - Math.floor(x); };

const Starfield: React.FC<{ dist: number; len: number; hyper: boolean }> = ({ dist, len, hyper }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = 650;
  const stars = useMemo(() => Array.from({ length: count }, (_, i) => {
    const a = rnd(i + 1) * Math.PI * 2;
    const r = 4 + rnd(i + 101) * 48;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r, z0: rnd(i + 201) * 200 };
  }), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    if (!ref.current) return;
    stars.forEach((s, i) => {
      dummy.position.set(s.x, s.y, ((s.z0 + dist) % 200) - 180);
      dummy.scale.set(1, 1, len);
      dummy.updateMatrix();
      ref.current!.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [stars, dist, len, dummy]);

  return h('instancedMesh', { ref, args: [undefined, undefined, count] },
    h('boxGeometry', { args: [0.12, 0.12, 1] }),
    h('meshBasicMaterial', { color: hyper ? '#a5d8ff' : '#ffffff' })
  );
};

const Starfighter: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  const p = interpolate(f, [0, 110], [0, 1], { extrapolateRight: 'clamp' });
  return h('group', {
    position: [
      interpolate(p, [0, 0.5, 1], [-8, 0.5, 10]),
      interpolate(p, [0, 0.5, 1], [-4, -0.5, 5]),
      interpolate(p, [0, 0.6, 1], [-65, 4, 22])
    ],
    rotation: [interpolate(p, [0, 1], [0.15, -0.25]), 0.35, interpolate(p, [0, 0.5, 1], [-0.45, 0.25, 0.7])]
  },
    h('mesh', { rotation: [Math.PI / 2, 0, 0] },
      h('coneGeometry', { args: [0.65, 4.2, 6] }),
      h('meshStandardMaterial', { color: '#cfd8dc', metalness: 0.7, roughness: 0.3 })
    ),
    h('mesh', { position: [0, 0, 0.4], rotation: [0, 0, 0.28] },
      h('boxGeometry', { args: [5.4, 0.08, 1.2] }),
      h('meshStandardMaterial', { color: '#90a4ae', metalness: 0.6, roughness: 0.4 })
    ),
    h('mesh', { position: [0, 0, 0.4], rotation: [0, 0, -0.28] },
      h('boxGeometry', { args: [5.4, 0.08, 1.2] }),
      h('meshStandardMaterial', { color: '#90a4ae', metalness: 0.6, roughness: 0.4 })
    ),
    h('mesh', { position: [-0.45, 0.15, 2.0] },
      h('sphereGeometry', { args: [0.24, 12, 12] }),
      h('meshBasicMaterial', { color: '#38bdf8' })
    ),
    h('mesh', { position: [0.45, 0.15, 2.0] },
      h('sphereGeometry', { args: [0.24, 12, 12] }),
      h('meshBasicMaterial', { color: '#38bdf8' })
    )
  );
};

export const SpaceOpera: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const crawlDur = Math.floor(durationInFrames * 0.52);
  const jumpStart = crawlDur - 10;
  const flybyStart = Math.floor(durationInFrames * 0.68);

  const jp = interpolate(frame, [jumpStart, jumpStart + 35, flybyStart - 10, flybyStart + 5], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp'
  });
  const boost = Math.max(0, frame - jumpStart);
  const dist = frame * 0.4 + Math.pow(Math.min(boost, 60), 2) * 0.12;

  const ty = interpolate(frame, [0, crawlDur], [520, -650], { extrapolateRight: 'clamp' });
  const op = interpolate(frame, [0, 15, crawlDur - 25, crawlDur], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp'
  });

  const sec = frame / fps;
  const cap = timeline.captions.find((c) => sec >= c.startSec && sec <= c.endSec);

  return h(AbsoluteFill, { style: { backgroundColor: '#000' } },
    h(Audio, { src: staticFile('narration.wav') }),
    h(ThreeCanvas, {
      width, height,
      camera: { position:, fov: interpolate(jp, [0, 1], [60, 105]) },
      style: { backgroundColor: '#020308' }
    },
      h('ambientLight', { intensity: 0.7 }),
      h('directionalLight', { position:, intensity: 2.2, color: '#ffffff' }),
      h('directionalLight', { position: [-10, -5, -10], intensity: 0.8, color: '#38bdf8' }),
      h(Starfield, { dist, len: interpolate(jp, [0, 1], [0.25, 30]), hyper: jp > 0.2 }),
      h(Starfighter, { start: flybyStart })
    ),
    h(Sequence, { from: 0, durationInFrames: crawlDur },
      h(AbsoluteFill, { style: { justifyContent: 'center', alignItems: 'center', perspective: '420px', overflow: 'hidden' } },
        h('div', {
          style: {
            width: '74%', color: '#FFE81F', fontFamily: 'sans-serif', fontWeight: 800,
            fontSize: 40, lineHeight: 1.5, textAlign: 'justify', opacity: op,
            transform: `rotateX(26deg) translateY(${ty}px)`, transformOrigin: '50% 100%'
          }
        },
          h('p', { style: { textAlign: 'center', fontSize: 52, marginBottom: 28 } }, 'EPISODE IV - A NEW DETERMINISTIC PIPELINE'),
          h('p', null, 'Powered by code instead of random pixels, automated engines achieve frame-accurate consistency across the galaxy.')
        )
      )
    ),
    cap ? h(AbsoluteFill, { style: { justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 180 } },
      h('div', {
        style: {
          backgroundColor: 'rgba(0,0,0,0.72)', border: '2px solid #FFE81F', borderRadius: 16,
          padding: '20px 32px', maxWidth: '86%', textAlign: 'center', color: '#FFE81F',
          fontFamily: 'sans-serif', fontWeight: 800, fontSize: 42, lineHeight: 1.35
        }
      }, cap.text)
    ) : null
  );
};
""")

print("1. Files created cleanly!")
for cmd in [
    "sudo apt-get update -qq && sudo apt-get install -y -qq libnss3 libdbus-1-3 libatk1.0-0 libasound2 libxrandr2 libxkbcommon-dev libxfixes3 libxcomposite1 libxdamage1 libgbm-dev libcups2 libcairo2 libpango-1.0-0 libatk-bridge2.0-0",
    "npm install --silent",
    "npx remotion browser ensure",
    "node generate-audio.mjs"
]:
    print("Running:", cmd[:50])
    subprocess.run(cmd, shell=True, check=True)

print("ALL DONE! Run: npm run dev  OR  npm run render")
