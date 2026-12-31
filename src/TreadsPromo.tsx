import React from 'react';
import { AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Audio } from '@remotion/media';
import data from './treads-timeline.json';

const h = React.createElement;

const EarningsChartStage: React.FC<{ accent: string; pop: number; progress: number }> = ({ accent, pop, progress }) => {
  const drawLength = interpolate(progress, new Array(0, 0.75), new Array(820, 0), { extrapolateRight: 'clamp' });
  const countVal = (interpolate(progress, new Array(0, 0.7), new Array(0, 3.2), { extrapolateRight: 'clamp' })).toFixed(1);

  return h('div', {
    style: {
      width: '100%',
      backgroundColor: '#ffffff',
      borderRadius: 36,
      padding: '44px 36px',
      boxShadow: '0 25px 60px rgba(0,0,0,0.35)',
      transform: `scale(${0.92 + pop * 0.08})`,
      textAlign: 'left',
    },
  },
    h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 } },
      h('span', { style: { backgroundColor: '#ffedd5', color: '#c2410c', fontSize: 24, fontWeight: 800, padding: '8px 18px', borderRadius: 999 } }, 'AGE 63 • ZERO VIDEO'),
      h('span', { style: { color: '#16a34a', fontSize: 26, fontWeight: 900 } }, '▲ +448% GROWTH')
    ),
    h('div', { style: { color: '#09090b', fontSize: 108, fontWeight: 900, lineHeight: 1.05, letterSpacing: -2 } }, `$${countVal}K+`),
    h('div', { style: { color: '#52525b', fontSize: 30, fontWeight: 700, marginBottom: 24 } }, 'Affiliate Commissions & Digital Sales'),
    h('svg', { viewBox: '0 0 700 220', style: { width: '100%', height: 210, overflow: 'visible' } },
      h('defs', null,
        h('linearGradient', { id: 'chartFill', x1: '0', y1: '0', x2: '0', y2: '1' },
          h('stop', { offset: '0%', stopColor: accent, stopOpacity: '0.35' }),
          h('stop', { offset: '100%', stopColor: accent, stopOpacity: '0.0' })
        )
      ),
      h('line', { x1: 0, y1: 50, x2: 700, y2: 50, stroke: '#e4e4e7', strokeWidth: 2, strokeDasharray: '8 8' }),
      h('line', { x1: 0, y1: 125, x2: 700, y2: 125, stroke: '#e4e4e7', strokeWidth: 2, strokeDasharray: '8 8' }),
      h('line', { x1: 0, y1: 195, x2: 700, y2: 195, stroke: '#e4e4e7', strokeWidth: 2 }),
      h('path', {
        d: 'M 10 185 Q 160 175, 260 135 T 480 65 T 690 15 L 690 195 L 10 195 Z',
        fill: 'url(#chartFill)',
        opacity: progress > 0.15 ? 1 : 0,
      }),
      h('path', {
        d: 'M 10 185 Q 160 175, 260 135 T 480 65 T 690 15',
        fill: 'none',
        stroke: accent,
        strokeWidth: 12,
        strokeLinecap: 'round',
        strokeDasharray: 820,
        strokeDashoffset: drawLength,
      })
    )
  );
};

const PainCardsStage: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const pains = new Array(
    { title: 'Hours Recording Videos', sub: 'Camera setup, retakes & burnout' },
    { title: 'Complicated Editing', sub: 'Timelines, cuts & captions' },
    { title: 'Burning Cash on Ads', sub: 'Zero guaranteed commissions' }
  );

  return h('div', { style: { width: '100%', display: 'flex', flexDirection: 'column', gap: 20 } },
    pains.map((p, idx) => {
      const s = spring({ frame: Math.max(0, localFrame - idx * 10), fps, config: { damping: 14, stiffness: 140 } });
      const slideX = interpolate(s, new Array(0, 1), new Array(idx % 2 === 0 ? -90 : 90, 0));
      return h('div', {
        key: idx,
        style: {
          backgroundColor: '#ffffff',
          borderLeft: '14px solid #ef4444',
          borderRadius: 24,
          padding: '26px 30px',
          boxShadow: '0 18px 40px rgba(0,0,0,0.35)',
          transform: `translateX(${slideX}px) scale(${0.92 + s * 0.08})`,
          opacity: s,
          display: 'flex',
          alignItems: 'center',
        },
      },
        h('div', {
          style: {
            width: 56,
            height: 56,
            borderRadius: 16,
            backgroundColor: '#fee2e2',
            color: '#dc2626',
            fontSize: 32,
            fontWeight: 900,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: 22,
            flexShrink: 0,
          },
        }, '✕'),
        h('div', { style: { textAlign: 'left' } },
          h('div', { style: { color: '#09090b', fontSize: 34, fontWeight: 900 } }, p.title),
          h('div', { style: { color: '#71717a', fontSize: 25, fontWeight: 600, marginTop: 4 } }, p.sub)
        )
      );
    })
  );
};

const PhoneMockupStage: React.FC<{ accent: string; pop: number; localFrame: number; mode: 'solution' | 'steps' }> = ({
  accent,
  pop,
  localFrame,
  mode,
}) => {
  const scrollY = interpolate(localFrame, new Array(0, 210), new Array(0, -140), { extrapolateRight: 'clamp' });
  const posts = new Array(
    { handle: '@jenelle_threads', tag: 'STEP 1 • AI HOOK', body: 'You do not need a camera to build a 3,600+ audience. Just 3 short text posts a day...', likes: '1.2K', views: '20.7K' },
    { handle: '@jenelle_threads', tag: 'STEP 2 • ATTRACT', body: 'To everyone tired of editing videos for hours with zero sales—here is the 20-min routine:', likes: '842', views: '16.1K' },
    { handle: '@ivana_digital', tag: 'STEP 3 • MONETIZE', body: 'Tested ONE simple text post using this exact blueprint and made $155 in digital sales!', likes: '619', views: '10.1K' }
  );

  return h('div', {
    style: {
      width: 680,
      height: 760,
      backgroundColor: '#18181b',
      borderRadius: 54,
      padding: 18,
      boxShadow: '0 30px 70px rgba(0,0,0,0.55), 0 0 0 4px #3f3f46',
      transform: `scale(${0.9 + pop * 0.1})`,
      overflow: 'hidden',
      position: 'relative',
    },
  },
    h('div', {
      style: {
        width: '100%',
        height: '100%',
        backgroundColor: '#fafafa',
        borderRadius: 40,
        overflow: 'hidden',
        padding: '28px 26px',
        boxSizing: 'border-box',
      },
    },
      h('div', {
        style: {
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '2px solid #e4e4e7',
          paddingBottom: 16,
          marginBottom: 20,
        },
      },
        h('span', { style: { color: '#09090b', fontSize: 30, fontWeight: 900 } }, mode === 'solution' ? 'Treads ChaChing' : '20-Min Daily Routine'),
        h('span', { style: { backgroundColor: accent, color: '#fff', fontSize: 22, fontWeight: 800, padding: '6px 16px', borderRadius: 999 } }, 'LIVE FEED')
      ),
      h('div', { style: { transform: `translateY(${scrollY}px)`, display: 'flex', flexDirection: 'column', gap: 18 } },
        posts.map((post, i) =>
          h('div', {
            key: i,
            style: {
              backgroundColor: '#ffffff',
              border: '2px solid #e4e4e7',
              borderRadius: 24,
              padding: '22px',
              textAlign: 'left',
              boxShadow: '0 6px 18px rgba(0,0,0,0.05)',
            },
          },
            h('div', { style: { display: 'flex', justifyContent: 'space-between', marginBottom: 10 } },
              h('span', { style: { color: '#09090b', fontSize: 24, fontWeight: 800 } }, post.handle),
              h('span', { style: { color: accent, fontSize: 21, fontWeight: 900 } }, post.tag)
            ),
            h('div', { style: { color: '#27272a', fontSize: 25, fontWeight: 600, lineHeight: 1.38, marginBottom: 14 } }, post.body),
            h('div', { style: { display: 'flex', gap: 24, color: '#71717a', fontSize: 22, fontWeight: 700 } },
              h('span', null, `♥ ${post.likes}`),
              h('span', { style: { color: accent } }, `▶ ${post.views} views`)
            )
          )
        )
      )
    )
  );
};

const ProofGridStage: React.FC<{ accent: string; pop: number }> = ({ accent, pop }) => {
  return h('div', {
    style: {
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      gap: 20,
      transform: `scale(${0.92 + pop * 0.08})`,
    },
  },
    h('div', { style: { display: 'flex', gap: 20 } },
      h('div', { style: { flex: 1, backgroundColor: '#ffffff', borderRadius: 28, padding: '34px 24px', textAlign: 'center', boxShadow: '0 18px 40px rgba(0,0,0,0.3)' } },
        h('div', { style: { color: accent, fontSize: 64, fontWeight: 900, lineHeight: 1 } }, '100K+'),
        h('div', { style: { color: '#3f3f46', fontSize: 26, fontWeight: 800, marginTop: 10 } }, 'Monthly Views')
      ),
      h('div', { style: { flex: 1, backgroundColor: '#ffffff', borderRadius: 28, padding: '34px 24px', textAlign: 'center', boxShadow: '0 18px 40px rgba(0,0,0,0.3)' } },
        h('div', { style: { color: '#09090b', fontSize: 64, fontWeight: 900, lineHeight: 1 } }, '3,675'),
        h('div', { style: { color: '#3f3f46', fontSize: 26, fontWeight: 800, marginTop: 10 } }, 'Followers in 60d')
      )
    ),
    h('div', {
      style: {
        backgroundColor: '#09090b',
        border: `3px solid ${accent}`,
        borderRadius: 28,
        padding: '32px',
        textAlign: 'center',
        boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
      },
    },
      h('div', { style: { color: '#fdba74', fontSize: 25, fontWeight: 800, letterSpacing: 2, marginBottom: 8 } }, 'CASE STUDY PROOF'),
      h('div', { style: { color: '#ffffff', fontSize: 58, fontWeight: 900 } }, '$155 From 1 Post'),
      h('div', { style: { color: '#d4d4d8', fontSize: 27, fontWeight: 600, marginTop: 8 } }, '10,133 views from a single AI-assisted post')
    )
  );
};

const OfferTicketStage: React.FC<{ accent: string; pop: number; localFrame: number; isCta: boolean }> = ({
  accent,
  pop,
  localFrame,
  isCta,
}) => {
  const pulse = 1 + Math.sin(localFrame * 0.2) * 0.035;
  return h('div', {
    style: {
      width: '100%',
      backgroundColor: '#ffffff',
      borderRadius: 36,
      padding: '42px 34px',
      textAlign: 'center',
      boxShadow: '0 28px 65px rgba(0,0,0,0.45)',
      transform: `scale(${0.92 + pop * 0.08})`,
    },
  },
    !isCta
      ? h('div', null,
          h('div', { style: { color: accent, fontSize: 28, fontWeight: 900, letterSpacing: 2, marginBottom: 18 } }, 'COMPLETE BUNDLE + 4 BONUSES'),
          Array.of('✓ Complete Threads Playbook + 30 Posts', '✓ 2 Private Marketer Communities', '✓ 60-Day Live ChaChing Challenge').map((line, idx) =>
            h('div', {
              key: idx,
              style: {
                backgroundColor: '#fff7ed',
                borderLeft: `8px solid ${accent}`,
                color: '#09090b',
                fontSize: 30,
                fontWeight: 800,
                textAlign: 'left',
                padding: '20px 22px',
                borderRadius: 16,
                marginBottom: idx < 2 ? 14 : 0,
              },
            }, line)
          )
        )
      : h('div', null,
          h('div', { style: { color: '#71717a', fontSize: 30, fontWeight: 700, textDecoration: 'line-through' } }, 'Full Price $27'),
          h('div', { style: { color: '#09090b', fontSize: 118, fontWeight: 900, lineHeight: 1, margin: '6px 0' } }, '$22'),
          h('div', { style: { color: '#16a34a', fontSize: 27, fontWeight: 800, marginBottom: 24 } }, '$5 OFF Instant Discount • 14-Day Guarantee'),
          h('div', {
            style: {
              backgroundColor: accent,
              color: '#ffffff',
              fontSize: 38,
              fontWeight: 900,
              padding: '24px 30px',
              borderRadius: 22,
              transform: `scale(${pulse})`,
              boxShadow: `0 12px 30px ${accent}77`,
            },
          }, 'TAP THE BIO LINK NOW →')
        )
  );
};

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
  const progress = Math.min(1, localFrame / segDuration);

  const pop = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 135 } });
  const isLightTheme = activeIdx % 2 === 1;
  const bgGradient = isLightTheme
    ? 'linear-gradient(180deg, #fff7ed 0%, #ffedd5 100%)'
    : 'linear-gradient(180deg, #18181b 0%, #09090b 100%)';

  return h(AbsoluteFill, { style: { background: bgGradient, fontFamily: 'sans-serif' } },
    h(Audio, { src: staticFile('upbeat-bgm.wav'), volume: 0.22, loop: true }),
    data.segments.map((seg, i) =>
      h(Sequence, { key: i, from: Math.round(seg.startSec * fps), durationInFrames: Math.ceil((seg.endSec - seg.startSec) * fps) },
        h(Audio, { src: staticFile(seg.audioFile) })
      )
    ),
    h(AbsoluteFill, { style: { justifyContent: 'flex-start', alignItems: 'center', paddingTop: 120, pointerEvents: 'none' } },
      h('div', {
        style: {
          color: isLightTheme ? '#9a3412' : '#fdba74',
          fontWeight: 900,
          fontSize: 30,
          letterSpacing: 3,
          textTransform: 'uppercase',
          marginBottom: 14,
        },
      }, data.toolName),
      h('div', {
        style: {
          backgroundColor: data.accentColor,
          color: '#ffffff',
          fontWeight: 900,
          fontSize: 40,
          padding: '14px 36px',
          borderRadius: 999,
          transform: `scale(${pop})`,
          boxShadow: `0 10px 28px ${data.accentColor}66`,
        },
      }, activeSeg.badge)
    ),
    h(AbsoluteFill, { style: { justifyContent: 'center', alignItems: 'center', padding: '0 54px', pointerEvents: 'none' } },
      activeSeg.key === 'hook'
        ? h(EarningsChartStage, { accent: data.accentColor, pop, progress })
        : activeSeg.key === 'pain'
        ? h(PainCardsStage, { localFrame, fps })
        : activeSeg.key === 'solution' || activeSeg.key === 'steps'
        ? h(PhoneMockupStage, { accent: data.accentColor, pop, localFrame, mode: activeSeg.key })
        : activeSeg.key === 'proof'
        ? h(ProofGridStage, { accent: data.accentColor, pop })
        : h(OfferTicketStage, { accent: data.accentColor, pop, localFrame, isCta: activeSeg.key === 'cta' })
    ),

    h(AbsoluteFill, { style: { justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 145, pointerEvents: 'none' } },
      h('div', {
        style: {
          backgroundColor: 'rgba(9, 9, 11, 0.92)',
          border: `3px solid ${data.accentColor}`,
          borderRadius: 22,
          padding: '22px 32px',
          maxWidth: '88%',
          textAlign: 'center',
          color: '#ffffff',
          fontWeight: 700,
          fontSize: 36,
          lineHeight: 1.36,
          boxShadow: '0 14px 35px rgba(0,0,0,0.4)',
        },
      }, activeSeg.text)
    )
  );
};
