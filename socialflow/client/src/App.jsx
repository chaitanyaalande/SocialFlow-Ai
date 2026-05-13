import { useState, useEffect, useCallback } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { useAuthStore, useWorkspaceStore, useContentStore, useScheduleStore } from './store';
import { aiService, exportService, contentService } from './api';

// ── Design Tokens ──────────────────────────────────────────────────────────────
const tokens = {
  dark: {
    bg: '#070B14', surface: '#0D1424', surfaceAlt: '#111827',
    border: 'rgba(99,102,241,0.15)', borderHover: 'rgba(99,102,241,0.4)',
    text: '#F0F4FF', textMuted: '#8B95B0', textFaint: '#4A5568',
    accent: '#6366F1', accentSoft: 'rgba(99,102,241,0.12)', accentGlow: 'rgba(99,102,241,0.25)',
    emerald: '#10B981', rose: '#F43F5E', amber: '#F59E0B', violet: '#8B5CF6', cyan: '#06B6D4',
    gradient: 'linear-gradient(135deg,#6366F1 0%,#8B5CF6 50%,#06B6D4 100%)',
    glass: 'rgba(13,20,36,0.85)', shadow: '0 8px 32px rgba(0,0,0,0.4)', shadowGlow: '0 0 40px rgba(99,102,241,0.2)',
  },
  light: {
    bg: '#F5F7FF', surface: '#FFFFFF', surfaceAlt: '#EEF2FF',
    border: 'rgba(99,102,241,0.2)', borderHover: 'rgba(99,102,241,0.5)',
    text: '#0F172A', textMuted: '#6B7280', textFaint: '#9CA3AF',
    accent: '#6366F1', accentSoft: 'rgba(99,102,241,0.08)', accentGlow: 'rgba(99,102,241,0.15)',
    emerald: '#059669', rose: '#E11D48', amber: '#D97706', violet: '#7C3AED', cyan: '#0891B2',
    gradient: 'linear-gradient(135deg,#6366F1 0%,#8B5CF6 50%,#06B6D4 100%)',
    glass: 'rgba(255,255,255,0.92)', shadow: '0 8px 32px rgba(99,102,241,0.1)', shadowGlow: '0 0 40px rgba(99,102,241,0.1)',
  },
};

// ── Global CSS ─────────────────────────────────────────────────────────────────
function GlobalStyles({ theme }) {
  const t = tokens[theme];
  return (
    <style>{`
      *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
      html{scroll-behavior:smooth}
      body{font-family:'DM Sans',sans-serif;background:${t.bg};color:${t.text};transition:background 0.3s,color 0.3s;overflow-x:hidden}
      ::-webkit-scrollbar{width:5px}
      ::-webkit-scrollbar-thumb{background:${t.border};border-radius:3px}
      ::-webkit-scrollbar-thumb:hover{background:${t.accent}}
      h1,h2,h3,h4,h5,h6{font-family:'Syne',sans-serif}
      button{cursor:pointer;font-family:'DM Sans',sans-serif}
      input,textarea,select{font-family:'DM Sans',sans-serif}
      @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
      @keyframes fadeIn{from{opacity:0}to{opacity:1}}
      @keyframes scaleIn{from{opacity:0;transform:scale(0.95)}to{opacity:1;transform:scale(1)}}
      @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}
      @keyframes spin{to{transform:rotate(360deg)}}
      @keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
      @keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
      .fadeUp{animation:fadeUp 0.5s ease forwards}
      .fadeIn{animation:fadeIn 0.4s ease forwards}
      .scaleIn{animation:scaleIn 0.3s ease forwards}
      .spin{animation:spin 1s linear infinite;display:inline-block}
      .pulse{animation:pulse 2s ease-in-out infinite}
      .gradient-text{background:${t.gradient};-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
      .glass-card{background:${t.glass};backdrop-filter:blur(20px);border:1px solid ${t.border};border-radius:16px;transition:all 0.3s}
      .glass-card:hover{border-color:${t.borderHover};box-shadow:${t.shadowGlow}}
      .stat-card{background:${t.surface};border:1px solid ${t.border};border-radius:16px;padding:20px;transition:all 0.3s}
      .stat-card:hover{border-color:${t.borderHover};transform:translateY(-2px);box-shadow:${t.shadow}}
      .content-card{background:${t.surface};border:1px solid ${t.border};border-radius:14px;padding:18px;transition:all 0.2s}
      .content-card:hover{border-color:${t.borderHover}}
      .btn-primary{background:${t.gradient};color:white;border:none;border-radius:10px;padding:10px 20px;font-weight:600;font-size:14px;transition:all 0.3s;display:inline-flex;align-items:center;gap:8px;position:relative;overflow:hidden}
      .btn-primary:hover{transform:translateY(-1px);box-shadow:0 8px 24px ${t.accentGlow}}
      .btn-primary:disabled{opacity:0.6;cursor:not-allowed;transform:none}
      .btn-ghost{background:${t.accentSoft};color:${t.text};border:1px solid ${t.border};border-radius:10px;padding:10px 20px;font-weight:500;font-size:14px;transition:all 0.3s;display:inline-flex;align-items:center;gap:8px}
      .btn-ghost:hover{border-color:${t.accent};color:${t.accent}}
      .input-field{width:100%;background:${t.surfaceAlt};border:1px solid ${t.border};border-radius:10px;padding:10px 14px;color:${t.text};font-size:14px;transition:all 0.2s;outline:none}
      .input-field:focus{border-color:${t.accent};box-shadow:0 0 0 3px ${t.accentGlow}}
      .input-field::placeholder{color:${t.textFaint}}
      select.input-field option{background:${t.surface}}
      .nav-tab{padding:8px 16px;border-radius:8px;font-size:13px;font-weight:500;cursor:pointer;transition:all 0.2s;color:${t.textMuted};border:1px solid transparent;background:none}
      .nav-tab:hover{color:${t.text};background:${t.accentSoft}}
      .nav-tab.active{color:${t.accent};background:${t.accentSoft};border-color:${t.border}}
      .sidebar-item{display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:10px;color:${t.textMuted};font-size:14px;font-weight:500;cursor:pointer;transition:all 0.2s;white-space:nowrap;overflow:hidden}
      .sidebar-item:hover{background:${t.accentSoft};color:${t.text}}
      .sidebar-item.active{background:${t.accentSoft};color:${t.accent};border:1px solid ${t.border}}
      .modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.6);backdrop-filter:blur(8px);z-index:1000;display:flex;align-items:center;justify-content:center;animation:fadeIn 0.2s ease}
      .modal-box{background:${t.surface};border:1px solid ${t.border};border-radius:20px;padding:32px;width:90%;max-width:520px;max-height:90vh;overflow-y:auto;animation:scaleIn 0.3s ease;box-shadow:${t.shadow}}
      .skeleton{background:linear-gradient(90deg,${t.surface} 25%,${t.surfaceAlt} 50%,${t.surface} 75%);background-size:200% 100%;animation:shimmer 1.5s infinite;border-radius:8px}
      .tag{display:inline-flex;align-items:center;padding:3px 10px;border-radius:20px;font-size:12px;font-weight:500}
    `}</style>
  );
}

// ── Tiny Icon Set ──────────────────────────────────────────────────────────────
const ICONS = {
  logo: <svg viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7l10 5 10-5-10-5z" fill="currentColor"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  home: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9,22 9,12 15,12 15,22"/></svg>,
  workspace: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>,
  ai: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12"/></svg>,
  image: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21,15 16,10 5,21"/></svg>,
  library: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>,
  calendar: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  export: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7,10 12,15 17,10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
  settings: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>,
  plus: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  x: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  check: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="20,6 9,17 4,12"/></svg>,
  copy: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>,
  save: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><polyline points="17,21 17,13 7,13 7,21"/><polyline points="7,3 7,8 15,8"/></svg>,
  trash: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><polyline points="3,6 5,6 21,6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>,
  edit: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  refresh: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><polyline points="23,4 23,10 17,10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>,
  download: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7,10 12,15 17,10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
  search: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  bell: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>,
  sun: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/></svg>,
  moon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>,
  zap: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><polygon points="13,2 3,14 12,14 11,22 21,10 12,10 13,2"/></svg>,
  sparkle: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/><path d="M19 3l.75 2.25L22 6l-2.25.75L19 9l-.75-2.25L16 6l2.25-.75z"/><path d="M5 17l.75 2.25L8 20l-2.25.75L5 23l-.75-2.25L2 20l2.25-.75z"/></svg>,
  instagram: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>,
  linkedin: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>,
  twitter: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg>,
  grid: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>,
  list: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>,
  clock: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>,
  arrowRight: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12,5 19,12 12,19"/></svg>,
  chevLeft: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><polyline points="15,18 9,12 15,6"/></svg>,
  chevRight: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><polyline points="9,18 15,12 9,6"/></svg>,
  trend: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><polyline points="23,6 13.5,15.5 8.5,10.5 1,18"/><polyline points="17,6 23,6 23,12"/></svg>,
  users: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>,
  hash: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/></svg>,
  pdf: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>,
  code: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><polyline points="16,18 22,12 16,6"/><polyline points="8,6 2,12 8,18"/></svg>,
  star: <svg viewBox="0 0 24 24" fill="currentColor"><polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26 12,2"/></svg>,
};

function Icon({ name, size = 18, color }) {
  return (
    <span style={{ display: 'inline-flex', width: size, height: size, flexShrink: 0, color: color || 'currentColor' }}>
      {ICONS[name] || null}
    </span>
  );
}

// ── Reusable Components ────────────────────────────────────────────────────────
function Avatar({ name = 'U', size = 32 }) {
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', background: 'linear-gradient(135deg,#6366F1,#8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: size * 0.4, fontWeight: 700, fontFamily: 'Syne', flexShrink: 0 }}>
      {(name[0] || 'U').toUpperCase()}
    </div>
  );
}
function Badge({ children, color = '#6366F1' }) {
  return <span className="tag" style={{ background: `${color}18`, color, border: `1px solid ${color}30` }}>{children}</span>;
}
function Skeleton({ w = '100%', h = 16, r = 8 }) {
  return <div className="skeleton" style={{ width: w, height: h, borderRadius: r }} />;
}
function MiniChart({ data, color, height = 40 }) {
  if (!data?.length) return null;
  const max = Math.max(...data, 1);
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * 100},${height - (v / max) * height}`).join(' ');
  const id = `g${color.replace('#', '')}`;
  return (
    <svg width="100%" height={height} viewBox={`0 0 100 ${height}`} preserveAspectRatio="none">
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity="0.3" /><stop offset="100%" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <polyline fill="none" stroke={color} strokeWidth="2" points={pts} />
      <polygon fill={`url(#${id})`} points={`0,${height} ${pts} 100,${height}`} />
    </svg>
  );
}
function BarChart({ data, theme }) {
  const t = tokens[theme];
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 120, padding: '8px 0' }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          <div style={{ width: '100%', borderRadius: '6px 6px 0 0', height: `${(d.value / max) * 100}px`, background: i === data.length - 1 ? t.gradient : t.accentSoft, border: `1px solid ${i === data.length - 1 ? t.accent : t.border}`, minHeight: 4, transition: 'height 0.5s' }} />
          <span style={{ fontSize: 10, color: t.textMuted }}>{d.label}</span>
        </div>
      ))}
    </div>
  );
}
function EmptyState({ icon = 'sparkle', title, desc, action, theme }) {
  const t = tokens[theme];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 20px', gap: 12, opacity: 0.7 }}>
      <div style={{ width: 64, height: 64, borderRadius: '50%', background: t.accentSoft, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={28} color={t.accent} />
      </div>
      <div style={{ fontFamily: 'Syne', fontSize: 16, fontWeight: 600 }}>{title}</div>
      <div style={{ fontSize: 13, color: t.textMuted, textAlign: 'center', maxWidth: 280 }}>{desc}</div>
      {action && <button className="btn-primary" onClick={action.fn} style={{ marginTop: 8 }}><Icon name="plus" size={14} /> {action.label}</button>}
    </div>
  );
}

// ── Sidebar ────────────────────────────────────────────────────────────────────
function Sidebar({ page, setPage, collapsed, setCollapsed, theme }) {
  const t = tokens[theme];
  const { user, logout } = useAuthStore();
  const nav = [
    { id: 'dashboard', label: 'Dashboard', icon: 'home' },
    { id: 'workspace', label: 'Workspaces', icon: 'workspace' },
    { id: 'generator', label: 'AI Generator', icon: 'ai' },
    { id: 'image-gen', label: 'Image Gen', icon: 'image' },
    { id: 'library', label: 'Content Library', icon: 'library' },
    { id: 'scheduler', label: 'Scheduler', icon: 'calendar' },
    { id: 'export', label: 'Export Center', icon: 'export' },
  ];
  return (
    <aside style={{ width: collapsed ? 64 : 220, height: '100vh', background: t.surface, borderRight: `1px solid ${t.border}`, display: 'flex', flexDirection: 'column', padding: '16px 8px', gap: 4, position: 'fixed', left: 0, top: 0, zIndex: 100, transition: 'width 0.3s cubic-bezier(0.4,0,0.2,1)', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 8px 16px', borderBottom: `1px solid ${t.border}`, marginBottom: 8 }}>
        <div style={{ width: 32, height: 32, borderRadius: 8, background: t.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Icon name="logo" size={16} color="white" />
        </div>
        {!collapsed && <span style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 15, background: t.gradient, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>SocialFlow</span>}
      </div>
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {nav.map(item => (
          <div key={item.id} className={`sidebar-item ${page === item.id ? 'active' : ''}`} onClick={() => setPage(item.id)} title={collapsed ? item.label : ''} style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}>
            <Icon name={item.icon} size={18} />{!collapsed && <span>{item.label}</span>}
          </div>
        ))}
      </nav>
      <div style={{ borderTop: `1px solid ${t.border}`, paddingTop: 8, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {!collapsed && (
          <div style={{ padding: '8px 14px', fontSize: 12, color: t.textMuted, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Avatar name={user?.name || 'U'} size={24} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</span>
          </div>
        )}
        <div className={`sidebar-item ${page === 'settings' ? 'active' : ''}`} onClick={() => setPage('settings')} style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}>
          <Icon name="settings" size={18} />{!collapsed && <span>Settings</span>}
        </div>
        <div className="sidebar-item" onClick={() => { logout(); }} style={{ justifyContent: collapsed ? 'center' : 'flex-start', color: t.rose }}>
          <Icon name="x" size={18} color={t.rose} />{!collapsed && <span>Sign Out</span>}
        </div>
        <div className="sidebar-item" onClick={() => setCollapsed(!collapsed)} style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}>
          <Icon name={collapsed ? 'chevRight' : 'chevLeft'} size={18} />{!collapsed && <span>Collapse</span>}
        </div>
      </div>
    </aside>
  );
}

// ── Topbar ─────────────────────────────────────────────────────────────────────
function Topbar({ page, theme, setTheme, sidebarW }) {
  const t = tokens[theme];
  const { user } = useAuthStore();
  const pageNames = { dashboard: 'Dashboard', workspace: 'Workspaces', generator: 'AI Generator', 'image-gen': 'Image Generator', library: 'Content Library', scheduler: 'Scheduler', export: 'Export Center', settings: 'Settings' };
  return (
    <header style={{ height: 60, background: t.glass, backdropFilter: 'blur(20px)', borderBottom: `1px solid ${t.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', position: 'fixed', top: 0, left: sidebarW, right: 0, zIndex: 99, transition: 'left 0.3s cubic-bezier(0.4,0,0.2,1)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <h1 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 17, color: t.text }}>{pageNames[page] || page}</h1>
        <Badge color={t.accent}>Pro</Badge>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button onClick={() => setTheme(th => th === 'dark' ? 'light' : 'dark')} style={{ width: 36, height: 36, borderRadius: 10, background: t.accentSoft, border: `1px solid ${t.border}`, color: t.textMuted, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={16} />
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: t.accentSoft, border: `1px solid ${t.border}`, borderRadius: 10, padding: '4px 12px 4px 4px' }}>
          <Avatar name={user?.name || 'U'} size={28} />
          <span style={{ fontSize: 13, fontWeight: 500, color: t.text }}>{user?.name?.split(' ')[0]}</span>
        </div>
      </div>
    </header>
  );
}

// ── LANDING PAGE ───────────────────────────────────────────────────────────────
function LandingPage({ setPage, theme }) {
  const t = tokens[theme];
  const features = [
    { icon: 'sparkle', title: 'AI Caption Engine', desc: 'Generate scroll-stopping captions for any platform in seconds with Gemini AI.', color: t.accent },
    { icon: 'hash', title: 'Smart Hashtags', desc: 'Discover trending, niche-optimized hashtags for maximum reach.', color: t.violet },
    { icon: 'image', title: 'AI Image Gen', desc: 'Create stunning marketing visuals with AI-powered generation.', color: t.cyan },
    { icon: 'calendar', title: 'Smart Scheduler', desc: 'Schedule posts at peak engagement times, all in one calendar.', color: t.emerald },
    { icon: 'trend', title: 'Analytics', desc: 'Track content performance metrics and ROI per campaign.', color: t.amber },
    { icon: 'users', title: 'Team Collaboration', desc: 'Invite teammates, assign roles, collaborate on content live.', color: t.rose },
  ];
  const pricing = [
    { name: 'Starter', price: 0, color: t.textMuted, popular: false, features: ['50 AI generations/mo', '3 workspaces', 'Basic templates', 'Export to Markdown'] },
    { name: 'Pro', price: 79, color: t.accent, popular: true, features: ['Unlimited generations', 'Unlimited workspaces', 'All content types', 'Priority Gemini models', 'Team collaboration', 'All export formats'] },
    { name: 'Agency', price: 199, color: t.violet, popular: false, features: ['Everything in Pro', 'White-label exports', 'Client management', 'Advanced analytics', 'API access', 'Dedicated support'] },
  ];
  return (
    <div style={{ minHeight: '100vh', background: t.bg }}>
      {/* Nav */}
      <nav style={{ padding: '16px 5%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${t.border}`, background: t.glass, backdropFilter: 'blur(20px)', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 9, background: t.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="logo" size={16} color="white" /></div>
          <span style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 18, background: t.gradient, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>SocialFlow AI</span>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn-ghost" onClick={() => setPage('login')} style={{ padding: '8px 20px', fontSize: 13 }}>Sign In</button>
          <button className="btn-primary" onClick={() => setPage('signup')} style={{ padding: '8px 20px', fontSize: 13 }}><Icon name="zap" size={13} />Get Started Free</button>
        </div>
      </nav>
      {/* Hero */}
      <section style={{ padding: '100px 5% 80px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -200, left: '50%', transform: 'translateX(-50%)', width: 800, height: 600, borderRadius: '50%', background: `radial-gradient(circle,${t.accentGlow} 0%,transparent 70%)`, pointerEvents: 'none' }} />
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 16px', borderRadius: 20, background: t.accentSoft, border: `1px solid ${t.border}`, marginBottom: 24, fontSize: 13, color: t.accent, fontWeight: 500 }}>
          <Icon name="sparkle" size={13} /> Powered by Google Gemini AI
        </div>
        <h1 style={{ fontFamily: 'Syne', fontSize: 'clamp(2.5rem,6vw,4.5rem)', fontWeight: 800, lineHeight: 1.1, marginBottom: 24 }}>
          Create Social Content<br /><span className="gradient-text">10x Faster with AI</span>
        </h1>
        <p style={{ color: t.textMuted, fontSize: 18, maxWidth: 540, margin: '0 auto 40px', lineHeight: 1.7 }}>Generate Instagram captions, Twitter threads, LinkedIn posts, hashtags, and campaign ideas — all powered by Gemini AI.</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn-primary" onClick={() => setPage('signup')} style={{ padding: '14px 32px', fontSize: 15 }}><Icon name="zap" size={15} />Start Free — No CC</button>
          <button className="btn-ghost" onClick={() => setPage('login')} style={{ padding: '14px 32px', fontSize: 15 }}>Sign In</button>
        </div>
      </section>
      {/* Features */}
      <section style={{ padding: '80px 5%' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <h2 style={{ fontFamily: 'Syne', fontSize: 'clamp(1.8rem,4vw,2.8rem)', fontWeight: 800, marginBottom: 12 }}>Everything You Need to <span className="gradient-text">Scale Content</span></h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 20, maxWidth: 1100, margin: '0 auto' }}>
          {features.map((f, i) => (
            <div key={i} className="glass-card" style={{ padding: 24, animationDelay: `${i * 0.08}s` }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: `${f.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}><Icon name={f.icon} size={22} color={f.color} /></div>
              <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, marginBottom: 8 }}>{f.title}</h3>
              <p style={{ fontSize: 13, color: t.textMuted, lineHeight: 1.7 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
      {/* Pricing */}
      <section style={{ padding: '80px 5%', background: t.surfaceAlt }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <h2 style={{ fontFamily: 'Syne', fontSize: 'clamp(1.8rem,4vw,2.8rem)', fontWeight: 800, marginBottom: 12 }}>Simple, <span className="gradient-text">Transparent Pricing</span></h2>
          <p style={{ color: t.textMuted, fontSize: 14 }}>Start free. Scale as you grow.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: 16, maxWidth: 900, margin: '0 auto' }}>
          {pricing.map((plan, i) => (
            <div key={i} style={{ background: t.surface, border: `1px solid ${plan.popular ? plan.color : t.border}`, borderRadius: 20, padding: 28, position: 'relative', transform: plan.popular ? 'scale(1.03)' : 'none', boxShadow: plan.popular ? `0 0 40px ${plan.color}25` : 'none' }}>
              {plan.popular && <div style={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)', background: t.gradient, borderRadius: 20, padding: '4px 16px', fontSize: 11, fontWeight: 700, color: 'white', whiteSpace: 'nowrap' }}>Most Popular</div>}
              <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 16, marginBottom: 4, color: plan.color }}>{plan.name}</div>
              <div style={{ marginBottom: 20 }}><span style={{ fontFamily: 'Syne', fontSize: 40, fontWeight: 800 }}>${plan.price}</span><span style={{ color: t.textMuted, fontSize: 13 }}>/month</span></div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
                {plan.features.map((f, j) => (
                  <div key={j} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                    <div style={{ width: 18, height: 18, borderRadius: '50%', background: `${plan.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}><Icon name="check" size={10} color={plan.color} /></div>
                    <span style={{ fontSize: 13, color: t.textMuted }}>{f}</span>
                  </div>
                ))}
              </div>
              <button className={plan.popular ? 'btn-primary' : 'btn-ghost'} onClick={() => setPage('signup')} style={{ width: '100%', justifyContent: 'center' }}>Get Started</button>
            </div>
          ))}
        </div>
      </section>
      {/* Footer */}
      <footer style={{ borderTop: `1px solid ${t.border}`, padding: '24px 5%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 24, height: 24, borderRadius: 6, background: t.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="logo" size={12} color="white" /></div>
          <span style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 13 }}>SocialFlow AI</span>
        </div>
        <span style={{ fontSize: 12, color: t.textMuted }}>© 2026 SocialFlow AI. All rights reserved.</span>
      </footer>
    </div>
  );
}

// ── AUTH PAGE ──────────────────────────────────────────────────────────────────
function AuthPage({ type, setPage, theme }) {
  const t = tokens[theme];
  const { login, signup } = useAuthStore();
  const [form, setForm] = useState({ email: '', password: '', name: '' });
  const [loading, setLoading] = useState(false);
  const isLogin = type === 'login';

  const handleSubmit = async () => {
    if (!form.email || !form.password) { toast.error('Please fill all fields'); return; }
    setLoading(true);
    try {
      if (isLogin) {
        await login(form.email, form.password);
        toast.success('Welcome back!');
      } else {
        if (!form.name) { toast.error('Name is required'); setLoading(false); return; }
        await signup(form.name, form.email, form.password);
        toast.success('Account created!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Authentication failed');
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: '100vh', background: t.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: -200, left: -200, width: 600, height: 600, borderRadius: '50%', background: `radial-gradient(circle,${t.accentGlow} 0%,transparent 70%)`, pointerEvents: 'none' }} />
      <div style={{ width: '100%', maxWidth: 420, padding: '0 20px', animation: 'scaleIn 0.4s ease' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, cursor: 'pointer' }} onClick={() => setPage('landing')}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: t.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="logo" size={18} color="white" /></div>
            <span style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 20, background: t.gradient, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>SocialFlow AI</span>
          </div>
        </div>
        <div style={{ background: t.surface, border: `1px solid ${t.border}`, borderRadius: 20, padding: 32, boxShadow: t.shadow }}>
          <h2 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 22, marginBottom: 4 }}>{isLogin ? 'Welcome back' : 'Create account'}</h2>
          <p style={{ color: t.textMuted, fontSize: 13, marginBottom: 24 }}>{isLogin ? 'Sign in to your workspace' : 'Start your free trial — no credit card'}</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {!isLogin && (
              <div>
                <label style={{ fontSize: 12, fontWeight: 500, color: t.textMuted, display: 'block', marginBottom: 6 }}>Full Name</label>
                <input className="input-field" placeholder="Alex Rivera" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
            )}
            <div>
              <label style={{ fontSize: 12, fontWeight: 500, color: t.textMuted, display: 'block', marginBottom: 6 }}>Email</label>
              <input className="input-field" type="email" placeholder="you@company.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 500, color: t.textMuted, display: 'block', marginBottom: 6 }}>Password</label>
              <input className="input-field" type="password" placeholder="••••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
            </div>
            <button className="btn-primary" onClick={handleSubmit} disabled={loading} style={{ width: '100%', justifyContent: 'center', padding: '12px', marginTop: 4 }}>
              {loading ? <span className="spin">◌</span> : null}
              {isLogin ? 'Sign In' : 'Create Account'} <Icon name="arrowRight" size={14} />
            </button>
          </div>
          <p style={{ textAlign: 'center', fontSize: 13, color: t.textMuted, marginTop: 20 }}>
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <span style={{ color: t.accent, cursor: 'pointer', fontWeight: 500 }} onClick={() => setPage(isLogin ? 'signup' : 'login')}>
              {isLogin ? 'Sign up free' : 'Sign in'}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

// ── DASHBOARD ──────────────────────────────────────────────────────────────────
function DashboardHome({ theme, setPage }) {
  const t = tokens[theme];
  const { user } = useAuthStore();
  const { stats, fetchStats, content } = useContentStore();
  const { workspaces } = useWorkspaceStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats().finally(() => setLoading(false));
  }, []);

  const hour = new Date().getHours();
  const greet = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';

  const statCards = [
    { label: 'Content Generated', value: stats?.total || 0, change: '+' + (stats?.total || 0), color: t.accent, data: stats?.weeklyActivity?.map(d => d.value) || [1, 2, 1, 3, 2, 4, stats?.total || 1] },
    { label: 'Posts Scheduled', value: 0, change: '+0', color: t.emerald, data: [2, 3, 2, 5, 4, 6, 5] },
    { label: 'Workspaces', value: workspaces.length, change: '+' + workspaces.length, color: t.violet, data: [1, 1, 2, 2, 3, workspaces.length || 1, workspaces.length || 1] },
    { label: 'Time Saved (hrs)', value: Math.floor((stats?.total || 0) * 0.5), change: 'auto', color: t.cyan, data: [1, 2, 2, 4, 3, 5, Math.floor((stats?.total || 0) * 0.5) || 1] },
  ];

  const quickActions = [
    { label: 'Generate Caption', icon: 'sparkle', color: t.accent, page: 'generator' },
    { label: 'Create Thread', icon: 'twitter', color: '#1DA1F2', page: 'generator' },
    { label: 'Write LinkedIn Post', icon: 'linkedin', color: '#0077B5', page: 'generator' },
    { label: 'New Workspace', icon: 'workspace', color: t.violet, page: 'workspace' },
  ];

  const pColors = { instagram: '#E1306C', twitter: '#1DA1F2', linkedin: '#0077B5' };
  const pIcons = { instagram: 'instagram', twitter: 'twitter', linkedin: 'linkedin' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 20 }}>Good {greet}, {user?.name?.split(' ')[0] || 'there'} 👋</h2>
          <p style={{ color: t.textMuted, fontSize: 13, marginTop: 4 }}>Here's what's happening with your content today.</p>
        </div>
        <button className="btn-primary" onClick={() => setPage('generator')}><Icon name="sparkle" size={14} /> Quick Generate</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 14 }}>
        {statCards.map((s, i) => (
          <div key={i} className="stat-card">
            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}><Skeleton h={12} w="60%" /><Skeleton h={28} w="40%" /><Skeleton h={40} /></div>
            ) : (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <span style={{ fontSize: 12, color: t.textMuted }}>{s.label}</span>
                  <span style={{ fontSize: 11, color: t.emerald, background: `${t.emerald}15`, padding: '2px 7px', borderRadius: 12, fontWeight: 500 }}>{s.change}</span>
                </div>
                <div style={{ fontFamily: 'Syne', fontSize: 26, fontWeight: 800, marginBottom: 10 }}>{s.value}</div>
                <MiniChart data={s.data} color={s.color} />
              </>
            )}
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 16 }}>
        <div className="stat-card" style={{ padding: 20 }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Weekly Generation Activity</h3>
          {loading ? <Skeleton h={120} /> : <BarChart data={stats?.weeklyActivity || [{ label: 'Sun', value: 0 }, { label: 'Mon', value: 0 }, { label: 'Tue', value: 0 }, { label: 'Wed', value: 0 }, { label: 'Thu', value: 0 }, { label: 'Fri', value: 0 }, { label: 'Sat', value: 1 }]} theme={theme} />}
        </div>
        <div className="stat-card" style={{ padding: 20 }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, marginBottom: 14 }}>Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {quickActions.map((a, i) => (
              <button key={i} onClick={() => setPage(a.page)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px', borderRadius: 10, background: t.accentSoft, border: `1px solid ${t.border}`, color: t.text, fontSize: 13, fontWeight: 500, cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = a.color; e.currentTarget.style.color = a.color; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = t.border; e.currentTarget.style.color = t.text; }}>
                <div style={{ width: 30, height: 30, borderRadius: 8, background: `${a.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={a.icon} size={14} color={a.color} /></div>
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="stat-card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15 }}>Recent AI Generations</h3>
          <button onClick={() => setPage('library')} style={{ fontSize: 12, color: t.accent, background: 'none', border: 'none', cursor: 'pointer' }}>View all →</button>
        </div>
        {(stats?.recent || []).length === 0 ? (
          <EmptyState icon="sparkle" title="No generations yet" desc="Head to AI Generator to create your first content" theme={theme} />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {(stats?.recent || []).map((item, i) => {
              const pc = pColors[item.platform] || t.accent;
              return (
                <div key={i} style={{ display: 'flex', gap: 12, padding: '12px 0', borderBottom: i < (stats?.recent?.length || 0) - 1 ? `1px solid ${t.border}` : 'none', alignItems: 'center' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: `${pc}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon name={pIcons[item.platform] || 'sparkle'} size={16} color={pc} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 2 }}>{item.title}</div>
                    <div style={{ fontSize: 12, color: t.textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.preview || ''}</div>
                  </div>
                  <span style={{ fontSize: 11, color: t.textFaint, flexShrink: 0 }}>{new Date(item.createdAt).toLocaleDateString()}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ── WORKSPACE PAGE ─────────────────────────────────────────────────────────────
function WorkspacePage({ theme }) {
  const t = tokens[theme];
  const { workspaces, fetch, create, delete: del } = useWorkspaceStore();
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name: '', description: '', color: '#6366F1' });
  const [creating, setCreating] = useState(false);
  const colors = ['#6366F1', '#10B981', '#F43F5E', '#F59E0B', '#8B5CF6', '#06B6D4'];

  useEffect(() => { fetch(); }, []);

  const handleCreate = async () => {
    if (!form.name.trim()) { toast.error('Workspace name required'); return; }
    setCreating(true);
    try {
      await create({ name: form.name, description: form.description, color: form.color });
      toast.success('Workspace created!');
      setForm({ name: '', description: '', color: '#6366F1' });
      setShowModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create workspace');
    }
    setCreating(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this workspace?')) return;
    try { await del(id); toast.success('Workspace deleted'); } catch { toast.error('Failed to delete'); }
  };

  const filtered = workspaces.filter(w => w.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18 }}>Your Workspaces</h2>
          <p style={{ color: t.textMuted, fontSize: 13, marginTop: 3 }}>{workspaces.length} active workspaces</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}><Icon name="plus" size={14} /> New Workspace</button>
      </div>
      <div style={{ position: 'relative', maxWidth: 380 }}>
        <div style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}><Icon name="search" size={14} color={t.textFaint} /></div>
        <input className="input-field" placeholder="Search workspaces..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
      </div>

      {filtered.length === 0 && workspaces.length === 0 ? (
        <EmptyState icon="workspace" title="No workspaces yet" desc="Create your first workspace to organize your content" action={{ fn: () => setShowModal(true), label: 'Create Workspace' }} theme={theme} />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 14 }}>
          {filtered.map((ws, i) => (
            <div key={ws._id} className="glass-card" style={{ padding: 20, animation: `fadeUp 0.4s ease ${i * 0.05}s both` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: `${ws.color}20`, border: `1px solid ${ws.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ width: 20, height: 20, borderRadius: 5, background: ws.color }} />
                </div>
                <button onClick={() => handleDelete(ws._id)} style={{ width: 28, height: 28, borderRadius: 8, background: `${t.rose}15`, border: 'none', color: t.rose, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><Icon name="trash" size={12} /></button>
              </div>
              <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 14, marginBottom: 6 }}>{ws.name}</h3>
              <p style={{ fontSize: 12, color: t.textMuted, lineHeight: 1.6, marginBottom: 16 }}>{ws.description || 'No description'}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11, color: t.textMuted }}><strong style={{ color: t.text }}>{ws.posts || 0}</strong> posts</span>
                <button style={{ fontSize: 11, color: ws.color, background: `${ws.color}15`, border: 'none', padding: '4px 10px', borderRadius: 20, cursor: 'pointer' }}>Open →</button>
              </div>
            </div>
          ))}
          <div onClick={() => setShowModal(true)} style={{ border: `2px dashed ${t.border}`, borderRadius: 16, padding: 20, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 160, transition: 'border-color 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = t.accent}
            onMouseLeave={e => e.currentTarget.style.borderColor = t.border}>
            <div style={{ width: 40, height: 40, borderRadius: '50%', background: t.accentSoft, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="plus" size={18} color={t.accent} /></div>
            <span style={{ fontSize: 13, color: t.textMuted, fontWeight: 500 }}>Create Workspace</span>
          </div>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18 }}>Create New Workspace</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: t.textMuted, cursor: 'pointer' }}><Icon name="x" size={18} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 500, color: t.textMuted, display: 'block', marginBottom: 6 }}>Workspace Name</label>
                <input className="input-field" placeholder="e.g. Nike Summer Campaign 2026" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 500, color: t.textMuted, display: 'block', marginBottom: 6 }}>Description</label>
                <textarea className="input-field" placeholder="What's this workspace for?" rows={3} style={{ resize: 'vertical' }} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 500, color: t.textMuted, display: 'block', marginBottom: 8 }}>Brand Color</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {colors.map((c, i) => (
                    <div key={i} onClick={() => setForm({ ...form, color: c })} style={{ width: 28, height: 28, borderRadius: '50%', background: c, cursor: 'pointer', border: `3px solid ${form.color === c ? 'white' : 'transparent'}`, transition: 'transform 0.2s' }}
                      onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.2)'}
                      onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'} />
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button className="btn-ghost" onClick={() => setShowModal(false)} style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
                <button className="btn-primary" onClick={handleCreate} disabled={creating} style={{ flex: 1, justifyContent: 'center' }}>
                  {creating ? <span className="spin">◌</span> : null} Create Workspace
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── GENERATOR PAGE ─────────────────────────────────────────────────────────────
function GeneratorPage({ theme }) {
  const t = tokens[theme];
  const { save } = useContentStore();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generated, setGenerated] = useState(null);
  const [activeTab, setActiveTab] = useState('captions');
  const [streamMsg, setStreamMsg] = useState('');
  const [copied, setCopied] = useState(null);
  const [form, setForm] = useState({ brand: '', industry: 'technology', audience: '', platform: 'instagram', tone: 'professional', contentType: 'caption', additionalContext: '' });

  const handleGenerate = async () => {
    if (!form.brand.trim()) { toast.error('Please enter a brand/business name'); return; }
    setIsGenerating(true); setStreamMsg(''); setGenerated(null);
    const msgs = ['Analyzing your brand voice...', 'Generating content variants with Gemini AI...', 'Applying tone calibration...', 'Optimizing for engagement...'];
    let mi = 0;
    const si = setInterval(() => { if (mi < msgs.length) { setStreamMsg(msgs[mi]); mi++; } }, 700);
    try {
      const { data } = await aiService.generate(form);
      clearInterval(si);
      setGenerated(data.data);
      setActiveTab('captions');
      toast.success('Content generated!');
    } catch (err) {
      clearInterval(si);
      toast.error(err.response?.data?.message || 'Generation failed. Check API key.');
    }
    setIsGenerating(false); setStreamMsg('');
  };

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
    toast.success('Copied!');
  };

  const handleSave = async (item, type) => {
    try {
      const previewText = typeof item === 'string' ? item : (item.text || item.title || JSON.stringify(item)).slice(0, 200);
      await save({
        title: `${form.brand} — ${type || form.contentType}`,
        type: form.contentType,
        platform: form.platform,
        content: generated,
        preview: previewText,
        tags: [form.industry, form.platform, form.tone],
        status: 'draft',
        brief: form,
      });
      toast.success('Saved to library!');
    } catch (err) {
      toast.error('Failed to save');
    }
  };

  const tabs = ['captions', 'hashtags', 'threads', 'campaigns', 'carousel'];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 20, alignItems: 'start' }}>
      {/* LEFT FORM */}
      <div className="stat-card" style={{ padding: 20, position: 'sticky', top: 80 }}>
        <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Icon name="sparkle" size={16} color={t.accent} /> Content Brief
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[
            ['Brand / Business *', 'text', 'Your brand name', form.brand, v => setForm({ ...form, brand: v })],
            ['Target Audience', 'text', 'e.g. entrepreneurs 25–40', form.audience, v => setForm({ ...form, audience: v })],
          ].map(([label, type, ph, val, onChange], i) => (
            <div key={i}>
              <label style={{ fontSize: 11, fontWeight: 500, color: t.textMuted, display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</label>
              <input className="input-field" type={type} placeholder={ph} value={val} onChange={e => onChange(e.target.value)} />
            </div>
          ))}
          {[
            ['Industry', form.industry, v => setForm({ ...form, industry: v }), ['technology', 'fashion', 'fitness', 'food', 'finance', 'healthcare', 'real estate', 'education', 'travel', 'beauty', 'ecommerce', 'saas']],
            ['Platform', form.platform, v => setForm({ ...form, platform: v }), ['instagram', 'linkedin', 'twitter', 'tiktok', 'facebook']],
            ['Tone / Style', form.tone, v => setForm({ ...form, tone: v }), ['professional', 'casual', 'inspirational', 'humorous', 'educational', 'bold', 'luxury', 'conversational']],
            ['Content Type', form.contentType, v => setForm({ ...form, contentType: v }), ['caption', 'thread', 'carousel', 'hashtags', 'campaign idea', 'linkedin post']],
          ].map(([label, val, onChange, opts], i) => (
            <div key={i}>
              <label style={{ fontSize: 11, fontWeight: 500, color: t.textMuted, display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</label>
              <select className="input-field" value={val} onChange={e => onChange(e.target.value)}>
                {opts.map(o => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
              </select>
            </div>
          ))}
          <div>
            <label style={{ fontSize: 11, fontWeight: 500, color: t.textMuted, display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Additional Context</label>
            <textarea className="input-field" placeholder="Any specific details, keywords, or goals..." rows={3} value={form.additionalContext} onChange={e => setForm({ ...form, additionalContext: e.target.value })} style={{ resize: 'vertical' }} />
          </div>
          <button className="btn-primary" onClick={handleGenerate} disabled={isGenerating} style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: 14 }}>
            {isGenerating ? <span className="spin">◌</span> : <Icon name="sparkle" size={15} />}
            {isGenerating ? ' Generating...' : ' Generate Content'}
          </button>
        </div>
      </div>

      {/* RIGHT OUTPUT */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {isGenerating && (
          <div className="stat-card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: t.accent, animation: 'pulse 1s ease infinite' }} />
              <span style={{ fontSize: 13, color: t.accent, fontWeight: 500 }}>Gemini AI is thinking...</span>
            </div>
            <pre style={{ fontSize: 13, color: t.textMuted, fontFamily: 'DM Sans', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
              {streamMsg}
              <span style={{ animation: 'blink 1s ease infinite', display: 'inline-block', width: 8, height: 16, background: t.accent, verticalAlign: 'text-bottom', borderRadius: 1 }} />
            </pre>
          </div>
        )}

        {generated ? (
          <div className="stat-card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', gap: 6, marginBottom: 20, flexWrap: 'wrap' }}>
              {tabs.map(tab => (
                <button key={tab} className={`nav-tab ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {activeTab === 'captions' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {(generated.captions || []).map((cap, i) => (
                  <div key={i} className="content-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <Badge color={t.emerald}>{cap.engagement || 'High'} Engagement</Badge>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {[['copy', copied === `cap-${i}` ? 'check' : 'copy', () => handleCopy(cap.text, `cap-${i}`)], ['save', 'save', () => handleSave(cap, 'caption')], ['refresh', 'refresh', handleGenerate]].map(([k, icon, fn], j) => (
                          <button key={j} onClick={fn} style={{ width: 28, height: 28, borderRadius: 7, background: t.accentSoft, border: `1px solid ${t.border}`, color: k === 'copy' && copied === `cap-${i}` ? t.emerald : t.textMuted, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Icon name={icon} size={12} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <pre style={{ fontSize: 13, lineHeight: 1.8, fontFamily: 'DM Sans', whiteSpace: 'pre-wrap', color: t.text }}>{cap.text}</pre>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'hashtags' && (
              <div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {(generated.hashtags || []).map((tag, i) => (
                    <div key={i} onClick={() => handleCopy(tag, `tag-${i}`)} style={{ padding: '6px 14px', borderRadius: 20, background: t.accentSoft, border: `1px solid ${t.border}`, fontSize: 13, cursor: 'pointer', color: t.accent, fontWeight: 500, transition: 'all 0.2s' }}
                      onMouseEnter={e => { e.currentTarget.style.background = t.accent; e.currentTarget.style.color = 'white'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = t.accentSoft; e.currentTarget.style.color = t.accent; }}>
                      {tag}
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
                  <button className="btn-primary" style={{ fontSize: 13 }} onClick={() => handleCopy((generated.hashtags || []).join(' '), 'all')}><Icon name="copy" size={13} /> Copy All</button>
                  <button className="btn-ghost" style={{ fontSize: 13 }} onClick={() => handleSave(generated.hashtags, 'hashtags')}><Icon name="save" size={13} /> Save</button>
                </div>
              </div>
            )}

            {activeTab === 'threads' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {(generated.threads || []).map((tweet, i) => (
                  <div key={i} className="content-card" style={{ display: 'flex', gap: 12 }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: t.accentSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 12, fontWeight: 700, color: t.accent, fontFamily: 'Syne' }}>{i + 1}</div>
                    <div style={{ flex: 1 }}>
                      <pre style={{ fontSize: 13, lineHeight: 1.8, fontFamily: 'DM Sans', whiteSpace: 'pre-wrap', color: t.text }}>{tweet}</pre>
                      <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                        <button onClick={() => handleCopy(tweet, `t-${i}`)} style={{ width: 26, height: 26, borderRadius: 6, background: t.accentSoft, border: 'none', color: copied === `t-${i}` ? t.emerald : t.textMuted, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={copied === `t-${i}` ? 'check' : 'copy'} size={11} /></button>
                        <button onClick={() => handleSave(tweet, 'thread')} style={{ width: 26, height: 26, borderRadius: 6, background: t.accentSoft, border: 'none', color: t.textMuted, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="save" size={11} /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'campaigns' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {(generated.campaigns || []).map((c, i) => (
                  <div key={i} className="content-card">
                    <h4 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 14, marginBottom: 8, color: t.accent }}>{c.title}</h4>
                    <p style={{ fontSize: 13, color: t.textMuted, lineHeight: 1.7, marginBottom: 12 }}>{c.desc}</p>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                      {(c.pillars || []).map((p, j) => <Badge key={j} color={[t.accent, t.violet, t.emerald][j]}>{p}</Badge>)}
                    </div>
                    <button onClick={() => handleSave(c, 'campaign')} style={{ width: 28, height: 28, borderRadius: 7, background: t.accentSoft, border: `1px solid ${t.border}`, color: t.textMuted, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="save" size={12} /></button>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'carousel' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 10 }}>
                {(generated.carousel || []).map((slide, i) => (
                  <div key={i} style={{ background: i === 0 ? t.gradient : t.accentSoft, border: `1px solid ${t.border}`, borderRadius: 12, padding: 16, aspectRatio: '4/5', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 11, color: i === 0 ? 'rgba(255,255,255,0.7)' : t.textFaint, fontWeight: 600 }}>SLIDE {i + 1}</span>
                    <pre style={{ fontSize: 11, lineHeight: 1.7, fontFamily: 'DM Sans', whiteSpace: 'pre-wrap', color: i === 0 ? 'white' : t.text }}>{slide}</pre>
                    <button onClick={() => handleCopy(slide, `sl-${i}`)} style={{ alignSelf: 'flex-end', width: 24, height: 24, borderRadius: 6, background: 'rgba(255,255,255,0.2)', border: 'none', color: i === 0 ? 'white' : t.textMuted, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={copied === `sl-${i}` ? 'check' : 'copy'} size={10} /></button>
                  </div>
                ))}
              </div>
            )}

            <div style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${t.border}`, display: 'flex', gap: 10 }}>
              <button className="btn-primary" onClick={() => handleSave(generated, 'all')} style={{ fontSize: 13 }}><Icon name="save" size={13} /> Save All to Library</button>
              <button className="btn-ghost" onClick={handleGenerate} style={{ fontSize: 13 }}><Icon name="refresh" size={13} /> Regenerate</button>
            </div>
          </div>
        ) : !isGenerating && (
          <EmptyState icon="sparkle" title="Your content will appear here" desc="Fill in the brief on the left and click Generate to create AI-powered content for your brand." theme={theme} />
        )}
      </div>
    </div>
  );
}

// ── IMAGE GEN PAGE (placeholder with prompt enhancement) ──────────────────────
function ImageGenPage({ theme }) {
  const t = tokens[theme];
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('photorealistic');
  const [ratio, setRatio] = useState('1:1');
  const [isGenerating, setIsGenerating] = useState(false);
  const [gallery, setGallery] = useState([]);

  const styles = ['photorealistic', 'illustration', '3D render', 'minimalist', 'editorial', 'cyberpunk', 'watercolor', 'anime'];
  const ratios = ['1:1', '16:9', '9:16', '4:5', '3:2'];

  // Pollinations.ai dimensions map
  const ratioDims = {
    '1:1':  { w: 1024, h: 1024 },
    '16:9': { w: 1280, h: 720 },
    '9:16': { w: 720,  h: 1280 },
    '4:5':  { w: 820,  h: 1024 },
    '3:2':  { w: 1200, h: 800  },
  };

  const buildPollinationsUrl = (promptText, styleName, dims) => {
    const styleMap = {
      'photorealistic': 'photorealistic, ultra detailed, 8k, studio lighting',
      'illustration':   'digital illustration, vibrant colors, artistic',
      '3D render':      '3d render, cinema 4d, octane render, glossy',
      'minimalist':     'minimalist, clean, white background, simple',
      'editorial':      'editorial photography, magazine style, professional',
      'cyberpunk':      'cyberpunk, neon lights, futuristic, dark atmosphere',
      'watercolor':     'watercolor painting, soft edges, artistic brush strokes',
      'anime':          'anime style, cel shaded, vibrant, manga art',
    };
    const styleKeyword = styleMap[styleName] || styleName;
    const fullPrompt = encodeURIComponent(`${promptText}, ${styleKeyword}, high quality, sharp focus`);
    const seed = Math.floor(Math.random() * 999999);
    return `https://image.pollinations.ai/prompt/${fullPrompt}?width=${dims.w}&height=${dims.h}&seed=${seed}&nologo=true`;
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) { toast.error('Please enter an image description'); return; }
    setIsGenerating(true);

    const dims = ratioDims[ratio];

    // Generate 2 variations with different seeds
    const newImages = [1, 2].map(() => ({
      id: Date.now() + Math.random(),
      prompt: prompt.trim(),
      style,
      ratio,
      url: buildPollinationsUrl(prompt.trim(), style, dims),
      dims,
      loading: true,
      error: false,
    }));

    setGallery(prev => [...newImages, ...prev]);
    toast.success('Generating images… this takes ~10 seconds');
    setIsGenerating(false);
  };

  const handleDownload = async (img) => {
    try {
      const res = await fetch(img.url);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `socialflow-${Date.now()}.png`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Image downloaded!');
    } catch {
      // Fallback: open in new tab
      window.open(img.url, '_blank');
    }
  };

  const handleImgLoad = (id) => {
    setGallery(prev => prev.map(img => img.id === id ? { ...img, loading: false } : img));
  };

  const handleImgError = (id) => {
    setGallery(prev => prev.map(img => img.id === id ? { ...img, loading: false, error: true } : img));
    toast.error('Image generation failed. Try a different prompt.');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Prompt Panel */}
      <div className="stat-card" style={{ padding: 20 }}>
        <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Icon name="image" size={16} color={t.accent} /> AI Image Generator
        </h3>
        <p style={{ fontSize: 12, color: t.textMuted, marginBottom: 16 }}>
          Powered by Pollinations.ai — free, no API key needed
        </p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 280 }}>
            <textarea
              className="input-field"
              placeholder="Describe your image... e.g. 'gym logo with lion, bold typography, dark background, gold accent'"
              rows={3}
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && e.ctrlKey) handleGenerate(); }}
              style={{ resize: 'none' }}
            />
            <div style={{ fontSize: 11, color: t.textFaint, marginTop: 4 }}>Tip: Ctrl+Enter to generate</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 200 }}>
            <div>
              <label style={{ fontSize: 11, color: t.textMuted, fontWeight: 500, display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Style</label>
              <select className="input-field" value={style} onChange={e => setStyle(e.target.value)}>
                {styles.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11, color: t.textMuted, fontWeight: 500, display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Aspect Ratio</label>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {ratios.map(r => (
                  <button key={r} onClick={() => setRatio(r)} style={{
                    padding: '5px 10px', borderRadius: 8,
                    border: `1px solid ${ratio === r ? t.accent : t.border}`,
                    background: ratio === r ? t.accentSoft : 'transparent',
                    color: ratio === r ? t.accent : t.textMuted,
                    fontSize: 11, fontWeight: 500, cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}>{r}</button>
                ))}
              </div>
            </div>
            <button
              className="btn-primary"
              onClick={handleGenerate}
              disabled={isGenerating}
              style={{ justifyContent: 'center', marginTop: 4 }}
            >
              {isGenerating
                ? <><span className="spin">◌</span> Generating...</>
                : <><Icon name="sparkle" size={14} /> Generate Image</>
              }
            </button>
          </div>
        </div>
      </div>

      {/* Gallery */}
      {gallery.length > 0 && (
        <div>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 14, color: t.textMuted, marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Generated Gallery ({gallery.length})
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: 16 }}>
            {gallery.map((img) => (
              <div key={img.id} style={{ borderRadius: 14, overflow: 'hidden', border: `1px solid ${t.border}`, position: 'relative', background: t.surface, transition: 'transform 0.2s, box-shadow 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = `0 12px 32px rgba(0,0,0,0.25)`; const ov = e.currentTarget.querySelector('.img-ov'); if (ov) ov.style.opacity = '1'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; const ov = e.currentTarget.querySelector('.img-ov'); if (ov) ov.style.opacity = '0'; }}>

                {/* Image container */}
                <div style={{ position: 'relative', width: '100%', paddingTop: img.ratio === '16:9' ? '56.25%' : img.ratio === '9:16' ? '133%' : '100%', background: t.surfaceAlt, overflow: 'hidden' }}>

                  {/* Loading skeleton */}
                  {img.loading && !img.error && (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                      <span className="spin" style={{ fontSize: 28, color: t.accent }}>◌</span>
                      <div style={{ fontSize: 12, color: t.textMuted }}>Generating image…</div>
                      <div style={{ fontSize: 11, color: t.textFaint }}>~10-15 seconds</div>
                    </div>
                  )}

                  {/* Error state */}
                  {img.error && (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                      <Icon name="image" size={32} color={t.textFaint} />
                      <div style={{ fontSize: 12, color: t.textMuted }}>Generation failed</div>
                      <button onClick={() => setGallery(prev => prev.filter(i => i.id !== img.id))}
                        style={{ fontSize: 11, color: t.rose, background: 'none', border: 'none', cursor: 'pointer' }}>Remove</button>
                    </div>
                  )}

                  {/* Actual image */}
                  {!img.error && (
                    <img
                      src={img.url}
                      alt={img.prompt}
                      onLoad={() => handleImgLoad(img.id)}
                      onError={() => handleImgError(img.id)}
                      style={{
                        position: 'absolute', inset: 0,
                        width: '100%', height: '100%',
                        objectFit: 'cover',
                        opacity: img.loading ? 0 : 1,
                        transition: 'opacity 0.4s ease',
                      }}
                    />
                  )}

                  {/* Hover overlay */}
                  {!img.loading && !img.error && (
                    <div className="img-ov" style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: 0, transition: 'opacity 0.2s' }}>
                      <button onClick={() => handleDownload(img)}
                        title="Download"
                        style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.4)', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.35)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}>
                        <Icon name="download" size={16} />
                      </button>
                      <button onClick={() => window.open(img.url, '_blank')}
                        title="View full size"
                        style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.4)', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.35)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}>
                        <Icon name="eye" size={16} />
                      </button>
                      <button onClick={() => { setGallery(prev => prev.filter(i => i.id !== img.id)); }}
                        title="Remove"
                        style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(244,63,94,0.3)', border: '1px solid rgba(244,63,94,0.5)', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Icon name="trash" size={16} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Card footer */}
                <div style={{ padding: '10px 14px', borderTop: `1px solid ${t.border}` }}>
                  <div style={{ fontSize: 12, color: t.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 6, fontWeight: 500 }}>{img.prompt}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Badge color={t.accent}>{img.style}</Badge>
                      <Badge color={t.violet}>{img.ratio}</Badge>
                    </div>
                    {!img.loading && !img.error && (
                      <button onClick={() => handleDownload(img)}
                        style={{ fontSize: 11, color: t.accent, background: t.accentSoft, border: `1px solid ${t.border}`, borderRadius: 6, padding: '3px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Icon name="download" size={11} /> Save
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {gallery.length === 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 20px', gap: 14, opacity: 0.6 }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: t.accentSoft, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="image" size={32} color={t.accent} />
          </div>
          <div style={{ fontFamily: 'Syne', fontSize: 16, fontWeight: 600 }}>No images generated yet</div>
          <div style={{ fontSize: 13, color: t.textMuted, textAlign: 'center', maxWidth: 320 }}>
            Enter a description above and click Generate. Images are created in ~10 seconds for free using Pollinations.ai.
          </div>
        </div>
      )}
    </div>
  );
}

// ── LIBRARY PAGE ───────────────────────────────────────────────────────────────
function LibraryPage({ theme }) {
  const t = tokens[theme];
  const { content, fetch, delete: del } = useContentStore();
  const [viewMode, setViewMode] = useState('grid');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => { fetch(); }, []);

  const statusColors = { published: t.emerald, draft: t.amber, scheduled: t.accent, active: t.violet };
  const pColors = { instagram: '#E1306C', linkedin: '#0077B5', twitter: '#1DA1F2', all: t.accent };
  const pIcons = { instagram: 'instagram', linkedin: 'linkedin', twitter: 'twitter', all: 'sparkle' };

  const filtered = content.filter(item => {
    const ms = item.title.toLowerCase().includes(search.toLowerCase());
    const mf = filter === 'all' || item.type === filter || item.status === filter;
    return ms && mf;
  });

  const handleDelete = async (id) => {
    if (!confirm('Delete this content?')) return;
    try { await del(id); toast.success('Deleted!'); } catch { toast.error('Failed to delete'); }
  };

  const handleCopy = (item) => {
    const text = item.preview || item.title;
    navigator.clipboard.writeText(text).catch(() => {});
    toast.success('Copied!');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18 }}>Content Library</h2>
          <p style={{ color: t.textMuted, fontSize: 13, marginTop: 3 }}>{content.length} saved pieces of content</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className={`nav-tab ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => setViewMode('grid')}><Icon name="grid" size={14} /></button>
          <button className={`nav-tab ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')}><Icon name="list" size={14} /></button>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <div style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}><Icon name="search" size={14} color={t.textFaint} /></div>
          <input className="input-field" placeholder="Search content..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {['all', 'caption', 'thread', 'campaign', 'draft', 'scheduled'].map(f => (
            <button key={f} className={`nav-tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)} style={{ fontSize: 12 }}>{f.charAt(0).toUpperCase() + f.slice(1)}</button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        content.length === 0 ? (
          <EmptyState icon="library" title="No content yet" desc="Generate content with AI Generator and save it here" theme={theme} />
        ) : (
          <EmptyState icon="search" title="No content found" desc="Try adjusting your search or filters" theme={theme} />
        )
      ) : viewMode === 'grid' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: 12 }}>
          {filtered.map((item, i) => {
            const pc = pColors[item.platform] || t.accent;
            return (
              <div key={item._id} className="glass-card" style={{ padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: `${pc}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={pIcons[item.platform] || 'sparkle'} size={14} color={pc} /></div>
                  <span style={{ fontSize: 10, color: statusColors[item.status] || t.amber, background: `${statusColors[item.status] || t.amber}15`, padding: '3px 8px', borderRadius: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{item.status || 'draft'}</span>
                </div>
                <h4 style={{ fontFamily: 'Syne', fontWeight: 600, fontSize: 13, marginBottom: 8, lineHeight: 1.4 }}>{item.title}</h4>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 10 }}>
                  {(item.tags || []).slice(0, 3).map((tag, j) => <Badge key={j} color={t.accent}>#{tag}</Badge>)}
                </div>
                <p style={{ fontSize: 12, color: t.textMuted, marginBottom: 12, lineHeight: 1.5, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{item.preview || ''}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: t.textFaint }}>{new Date(item.createdAt).toLocaleDateString()}</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button onClick={() => handleCopy(item)} style={{ width: 26, height: 26, borderRadius: 6, background: t.accentSoft, border: 'none', color: t.textMuted, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="copy" size={11} /></button>
                    <button onClick={() => handleDelete(item._id)} style={{ width: 26, height: 26, borderRadius: 6, background: `${t.rose}15`, border: 'none', color: t.rose, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="trash" size={11} /></button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="stat-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px 100px 80px 100px', gap: 12, padding: '12px 20px', borderBottom: `1px solid ${t.border}`, fontSize: 11, fontWeight: 600, color: t.textMuted, textTransform: 'uppercase' }}>
            <span>Title</span><span>Platform</span><span>Type</span><span>Date</span><span>Actions</span>
          </div>
          {filtered.map((item, i) => (
            <div key={item._id} style={{ display: 'grid', gridTemplateColumns: '1fr 100px 100px 80px 100px', gap: 12, padding: '12px 20px', borderBottom: i < filtered.length - 1 ? `1px solid ${t.border}` : 'none', alignItems: 'center' }}
              onMouseEnter={e => e.currentTarget.style.background = t.accentSoft}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <span style={{ fontSize: 13, fontWeight: 500 }}>{item.title}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Icon name={pIcons[item.platform] || 'sparkle'} size={13} color={pColors[item.platform] || t.accent} /><span style={{ fontSize: 12, color: t.textMuted }}>{item.platform}</span></div>
              <Badge color={t.accent}>{item.type}</Badge>
              <span style={{ fontSize: 12, color: t.textMuted }}>{new Date(item.createdAt).toLocaleDateString()}</span>
              <div style={{ display: 'flex', gap: 4 }}>
                <button onClick={() => handleCopy(item)} style={{ width: 24, height: 24, borderRadius: 6, background: t.accentSoft, border: 'none', color: t.textMuted, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="copy" size={10} /></button>
                <button onClick={() => handleDelete(item._id)} style={{ width: 24, height: 24, borderRadius: 6, background: `${t.rose}15`, border: 'none', color: t.rose, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="trash" size={10} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── SCHEDULER PAGE ─────────────────────────────────────────────────────────────
function SchedulerPage({ theme }) {
  const t = tokens[theme];
  const { scheduled, fetch, add, remove } = useScheduleStore();
  const { content } = useContentStore();
  const [selectedDay, setSelectedDay] = useState(new Date().getDate());
  const [showModal, setShowModal] = useState(false);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ title: '', platform: 'instagram', scheduledTime: '09:00' });

  const now = new Date();
  const monthDays = Array.from({ length: new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() }, (_, i) => i + 1);
  const startDay = new Date(now.getFullYear(), now.getMonth(), 1).getDay();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const today = now.getDate();
  const pColors = { instagram: '#E1306C', twitter: '#1DA1F2', linkedin: '#0077B5' };
  const pIcons = { instagram: 'instagram', twitter: 'twitter', linkedin: 'linkedin' };

  useEffect(() => { fetch({ month: now.getMonth(), year: now.getFullYear() }); }, []);

  const handleSchedule = async () => {
    if (!form.title.trim()) { toast.error('Please enter a post title'); return; }
    setAdding(true);
    try {
      const scheduledDate = new Date(now.getFullYear(), now.getMonth(), selectedDay);
      await add({ title: form.title, platform: form.platform, scheduledDate: scheduledDate.toISOString(), scheduledTime: form.scheduledTime });
      toast.success('Post scheduled!');
      setForm({ title: '', platform: 'instagram', scheduledTime: '09:00' });
      setShowModal(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Scheduling failed'); }
    setAdding(false);
  };

  const handleRemove = async (id) => {
    try { await remove(id, selectedDay); toast.success('Removed!'); } catch { toast.error('Failed'); }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20 }}>
      <div className="stat-card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 16 }}>{now.toLocaleString('default', { month: 'long' })} {now.getFullYear()}</h3>
          <button className="btn-primary" onClick={() => setShowModal(true)} style={{ padding: '6px 12px', fontSize: 12 }}><Icon name="plus" size={12} /> Schedule</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4, marginBottom: 8 }}>
          {days.map(d => <div key={d} style={{ textAlign: 'center', fontSize: 11, fontWeight: 600, color: t.textMuted, padding: '6px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{d}</div>)}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4 }}>
          {[...Array(startDay)].map((_, i) => <div key={`e-${i}`} />)}
          {monthDays.map(day => {
            const hasPosts = scheduled[day]?.length > 0;
            const isSelected = day === selectedDay;
            const isToday = day === today;
            return (
              <div key={day} onClick={() => setSelectedDay(day)} style={{ minHeight: 52, padding: 6, borderRadius: 10, border: `1px solid ${isSelected ? t.accent : t.border}`, background: isSelected ? t.accentSoft : 'transparent', cursor: 'pointer', transition: 'all 0.2s' }}>
                <div style={{ fontFamily: 'Syne', fontSize: 12, fontWeight: isToday ? 800 : 500, color: isSelected ? t.accent : isToday ? t.accent : t.text, width: 22, height: 22, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: isToday && !isSelected ? t.accentSoft : 'transparent' }}>{day}</div>
                {hasPosts && (
                  <div style={{ display: 'flex', gap: 2, marginTop: 4 }}>
                    {(scheduled[day] || []).slice(0, 2).map((p, i) => <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: pColors[p.platform] || t.accent }} />)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="stat-card" style={{ padding: 20 }}>
        <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 14, marginBottom: 16 }}>{now.toLocaleString('default', { month: 'long' })} {selectedDay}</h3>
        {scheduled[selectedDay]?.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(scheduled[selectedDay] || []).map((post, i) => (
              <div key={post._id || i} className="content-card" style={{ borderLeft: `3px solid ${pColors[post.platform] || t.accent}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <Icon name={pIcons[post.platform] || 'sparkle'} size={14} color={pColors[post.platform] || t.accent} />
                  <div style={{ display: 'flex', gap: 4, alignItems: 'center', fontSize: 11, color: t.textMuted }}><Icon name="clock" size={11} />{post.scheduledTime}</div>
                </div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{post.title}</div>
                <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                  <button onClick={() => handleRemove(post._id, selectedDay)} style={{ flex: 1, padding: '5px', borderRadius: 6, background: `${t.rose}15`, border: 'none', color: t.rose, fontSize: 11, cursor: 'pointer' }}>Remove</button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState icon="calendar" title="No posts" desc="Nothing scheduled for this day" action={{ fn: () => setShowModal(true), label: 'Schedule Post' }} theme={theme} />
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18 }}>Schedule Post</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: t.textMuted, cursor: 'pointer' }}><Icon name="x" size={18} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 500, color: t.textMuted, display: 'block', marginBottom: 6 }}>Post Title</label>
                <input className="input-field" placeholder="e.g. Instagram Summer Caption" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
              </div>
              {content.length > 0 && (
                <div>
                  <label style={{ fontSize: 12, fontWeight: 500, color: t.textMuted, display: 'block', marginBottom: 6 }}>Or pick from library</label>
                  <select className="input-field" onChange={e => setForm({ ...form, title: e.target.value })}>
                    <option value="">-- Select content --</option>
                    {content.map(c => <option key={c._id} value={c.title}>{c.title}</option>)}
                  </select>
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 500, color: t.textMuted, display: 'block', marginBottom: 6 }}>Day</label>
                  <input className="input-field" type="number" min={1} max={31} value={selectedDay} onChange={e => setSelectedDay(parseInt(e.target.value))} />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 500, color: t.textMuted, display: 'block', marginBottom: 6 }}>Time</label>
                  <input className="input-field" type="time" value={form.scheduledTime} onChange={e => setForm({ ...form, scheduledTime: e.target.value })} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 500, color: t.textMuted, display: 'block', marginBottom: 6 }}>Platform</label>
                <select className="input-field" value={form.platform} onChange={e => setForm({ ...form, platform: e.target.value })}>
                  {['instagram', 'linkedin', 'twitter'].map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn-ghost" onClick={() => setShowModal(false)} style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
                <button className="btn-primary" onClick={handleSchedule} disabled={adding} style={{ flex: 1, justifyContent: 'center' }}>
                  {adding ? <span className="spin">◌</span> : <Icon name="calendar" size={13} />} Schedule
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── EXPORT PAGE ────────────────────────────────────────────────────────────────
function ExportPage({ theme }) {
  const t = tokens[theme];
  const { content } = useContentStore();
  const [exporting, setExporting] = useState(null);
  const [exportParams, setExportParams] = useState({ type: 'all', platform: 'all', dateRange: 'all' });

  const formats = [
    { id: 'pdf', label: 'PDF / HTML', desc: 'Export as formatted HTML (print to PDF)', icon: 'pdf', color: t.rose, ext: '.html' },
    { id: 'markdown', label: 'Markdown File', desc: 'Plain text with markdown formatting', icon: 'code', color: t.accent, ext: '.md' },
    { id: 'json', label: 'JSON Export', desc: 'Structured JSON data for API integration', icon: 'code', color: t.emerald, ext: '.json' },
    { id: 'zip', label: 'ZIP Archive', desc: 'All content bundled in a ZIP archive', icon: 'export', color: t.amber, ext: '.zip' },
  ];

  const handleExport = async (id) => {
    if (content.length === 0) { toast.error('No content to export! Generate and save some content first.'); return; }
    setExporting(id);
    try {
      await exportService.download(id, exportParams);
      toast.success(`${id.toUpperCase()} export downloaded!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Export failed');
    }
    setExporting(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h2 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18 }}>Export Center</h2>
        <p style={{ color: t.textMuted, fontSize: 13, marginTop: 3 }}>{content.length} pieces of content ready to export</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 14 }}>
        {formats.map(fmt => (
          <div key={fmt.id} className="glass-card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: `${fmt.color}15`, border: `1px solid ${fmt.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={fmt.icon} size={20} color={fmt.color} /></div>
              <span style={{ fontSize: 11, color: t.textFaint, fontFamily: 'monospace', background: t.accentSoft, padding: '2px 8px', borderRadius: 6 }}>{fmt.ext}</span>
            </div>
            <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 14, marginBottom: 6 }}>{fmt.label}</h3>
            <p style={{ fontSize: 12, color: t.textMuted, lineHeight: 1.6, marginBottom: 14 }}>{fmt.desc}</p>
            <button onClick={() => handleExport(fmt.id)} style={{ width: '100%', padding: '9px', borderRadius: 10, background: exporting === fmt.id ? t.accentSoft : `${fmt.color}15`, border: `1px solid ${fmt.color}30`, color: fmt.color, fontSize: 13, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, transition: 'all 0.2s' }}>
              {exporting === fmt.id ? <span className="spin">◌</span> : <Icon name="download" size={13} />}
              {exporting === fmt.id ? ' Exporting...' : ` Export ${fmt.label.split(' ')[0]}`}
            </button>
          </div>
        ))}
      </div>

      <div className="stat-card" style={{ padding: 20 }}>
        <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Export Settings</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 14 }}>
          {[
            ['Content Type', 'type', ['all', 'caption', 'thread', 'campaign', 'carousel']],
            ['Platform', 'platform', ['all', 'instagram', 'linkedin', 'twitter']],
            ['Date Range', 'dateRange', ['all', '7days', '30days']],
          ].map(([label, key, opts]) => (
            <div key={key}>
              <label style={{ fontSize: 12, fontWeight: 500, color: t.textMuted, display: 'block', marginBottom: 6 }}>{label}</label>
              <select className="input-field" value={exportParams[key]} onChange={e => setExportParams({ ...exportParams, [key]: e.target.value })}>
                {opts.map(o => <option key={o} value={o}>{o === 'all' ? `All ${label}s` : o === '7days' ? 'Last 7 days' : o === '30days' ? 'Last 30 days' : o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
              </select>
            </div>
          ))}
        </div>
      </div>

      {content.length > 0 && (
        <div className="stat-card" style={{ padding: 20 }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Your Content ({content.length} items)</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {content.slice(0, 6).map((item, i) => (
              <div key={item._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: i < Math.min(content.length, 6) - 1 ? `1px solid ${t.border}` : 'none' }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: t.accentSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Icon name="pdf" size={16} color={t.accent} /></div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{item.title}</div>
                  <div style={{ fontSize: 11, color: t.textMuted, marginTop: 2 }}>{new Date(item.createdAt).toLocaleDateString()} · {item.platform}</div>
                </div>
                <Badge color={t.accent}>{item.type}</Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── SETTINGS PAGE ──────────────────────────────────────────────────────────────
function SettingsPage({ theme, setTheme }) {
  const t = tokens[theme];
  const { user, updateProfile } = useAuthStore();
  const [activeSection, setActiveSection] = useState('profile');
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', email: user?.email || '', company: user?.company || '' });
  const [saving, setSaving] = useState(false);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await updateProfile(profileForm);
      toast.success('Profile saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    }
    setSaving(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h2 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18 }}>Settings</h2>
        <p style={{ color: t.textMuted, fontSize: 13, marginTop: 3 }}>Manage your account and preferences</p>
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {['profile', 'workspace', 'notifications', 'theme', 'billing'].map(s => (
          <button key={s} className={`nav-tab ${activeSection === s ? 'active' : ''}`} onClick={() => setActiveSection(s)} style={{ fontSize: 13 }}>{s.charAt(0).toUpperCase() + s.slice(1)}</button>
        ))}
      </div>

      {activeSection === 'profile' && (
        <div className="stat-card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Profile Information</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
            <Avatar name={user?.name || 'U'} size={64} />
            <div>
              <div style={{ fontSize: 16, fontFamily: 'Syne', fontWeight: 700 }}>{user?.name}</div>
              <div style={{ fontSize: 13, color: t.textMuted, marginBottom: 8 }}>{user?.email}</div>
              <Badge color={t.accent}>{user?.plan || 'pro'}</Badge>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {[['Full Name', 'name', 'text', 'Alex Rivera'], ['Email', 'email', 'email', 'you@company.com'], ['Company', 'company', 'text', 'Your company']].map(([label, key, type, ph]) => (
              <div key={key}>
                <label style={{ fontSize: 12, fontWeight: 500, color: t.textMuted, display: 'block', marginBottom: 6 }}>{label}</label>
                <input className="input-field" type={type} placeholder={ph} value={profileForm[key] || ''} onChange={e => setProfileForm({ ...profileForm, [key]: e.target.value })} />
              </div>
            ))}
          </div>
          <button className="btn-primary" onClick={handleSaveProfile} disabled={saving} style={{ marginTop: 20 }}>
            {saving ? <span className="spin">◌</span> : <Icon name="save" size={14} />} Save Changes
          </button>
        </div>
      )}

      {activeSection === 'theme' && (
        <div className="stat-card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Theme Customization</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 500, marginBottom: 12, display: 'block' }}>Color Mode</label>
              <div style={{ display: 'flex', gap: 10 }}>
                {['dark', 'light'].map(m => (
                  <button key={m} onClick={() => setTheme(m)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 20px', borderRadius: 12, border: `1px solid ${theme === m ? t.accent : t.border}`, background: theme === m ? t.accentSoft : 'transparent', color: theme === m ? t.accent : t.textMuted, cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>
                    <Icon name={m === 'dark' ? 'moon' : 'sun'} size={16} />{m.charAt(0).toUpperCase() + m.slice(1)} Mode{theme === m && <Icon name="check" size={14} />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeSection === 'notifications' && (
        <div className="stat-card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Notification Preferences</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[['AI generation complete', 'Get notified when AI finishes generating content', true], ['Scheduled posts', 'Reminders before scheduled posts go live', true], ['Team activity', 'When team members edit or comment on content', false], ['Weekly digest', 'Summary of your content performance each week', true], ['Product updates', 'New features and platform improvements', false]].map(([title, desc, defaultOn], i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: i < 4 ? `1px solid ${t.border}` : 'none' }}>
                <div><div style={{ fontSize: 14, fontWeight: 500 }}>{title}</div><div style={{ fontSize: 12, color: t.textMuted, marginTop: 2 }}>{desc}</div></div>
                <div style={{ width: 42, height: 24, borderRadius: 12, background: defaultOn ? t.accent : t.border, cursor: 'pointer', position: 'relative', flexShrink: 0 }}>
                  <div style={{ width: 18, height: 18, borderRadius: '50%', background: 'white', position: 'absolute', top: 3, left: defaultOn ? 21 : 3, transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.3)' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeSection === 'billing' && (
        <div className="stat-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 16 }}>Current Plan</h3>
            <Badge color={t.accent}>Pro</Badge>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 12 }}>
            <span style={{ fontFamily: 'Syne', fontSize: 36, fontWeight: 800 }}>$79</span>
            <span style={{ color: t.textMuted, fontSize: 14 }}>/month</span>
          </div>
          <p style={{ color: t.textMuted, fontSize: 13, marginBottom: 20 }}>Next billing date: July 1, 2026</p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn-primary" style={{ fontSize: 13 }}>Upgrade to Agency</button>
            <button className="btn-ghost" style={{ fontSize: 13 }}>Manage Billing</button>
          </div>
        </div>
      )}

      {activeSection === 'workspace' && (
        <div className="stat-card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Workspace Settings</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[['Workspace Name', 'SocialFlow Marketing'], ['Default Platform', 'Instagram'], ['Default Tone', 'Professional'], ['Language', 'English (US)']].map(([label, val], i) => (
              <div key={i}>
                <label style={{ fontSize: 12, fontWeight: 500, color: t.textMuted, display: 'block', marginBottom: 6 }}>{label}</label>
                <input className="input-field" defaultValue={val} />
              </div>
            ))}
            <button className="btn-primary" onClick={() => toast.success('Settings saved!')} style={{ alignSelf: 'flex-start' }}><Icon name="save" size={14} /> Save Changes</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── MAIN APP ───────────────────────────────────────────────────────────────────
export default function App() {
  const { user, loading, init } = useAuthStore();
  const { fetch: fetchWorkspaces } = useWorkspaceStore();
  const { fetch: fetchContent } = useContentStore();
  const [page, setPage] = useState('landing');
  const [theme, setTheme] = useState(() => localStorage.getItem('sf_theme') || 'dark');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => { init(); }, []);

  useEffect(() => {
    if (user) {
      if (['landing', 'login', 'signup'].includes(page)) setPage('dashboard');
      fetchWorkspaces();
      fetchContent();
    } else if (!loading) {
      if (!['landing', 'login', 'signup'].includes(page)) setPage('landing');
    }
  }, [user, loading]);

  useEffect(() => { localStorage.setItem('sf_theme', theme); }, [theme]);

  if (loading) {
    return (
      <>
        <GlobalStyles theme={theme} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: tokens[theme].bg, color: tokens[theme].accent, fontFamily: 'Syne', fontSize: 18, gap: 12 }}>
          <span className="spin" style={{ fontSize: 24 }}>◌</span> Loading SocialFlow AI...
        </div>
      </>
    );
  }

  const isDash = !['landing', 'login', 'signup'].includes(page);
  const sidebarW = isDash ? (sidebarCollapsed ? 64 : 220) : 0;

  const renderPage = () => {
    switch (page) {
      case 'landing': return <LandingPage setPage={setPage} theme={theme} />;
      case 'login': return <AuthPage type="login" setPage={setPage} theme={theme} />;
      case 'signup': return <AuthPage type="signup" setPage={setPage} theme={theme} />;
      case 'dashboard': return <DashboardHome theme={theme} setPage={setPage} />;
      case 'workspace': return <WorkspacePage theme={theme} />;
      case 'generator': return <GeneratorPage theme={theme} />;
      case 'image-gen': return <ImageGenPage theme={theme} />;
      case 'library': return <LibraryPage theme={theme} />;
      case 'scheduler': return <SchedulerPage theme={theme} />;
      case 'export': return <ExportPage theme={theme} />;
      case 'settings': return <SettingsPage theme={theme} setTheme={setTheme} />;
      default: return <DashboardHome theme={theme} setPage={setPage} />;
    }
  };

  return (
    <>
      <GlobalStyles theme={theme} />
      <Toaster position="bottom-right" toastOptions={{ style: { background: tokens[theme].surface, color: tokens[theme].text, border: `1px solid ${tokens[theme].border}`, borderRadius: 12, fontSize: 13 }, duration: 3000 }} />
      {isDash ? (
        <div style={{ minHeight: '100vh', background: tokens[theme].bg }}>
          <Sidebar page={page} setPage={setPage} collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} theme={theme} />
          <Topbar page={page} theme={theme} setTheme={setTheme} sidebarW={sidebarW} />
          <main style={{ marginLeft: sidebarW, paddingTop: 60, transition: 'margin-left 0.3s cubic-bezier(0.4,0,0.2,1)', minHeight: '100vh' }}>
            <div style={{ padding: '28px 28px', maxWidth: 1200 }} className="fadeIn">
              {renderPage()}
            </div>
          </main>
        </div>
      ) : renderPage()}
    </>
  );
}
