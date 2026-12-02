const SHAPES = {
  tee: 'M30 20 L12 38 L24 52 L32 46 L32 112 L88 112 L88 46 L96 52 L108 38 L90 20 Q60 36 30 20Z',
  hoodie: 'M34 24 Q60 6 86 24 L112 44 L102 66 L90 58 L90 112 L30 112 L30 58 L18 66 L8 44Z M44 28 Q60 44 76 28',
  shirt: 'M34 20 L10 40 L20 58 L32 50 L32 112 L88 112 L88 50 L100 58 L110 40 L86 20 L60 34Z M60 34 L60 112',
  pants: 'M32 14 L88 14 L94 112 L66 112 L60 52 L54 112 L26 112Z',
  cardigan: 'M34 22 L12 40 L22 66 L32 60 L32 100 L88 100 L88 60 L98 66 L108 40 L86 22 L60 40Z M60 40 L60 100',
  jacket: 'M32 18 L8 40 L18 80 L32 74 L32 112 L88 112 L88 74 L102 80 L112 40 L88 18 L60 30Z M60 30 L60 112',
  tank: 'M40 14 L40 36 Q60 52 80 36 L80 14 L90 14 L92 112 L28 112 L30 14Z',
  skirt: 'M38 20 L82 20 L102 112 L18 112Z',
  tote: 'M24 44 L96 44 L102 112 L18 112Z M42 44 Q42 14 60 14 Q78 14 78 44',
  beanie: 'M22 76 Q22 26 60 26 Q98 26 98 76Z M20 76 L100 76 L100 94 L20 94Z',
  vest: 'M36 16 L36 36 L28 42 L30 112 L90 112 L92 42 L84 36 L84 16 L60 30Z M60 30 L60 112'
};

// Illustration shown for products that have no uploaded photo.
export default function Garment({ type, color }) {
  const dark = ['#202020', '#26334d'].includes(color);
  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <path d={SHAPES[type] || SHAPES.tee} fill={color} stroke={dark ? 'rgba(255,255,255,.25)' : 'rgba(0,0,0,.18)'}
        strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
