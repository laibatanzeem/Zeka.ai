import React from 'react';
import {
  Leaf, Sigma, Atom, FlaskConical, Code2, BarChart3, GraduationCap, Presentation,
  Building2, BrainCircuit, LayoutDashboard, BookOpen, MessageSquareText, ClipboardList,
  TrendingUp, Download, School, FileText, PenLine, ClipboardCheck, Users, Settings,
  ShieldCheck, Wifi, WifiOff, ChevronRight, CheckCircle2, XCircle, AlertTriangle,
  Clock, Sparkles, LogOut, Search, Home, Layers, Flag, CreditCard, Database, Bot, Mic,
  type LucideIcon,
} from 'lucide-react';
import { FILLED_ICONS } from './icons';

export const ICONS: Record<string, LucideIcon> = {
  leaf: Leaf, sigma: Sigma, atom: Atom, flask: FlaskConical, code: Code2, chart: BarChart3,
  grad: GraduationCap, present: Presentation, building: Building2, brain: BrainCircuit,
  dash: LayoutDashboard, book: BookOpen, chat: MessageSquareText, clip: ClipboardList,
  trend: TrendingUp, download: Download, school: School, file: FileText, pen: PenLine,
  checkclip: ClipboardCheck, users: Users, settings: Settings, shield: ShieldCheck,
  wifi: Wifi, wifioff: WifiOff, chev: ChevronRight, ok: CheckCircle2, bad: XCircle,
  warn: AlertTriangle, clock: Clock, spark: Sparkles, logout: LogOut, search: Search,
  home: Home, layers: Layers, flag: Flag, card: CreditCard, db: Database, bot: Bot, mic: Mic,
};
export const Icon = ({ n, size = 20, color }: { n: string; size?: number; color?: string }) => {
  const filled = FILLED_ICONS[n];
  if (filled) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill={color ?? 'currentColor'} aria-hidden="true" style={{ display: 'inline-block', verticalAlign: 'middle', flex: '0 0 auto' }}>
        {filled}
      </svg>
    );
  }
  const C = ICONS[n] ?? BookOpen;
  return <C size={size} color={color} />;
};

/** Zekâ Z symbol — uses the supplied brand artwork directly (the earlier hand-drawn
 *  SVG looked "fused"/mushy at small sizes; the real artwork stays crisp). */
export function ZMark({ size = 44 }: { size?: number; light?: boolean }) {
  return (
    <img className="logo-mark" src="/assets/logo-z.jpg" alt="Zekâ Z symbol" width={size} height={size}
      style={{ width: size, height: size, objectFit: 'cover', borderRadius: Math.max(6, size * 0.22), display: 'inline-block' }} />
  );
}

/** Full lockup from supplied artwork: primary (colour on white) / reverse (white on navy). */
export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  if (compact) {
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
        <ZMark size={40} />
        <span style={{ lineHeight: 1.05 }}>
          <span style={{ display: 'block', fontSize: 21, fontWeight: 800, color: '#101A35' }}>Zekâ</span>
          <span style={{ display: 'block', fontSize: 8.5, fontWeight: 700, letterSpacing: '0.14em', color: '#66708A' }}>AI EDUCATION ECOSYSTEM</span>
        </span>
      </span>
    );
  }
  return light ? (
    <img src="/assets/logo-reverse.jpg" alt="Zekâ AI — AI Education Ecosystem"
      style={{ height: 62, width: 'auto', maxWidth: 225, objectFit: 'contain', borderRadius: 12, display: 'block' }} />
  ) : (
    <img src="/assets/logo-primary.jpg" alt="Zekâ AI — AI Education Ecosystem"
      style={{ height: 54, width: 'auto', maxWidth: 300, objectFit: 'contain', display: 'block' }} />
  );
}

export function Avatar({ name, hue, size = 38 }: { name: string; hue: number; size?: number }) {
  const initials = name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return <span className="avatar" style={{ width: size, height: size, background: `linear-gradient(135deg,hsl(${hue},72%,45%),hsl(${hue + 40},72%,55%))`, fontSize: size * 0.36 }}>{initials}</span>;
}

export function Empty({ icon = 'book', title, body, action }: { icon?: string; title: string; body?: string; action?: React.ReactNode }) {
  return (
    <div className="card card-pad" style={{ textAlign: 'center', padding: '38px 24px' }}>
      <div style={{ color: '#4169F5', marginBottom: 10 }}><Icon n={icon} size={36} /></div>
      <h3 style={{ margin: '0 0 6px' }}>{title}</h3>
      {body && <p className="muted" style={{ maxWidth: 460, margin: '0 auto 14px', lineHeight: 1.6 }}>{body}</p>}
      {action}
    </div>
  );
}

export function BarChart({ data, height = 150 }: { data: { label: string; value: number; color?: string }[]; height?: number }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height, paddingTop: 8 }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, textAlign: 'center', minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>{d.value}</div>
          <div style={{ height: (d.value / max) * (height - 42), minHeight: 3, borderRadius: '8px 8px 3px 3px', background: d.color ?? 'linear-gradient(180deg,#4169F5,#7657E8)', transition: 'height .5s', margin: '0 auto', maxWidth: 44 }} />
          <div className="muted small" style={{ marginTop: 6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.label}</div>
        </div>
      ))}
      {data.length === 0 && <p className="muted">No data yet.</p>}
    </div>
  );
}

export function LineChart({ points, height = 130 }: { points: number[]; height?: number }) {
  if (points.length < 2) return <p className="muted small">Complete a few assessments to see your trend.</p>;
  const w = 520, h = height;
  const max = Math.max(10, ...points);
  const pts = points.map((p, i) => `${(i / (points.length - 1)) * w},${h - 8 - (p / max) * (h - 24)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height }} preserveAspectRatio="none">
      <polyline points={pts} fill="none" stroke="#4169F5" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) => <circle key={i} cx={(i / (points.length - 1)) * w} cy={h - 8 - (p / max) * (h - 24)} r="4.5" fill="#7657E8" />)}
    </svg>
  );
}

export function Ring({ pct, size = 84, label }: { pct: number; size?: number; label?: string }) {
  const r = (size - 12) / 2, c = 2 * Math.PI * r;
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#E8ECF6" strokeWidth="9" fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke="url(#g1)" strokeWidth="9" fill="none" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, pct / 100))} strokeLinecap="round" />
        <defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#4169F5" /><stop offset="100%" stopColor="#7657E8" /></linearGradient></defs>
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <b style={{ fontSize: 17 }}>{Math.round(pct)}%</b>
        {label && <span className="muted" style={{ fontSize: 9.5 }}>{label}</span>}
      </div>
    </div>
  );
}

export function Stat({ icon, label, value, sub, color = '#4169F5' }: { icon: string; label: string; value: React.ReactNode; sub?: string; color?: string }) {
  return (
    <div className="card card-pad" style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
      <span style={{ width: 48, height: 48, borderRadius: 14, background: '#EEF2FF', color, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}><Icon n={icon} size={24} /></span>
      <div>
        <div className="stat-num">{value}</div>
        <div style={{ fontWeight: 700, fontSize: 13.5, marginTop: 2 }}>{label}</div>
        {sub && <div className="muted small">{sub}</div>}
      </div>
    </div>
  );
}

export function SectionTitle({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 14, marginBottom: 16, flexWrap: 'wrap' }}>
      <div>
        <h2 style={{ margin: 0, fontSize: 22 }}>{title}</h2>
        {sub && <p className="muted" style={{ margin: '4px 0 0', fontSize: 13.5, lineHeight: 1.5 }}>{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export const glassBtn = 'btn btn-ghost btn-sm';
