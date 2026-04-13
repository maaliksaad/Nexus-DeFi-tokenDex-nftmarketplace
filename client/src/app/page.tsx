// ============================================================
//  app/page.tsx — FlareSwap Home (bento grid layout)
// ============================================================
'use client';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import {
  ArrowRight, Droplets, ArrowLeftRight, Image, LayoutGrid,
  Zap, Shield, Layers, TrendingUp, Activity, Globe,
} from 'lucide-react';

const FEATURES = [
  { icon: Droplets, title: 'Faucet', href: '/faucet', tag: 'FREE', desc: 'Claim 100 NXS every 24h', accent: '#22c55e' },
  { icon: ArrowLeftRight, title: 'DEX Swap', href: '/dex', tag: '0.3%', desc: 'Constant-product AMM', accent: '#f97316' },
  { icon: Image, title: 'Market', href: '/marketplace', tag: 'LIVE', desc: 'Trade NFTs with any token', accent: '#3b82f6' },
  { icon: LayoutGrid, title: 'Portfolio', href: '/portfolio', tag: 'LIVE', desc: 'Track balances & LP positions', accent: '#a855f7' },
];

const STATS = [
  { label: 'Circulating Supply', value: '1,000,000 NXS' },
  { label: 'NFT Max Supply', value: '10' },
];

export default function HomePage() {
  return (
    <div className="app-shell">
      <Navbar />

      <div
        className="main-content"
        style={{ width: '100%', minWidth: 0 }}
      >
        <style>{`
          @media (max-width: 768px) {
            .main-content { 
               padding-top: 56px; 
               padding-bottom: 72px; 
            }
          }
        `}</style>

        {/* ── Ticker bar ── */}
        <div
          className="overflow-hidden border-b"
          style={{ background: '#0c0c0c', borderColor: '#2a2a2a', height: '32px', display: 'flex', alignItems: 'center' }}
        >
          <div style={{ minWidth: '60px', background: '#f97316', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <span className="font-mono text-[9px] font-700 text-black uppercase tracking-widest px-3">LIVE</span>
          </div>
          <div className="overflow-hidden flex-1">
            <div className="ticker-track">
              {[...Array(2)].map((_, rep) => (
                [
                  'NXS / WETH — 0.3% FEE',
                  'NXS / USDC — 0.3% FEE',
                  'WETH / USDC — 0.3% FEE',
                  'NEXUS GENESIS — 10 MAX SUPPLY',
                  'SEPOLIA TESTNET — FULLY ON-CHAIN',
                ].map((item, i) => (
                  <span key={`${rep}-${i}`} className="font-mono text-[10px] whitespace-nowrap" style={{ color: '#666' }}>
                    {item}
                    <span className="mx-6" style={{ color: '#2a2a2a' }}>·</span>
                  </span>
                ))
              ))}
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-6 md:p-8">

          {/* ── Hero row ── */}
          <div className="grid grid-cols-12 gap-4 mb-6">

            {/* Main hero panel */}
            <div
              className="col-span-12 lg:col-span-8 relative overflow-hidden"
              style={{ background: '#141414', border: '1px solid #2a2a2a', borderRadius: '8px' }}
            >
              <div className="p-6 sm:p-8 lg:p-10">
                {/* Orange vertical stripe */}
                <div
                  style={{
                    position: 'absolute', left: 0, top: 0, bottom: 0, width: '4px',
                    background: 'linear-gradient(180deg, #f97316 0%, rgba(249,115,22,0.2) 100%)',
                    borderRadius: '8px 0 0 8px',
                  }}
                />

                <div
                  className="font-mono text-[10px] uppercase tracking-widest mb-4"
                  style={{ color: '#f97316' }}
                >
                  ▸ FlareSwap Terminal / v1.0.0
                </div>

                <h1
                  className="font-display font-800 leading-none mb-3"
                  style={{ fontSize: 'clamp(1.75rem, 5vw, 3.5rem)', color: '#f5f5f5' }}
                >
                  The On-Chain<br />
                  <span style={{ color: '#f97316' }}>DeFi Terminal</span>
                </h1>

                <p className="font-mono text-xs sm:text-sm mb-8" style={{ color: '#666', maxWidth: '480px', lineHeight: '1.7' }}>
                  Swap tokens, provide liquidity, and trade NFTs. Fully transparent.
                  Zero intermediaries. Running on Ethereum smart contracts.
                </p>

                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/dex"
                    className="btn-primary flex items-center gap-2"
                    style={{ fontSize: '0.8rem' }}
                  >
                    <ArrowLeftRight className="w-4 h-4" />
                    Start Trading
                  </Link>
                  <Link
                    href="/faucet"
                    className="btn-outline flex items-center gap-2"
                    style={{ fontSize: '0.8rem' }}
                  >
                    <Droplets className="w-4 h-4" />
                    Get Tokens
                  </Link>
                </div>

                {/* Decorative terminal lines - hide on small mobile */}
                <div
                  className="hidden sm:block absolute right-6 bottom-6 font-mono text-[9px] text-right"
                  style={{ color: '#2a2a2a', lineHeight: '1.8', userSelect: 'none' }}
                >
                  {['> connecting to node...', '> pool 0x1a2b...loaded', '> NXS/WETH price: OK', '> ready_'].map((l, i) => (
                    <div key={i}>{l}</div>
                  ))}
                </div>
              </div>
            </div>

            {/* Stats panel  */}
            <div
              className="col-span-12 lg:col-span-4"
              style={{ background: '#141414', border: '1px solid #2a2a2a', borderRadius: '8px', padding: '1.5rem' }}
            >
              <div className="section-label mb-4">Protocol Stats</div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                {STATS.map((s, i) => (
                  <div
                    key={i}
                    style={{ background: '#0c0c0c', border: '1px solid #2a2a2a', borderRadius: '4px', padding: '0.875rem' }}
                  >
                    <div className="font-mono text-[9px] uppercase tracking-widest mb-1" style={{ color: '#666' }}>{s.label}</div>
                    <div className="font-display font-800 text-white" style={{ fontSize: '1.5rem' }}>{s.value}</div>
                  </div>
                ))}
              </div>

              <div
                className="font-mono text-[10px] p-3 rounded"
                style={{ background: 'rgba(249,115,22,0.06)', border: '1px solid rgba(249,115,22,0.15)', color: '#f97316', borderRadius: '4px' }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Activity className="w-3 h-3" />
                  <span className="font-700">System Status</span>
                </div>
                <div style={{ color: '#a3a3a3' }}>All systems operational.
                  Contracts verified on Sepolia.</div>
              </div>
            </div>
          </div>

          {/* ── Feature grid ── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {FEATURES.map((f) => (
              <Link key={f.href} href={f.href}>
                <div
                  className="group h-full transition-all duration-150 cursor-pointer"
                  style={{
                    background: '#141414',
                    border: '1px solid #2a2a2a',
                    borderRadius: '8px',
                    padding: '1.25rem',
                    borderBottom: `3px solid ${f.accent}`,
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = f.accent;
                    (e.currentTarget as HTMLDivElement).style.background = '#1c1c1c';
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = '#2a2a2a';
                    (e.currentTarget as HTMLDivElement).style.background = '#141414';
                    (e.currentTarget as HTMLDivElement).style.borderBottomColor = f.accent;
                  }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className="w-9 h-9 flex items-center justify-center"
                      style={{ background: `${f.accent}15`, borderRadius: '6px', border: `1px solid ${f.accent}30` }}
                    >
                      <f.icon className="w-4.5 h-4.5" style={{ color: f.accent, width: '18px', height: '18px' }} />
                    </div>
                    <span
                      className="font-mono font-700 text-[9px] uppercase px-1.5 py-0.5"
                      style={{ background: `${f.accent}15`, color: f.accent, borderRadius: '2px', letterSpacing: '0.08em' }}
                    >
                      {f.tag}
                    </span>
                  </div>
                  <div className="font-display font-700 text-white text-sm mb-1">{f.title}</div>
                  <div className="font-mono text-[10px]" style={{ color: '#666' }}>{f.desc}</div>
                  <div className="flex items-center gap-1 mt-3 font-mono text-[10px]" style={{ color: f.accent }}>
                    Open <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* ── Architecture row ── */}
          <div
            style={{ background: '#141414', border: '1px solid #2a2a2a', borderRadius: '8px', padding: '1.5rem' }}
          >
            <div className="section-label mb-4 flex items-center gap-2">
              <Layers className="w-3 h-3" style={{ color: '#f97316' }} />
              Protocol Architecture
            </div>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
              {[
                { icon: Shield, title: 'OpenZeppelin', desc: 'ERC-20, ERC-721 with ReentrancyGuard. Battle-tested.' },
                { icon: Zap, title: 'Constant-Product AMM', desc: 'x × y = k with 0.3% fee. Permissionless via Factory.' },
                { icon: Globe, title: 'DEX-Native NFTs', desc: 'Auto-swaps via DEX pools — buy any NFT with any token.' },
              ].map((item, i) => (
                <div
                  key={i}
                  style={{ background: '#0c0c0c', border: '1px solid #2a2a2a', borderRadius: '4px', padding: '1rem' }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <item.icon className="w-3.5 h-3.5" style={{ color: '#f97316' }} />
                    <span className="font-display font-700 text-white text-xs">{item.title}</span>
                  </div>
                  <p className="font-mono text-[10px] leading-relaxed" style={{ color: '#666' }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
