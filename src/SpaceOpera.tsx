import React, { useLayoutEffect, useMemo, useRef } from 'react';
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
      camera: { position: Array.of(0, 0, 15), fov: interpolate(jp, [0, 1], [60, 105]) },
      style: { backgroundColor: '#020308' }
    },
      h('ambientLight', { intensity: 0.7 }),
      h('directionalLight', { position: Array.of(0, 0, 15), intensity: 2.2, color: '#ffffff' }),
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
