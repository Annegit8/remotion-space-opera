import React from 'react';
import { AbsoluteFill, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Audio } from '@remotion/media';
import data from './treads-timeline.json';

const h = React.createElement;

export const TreadsPromo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  const activeIdx = Math.max(0, data.segments.findIndex((s) => currentSec >= s.startSec && currentSec < s.endSec));
  const activeSeg = data.segments[activeIdx] || data.segments[data.segments.length - 1];

  const segStartFrame = Math.floor(activeSeg.startSec * fps);
  const segEndFrame = Math.ceil(activeSeg.endSec * fps);
  const localFrame = Math.max(0, frame - segStartFrame);
  const segDuration = Math.max(1, segEndFrame - segStartFrame);

  const badgePop = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 130 } });
  const sceneZoom = interpolate(localFrame, Array.of(0, segDuration), Array.of(1.0, 1.1), { extrapolateRight: 'clamp' });

  const highlights = Array.of(
    { label: 'No Videos, Editing, or Paid Ads', segKey: 'pain' },
    { label: '20-Min Daily AI Threads Routine', segKey: 'steps' },
    { label: '100K+ Monthly Views & $3.2K Proof', segKey: 'proof' },
    { label: '4 Bonuses + 60-Day Live Challenge', segKey: 'bonuses' }
  );

  return h(AbsoluteFill, { style: { backgroundColor: '#09090b' } },
    data.segments.map((seg, i) =>
      h(Sequence, { key: i, from: Math.round(seg.startSec * fps), durationInFrames: Math.ceil((seg.endSec - seg.startSec) * fps) },
        h(Audio, { src: staticFile(seg.audioFile) })
      )
    ),
    activeSeg.imageFile
      ? h(Img, { src: staticFile(activeSeg.imageFile), style: { width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${sceneZoom})` } })
      : h(AbsoluteFill, { style: { background: `radial-gradient(circle at 50% 25%, ${data.accentColor}44 0%, #09090b 75%)` } }),
    h(AbsoluteFill, { style: { background: 'linear-gradient(180deg, rgba(9,9,11,0.72) 0%, rgba(9,9,11,0.48) 45%, rgba(9,9,11,0.88) 100%)' } }),
    h(AbsoluteFill, { style: { justifyContent: 'flex-start', alignItems: 'center', paddingTop: 140, pointerEvents: 'none' } },
      h('div', { style: { color: '#fed7aa', fontFamily: 'sans-serif', fontWeight: 800, fontSize: 32, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 16 } }, data.toolName),
      h('div', { style: { backgroundColor: data.accentColor, color: '#ffffff', fontFamily: 'sans-serif', fontWeight: 900, fontSize: 42, padding: '16px 38px', borderRadius: 999, transform: `scale(${badgePop})`, boxShadow: `0 0 36px ${data.accentColor}99` } }, activeSeg.badge)
    ),
    h(AbsoluteFill, { style: { justifyContent: 'center', alignItems: 'center', padding: '0 60px', pointerEvents: 'none' } },
      h('div', { style: { width: '100%', backgroundColor: 'rgba(24, 24, 27, 0.76)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 28, padding: '34px 32px', boxShadow: '0 20px 50px rgba(0,0,0,0.7)' } },
        highlights.map((item, idx) => {
          const isLit = activeSeg.key === item.segKey || activeSeg.key === 'cta';
          return h('div', { key: idx, style: { display: 'flex', alignItems: 'center', backgroundColor: isLit ? `${data.accentColor}33` : 'rgba(39, 39, 42, 0.65)', borderLeft: `8px solid ${isLit ? data.accentColor : '#52525b'}`, borderRadius: 16, padding: '22px 26px', marginBottom: idx < highlights.length - 1 ? 18 : 0, transform: isLit ? 'scale(1.02)' : 'scale(1)' } },
            h('span', { style: { color: data.accentColor, fontSize: 34, fontWeight: 900, marginRight: 18 } }, '✓'),
            h('span', { style: { color: '#fafafa', fontFamily: 'sans-serif', fontSize: 34, fontWeight: 800 } }, item.label)
          );
        })
      )
    ),
    h(AbsoluteFill, { style: { justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 165, pointerEvents: 'none' } },
      h('div', { style: { backgroundColor: 'rgba(9, 9, 11, 0.90)', border: `2px solid ${data.accentColor}`, borderRadius: 20, padding: '24px 34px', maxWidth: '88%', textAlign: 'center', color: '#fafafa', fontFamily: 'sans-serif', fontWeight: 700, fontSize: 38, lineHeight: 1.38 } }, activeSeg.text)
    )
  );
};
