import React, { useMemo } from 'react';
import { AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Audio } from '@remotion/media';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import promo from './promo-timeline.json';

const h = React.createElement;

const ShowcaseCard: React.FC<{ accentColor: string }> = ({ accentColor }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 800;
    const ctx = canvas.getContext('2d')!;

    const grad = ctx.createLinearGradient(0, 0, 1280, 800);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(1, '#020617');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1280, 800);

    ctx.fillStyle = accentColor;
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('FEATURED AI PLATFORM', 80, 120);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 66px sans-serif';
    ctx.fillText(promo.toolName, 80, 205);

    const feats = promo.segments.filter((s) => s.key.startsWith('feat_'));
    feats.forEach((f, i) => {
      const y = 275 + i * 145;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(80, y, 1120, 110);
      ctx.fillStyle = accentColor;
      ctx.fillRect(80, y, 12, 110);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 36px sans-serif';
      ctx.fillText(`✓   ${f.badge}`, 125, y + 68);
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [accentColor]);

  const rotY = Math.sin(frame * 0.035) * 0.24;
  const rotX = Math.cos(frame * 0.025) * 0.08;
  const posY = 1.4 + Math.sin(frame * 0.05) * 0.22;
  const zoomZ = interpolate(
    frame,
    Array.of(0, 30, durationInFrames - 30, durationInFrames),
    Array.of(-2.5, 0, 0.3, 0.8),
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return h('group', { position: Array.of(0, posY, zoomZ), rotation: Array.of(rotX, rotY, 0) },
    h('mesh', null,
      h('boxGeometry', { args: Array.of(6.6, 4.3, 0.28) }),
      h('meshStandardMaterial', { color: '#0f172a', metalness: 0.85, roughness: 0.2 })
    ),
    h('mesh', { position: Array.of(0, 0, -0.02) },
      h('boxGeometry', { args: Array.of(6.78, 4.48, 0.2) }),
      h('meshBasicMaterial', { color: accentColor })
    ),
    h('mesh', { position: Array.of(0, 0, 0.16) },
      h('planeGeometry', { args: Array.of(6.2, 3.9) }),
      h('meshBasicMaterial', { map: texture })
    )
  );
};

const StudioFloor: React.FC<{ accentColor: string }> = ({ accentColor }) => {
  const frame = useCurrentFrame();
  const scrollZ = (frame * 0.06) % 2;
  return h('group', { position: Array.of(0, -2.2, scrollZ) },
    h('gridHelper', { args: Array.of(40, 20, accentColor, '#1e293b') })
  );
};

export const ToolReview: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const currentSec = frame / fps;

  const activeSeg =
    promo.segments.find((s) => currentSec >= s.startSec && currentSec <= s.endSec) ||
    promo.segments[promo.segments.length - 1];

  const segStartFrame = Math.floor(activeSeg.startSec * fps);
  const badgePop = spring({
    frame: Math.max(0, frame - segStartFrame),
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  return h(AbsoluteFill, { style: { backgroundColor: '#040711' } },
    h(Audio, { src: staticFile('promo-voice.wav') }),

    h(ThreeCanvas, {
      width,
      height,
      camera: { position: Array.of(0, 0.6, 15.2), fov: 50 },
      style: { backgroundColor: '#040711' },
    },
      h('fog', { attach: 'fog', args: Array.of('#040711', 12, 32) }),
      h('ambientLight', { intensity: 0.9 }),
      h('directionalLight', { position: Array.of(8, 12, 10), intensity: 2.0, color: '#ffffff' }),
      h('directionalLight', { position: Array.of(-8, 4, 8), intensity: 1.4, color: promo.accentColor }),
      h(StudioFloor, { accentColor: promo.accentColor }),
      h(ShowcaseCard, { accentColor: promo.accentColor })
    ),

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
          color: '#94a3b8',
          fontFamily: 'sans-serif',
          fontWeight: 700,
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
          transform: `scale(${badgePop})`,
          boxShadow: `0 0 35px ${promo.accentColor}88`,
        },
      }, activeSeg.badge)
    ),

    h(AbsoluteFill, {
      style: {
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 180,
        pointerEvents: 'none',
      },
    },
      h('div', {
        style: {
          backgroundColor: 'rgba(15, 23, 42, 0.86)',
          border: `2px solid ${promo.accentColor}`,
          borderRadius: 20,
          padding: '24px 36px',
          maxWidth: '86%',
          textAlign: 'center',
          color: '#f8fafc',
          fontFamily: 'sans-serif',
          fontWeight: 700,
          fontSize: 40,
          lineHeight: 1.38,
          boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
        },
      }, activeSeg.text)
    )
  );
};
