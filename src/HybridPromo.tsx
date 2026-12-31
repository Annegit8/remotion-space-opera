import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Audio, Video } from '@remotion/media';
import promo from './promo-timeline.json';

const h = React.createElement;

export const HybridPromo: React.FC<{ bgType?: 'none' | 'video' | 'image'; bgFile?: string }> = ({
  bgType = 'image',
  bgFile = 'now-it-sells.png',
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const currentSec = frame / fps;

  // Find active narration segment
  const activeSeg =
    promo.segments.find((s) => currentSec >= s.startSec && currentSec <= s.endSec) ||
    promo.segments[promo.segments.length - 1];

  const segStartFrame = Math.floor(activeSeg.startSec * fps);
  const pop = spring({
    frame: Math.max(0, frame - segStartFrame),
    fps,
    config: { damping: 14, stiffness: 130 },
  });

  // Subtle Ken Burns slow zoom for images or animated fallback
  const slowZoom = interpolate(frame, Array.of(0, durationInFrames), Array.of(1.0, 1.12));

  const feats = promo.segments.filter((s) => s.key.startsWith('feat_'));

  return h(AbsoluteFill, { style: { backgroundColor: '#030712' } },
    h(Audio, { src: staticFile('promo-voice.wav') }),

    // Layer 1: AI Background Video, AI Background Image (with slow zoom), or Animated Gradient
    bgType === 'video'
      ? h(Video, {
          src: staticFile(bgFile),
          loop: true,
          muted: true,
          style: { width: '100%', height: '100%', objectFit: 'cover' },
        })
      : bgType === 'image'
      ? h(Img, {
          src: staticFile(bgFile),
          style: {
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${slowZoom})`,
          },
        })
      : h(AbsoluteFill, {
          style: {
            background: `radial-gradient(circle at 50% 30%, ${promo.accentColor}33 0%, #030712 72%)`,
            transform: `scale(${slowZoom})`,
          },
        }),

    // Layer 2: Dark contrast vignette so crisp text is always 100% readable
    h(AbsoluteFill, {
      style: {
        background: 'linear-gradient(180deg, rgba(3,7,18,0.65) 0%, rgba(3,7,18,0.45) 50%, rgba(3,7,18,0.85) 100%)',
      },
    }),

    // Layer 3: Top Brand Title & Popping Section Pill
    h(AbsoluteFill, {
      style: {
        justifyContent: 'flex-start',
        alignItems: 'center',
        paddingTop: 150,
        pointerEvents: 'none',
      },
    },
      h('div', {
        style: {
          color: '#cbd5e1',
          fontFamily: 'sans-serif',
          fontWeight: 800,
          fontSize: 30,
          letterSpacing: 3,
          textTransform: 'uppercase',
          marginBottom: 18,
        },
      }, promo.toolName),
      h('div', {
        style: {
          backgroundColor: promo.accentColor,
          color: '#030712',
          fontFamily: 'sans-serif',
          fontWeight: 900,
          fontSize: 44,
          padding: '16px 38px',
          borderRadius: 999,
          transform: `scale(${pop})`,
          boxShadow: `0 0 35px ${promo.accentColor}88`,
        },
      }, activeSeg.badge)
    ),

    // Layer 4: Center Floating Glass Feature Checklist (active row highlights automatically!)
    h(AbsoluteFill, {
      style: {
        justifyContent: 'center',
        alignItems: 'center',
        padding: '0 64px',
        pointerEvents: 'none',
      },
    },
      h('div', {
        style: {
          width: '100%',
          backgroundColor: 'rgba(15, 23, 42, 0.72)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.14)',
          borderRadius: 28,
          padding: '36px 34px',
          boxShadow: '0 20px 50px rgba(0,0,0,0.65)',
        },
      },
        feats.map((f, i) => {
          const isActive = activeSeg.key === f.key;
          return h('div', {
            key: i,
            style: {
              display: 'flex',
              alignItems: 'center',
              backgroundColor: isActive ? `${promo.accentColor}28` : 'rgba(30, 41, 59, 0.65)',
              borderLeft: `8px solid ${isActive ? promo.accentColor : '#334155'}`,
              borderRadius: 16,
              padding: '24px 28px',
              marginBottom: i < feats.length - 1 ? 20 : 0,
              transform: isActive ? 'scale(1.03)' : 'scale(1)',
            },
          },
            h('span', {
              style: {
                color: promo.accentColor,
                fontSize: 36,
                fontWeight: 900,
                marginRight: 20,
              },
            }, '✓'),
            h('span', {
              style: {
                color: '#f8fafc',
                fontFamily: 'sans-serif',
                fontSize: 36,
                fontWeight: 800,
              },
            }, f.badge)
          );
        })
      )
    ),

    // Layer 5: Bottom Synced Narration Captions
    h(AbsoluteFill, {
      style: {
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 170,
        pointerEvents: 'none',
      },
    },
      h('div', {
        style: {
          backgroundColor: 'rgba(3, 7, 18, 0.88)',
          border: `2px solid ${promo.accentColor}`,
          borderRadius: 20,
          padding: '24px 36px',
          maxWidth: '88%',
          textAlign: 'center',
          color: '#f8fafc',
          fontFamily: 'sans-serif',
          fontWeight: 700,
          fontSize: 40,
          lineHeight: 1.38,
        },
      }, activeSeg.text)
    )
  );
};
