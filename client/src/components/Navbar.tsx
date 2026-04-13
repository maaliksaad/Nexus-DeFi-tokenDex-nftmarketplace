// ============================================================
//  components/Navbar.tsx — Unified Sidebar (FlareSwap)
// ============================================================
'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAccount } from 'wagmi';
import { useAppKit } from '@reown/appkit/react';
import { shortenAddress } from '@/lib/utils';
import { useTokenBalances } from '@/hooks/useDEX';
import { formatTokenAmount } from '@/lib/utils';
import {
  Droplets, ArrowLeftRight, Image, LayoutGrid,
  Wallet, ChevronRight, Zap, Menu, X, PanelLeftClose, PanelLeftOpen
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/faucet', label: 'Faucet', icon: Droplets, tag: 'FREE' },
  { href: '/dex', label: 'Swap', icon: ArrowLeftRight, tag: null },
  { href: '/marketplace', label: 'Market', icon: Image, tag: 'LIVE' },
  { href: '/portfolio', label: 'Portfolio', icon: LayoutGrid, tag: null },
];

export function Navbar() {
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(true); // Control desktop visibility/collapse
  const [mobileOpen, setMobileOpen] = useState(false); // Control mobile drawer
  const pathname = usePathname();
  const { address, isConnected, chain } = useAccount();
  const { open } = useAppKit();
  const { balances } = useTokenBalances();

  useEffect(() => {
    setMounted(true);
    // Auto-collapse on small desktops, hide on mobile
    if (window.innerWidth < 1024) setIsOpen(false);
  }, []);

  // Sync scroll lock for mobile
  useEffect(() => {
    if (mobileOpen) {
      document.body.classList.add('no-scroll');
    } else {
      document.body.classList.remove('no-scroll');
    }
  }, [mobileOpen]);

  // Sync sidebar state to body class for layout adjustments
  useEffect(() => {
    if (!isOpen) {
      document.documentElement.classList.add('sidebar-collapsed');
    } else {
      document.documentElement.classList.remove('sidebar-collapsed');
    }
  }, [isOpen]);

  const SidebarContent = ({ collapsed = false }: { collapsed?: boolean }) => (
    <div className="flex flex-col h-full overflow-hidden">
      {/* ── Logo ── */}
      <Link href="/" className="flex items-center gap-3 px-5 py-5 border-b flex-shrink-0" style={{ borderColor: '#2a2a2a' }}>
        <div
          className="w-8 h-8 rounded flex items-center justify-center flex-shrink-0"
          style={{ background: '#f97316', borderRadius: '4px' }}
        >
          <Zap className="w-4 h-4 text-black" />
        </div>
        {!collapsed && (
          <div>
            <div className="font-display font-800 text-white text-base leading-none tracking-tight whitespace-nowrap">
              Flare<span style={{ color: '#f97316' }}>Swap</span>
            </div>
            <div className="font-mono text-[9px] mt-0.5 whitespace-nowrap" style={{ color: '#666' }}>
              DeFi Terminal v1.0
            </div>
          </div>
        )}
      </Link>

      {/* ── Desktop Collapse Button (Only on desktop) ── */}
      <div className="hidden md:block py-2 px-3 border-b" style={{ borderColor: '#2a2a2a' }}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full h-8 flex items-center justify-center hover:bg-[#1c1c1c] rounded transition-colors"
          title={isOpen ? "Collapse Sidebar" : "Expand Sidebar"}
        >
          {isOpen ? <PanelLeftClose className="w-4 h-4 text-[#666]" /> : <PanelLeftOpen className="w-4 h-4 text-[#f97316]" />}
        </button>
      </div>

      {/* ── Live indicator (Hide when collapsed) ── */}
      {!collapsed && (
        <div className="px-5 py-3 border-b flex-shrink-0" style={{ borderColor: '#2a2a2a', background: '#0c0c0c' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className="w-1.5 h-1.5 rounded-full pulse-dot"
                style={{ background: '#22c55e', boxShadow: '0 0 6px rgba(34,197,94,0.8)' }}
              />
              <span className="font-mono text-[10px]" style={{ color: '#22c55e' }}>SEPOLIA</span>
            </div>
          </div>
        </div>
      )}

      {/* ── Nav links ── */}
      <nav className="flex-1 py-3 px-2 overflow-y-auto">
        {!collapsed && (
          <div className="font-mono text-[9px] px-3 mb-2 uppercase tracking-widest" style={{ color: '#666' }}>
            Navigation
          </div>
        )}
        <div className="space-y-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon, tag }) => {
            const active = pathname === href || pathname.startsWith(href + '/');
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center ${collapsed ? 'justify-center px-1' : 'gap-3 px-3'} py-3 rounded transition-all duration-150 group`}
                style={{
                  background: active ? '#1c1c1c' : 'transparent',
                  borderLeft: (!collapsed && active) ? '2px solid #f97316' : '2px solid transparent',
                  color: active ? '#f5f5f5' : '#a3a3a3',
                }}
                title={collapsed ? label : ""}
              >
                <Icon
                  className="w-5 h-5 flex-shrink-0 transition-colors"
                  style={{ color: active ? '#f97316' : '#666' }}
                />
                {!collapsed && (
                  <>
                    <span className="font-display font-600 text-sm flex-1">{label}</span>
                    {tag && (
                      <span
                        className="font-mono text-[8px] font-700 px-1.5 py-0.5 rounded"
                        style={{ background: 'rgba(249,115,22,0.15)', color: '#f97316', letterSpacing: '0.08em' }}
                      >
                        {tag}
                      </span>
                    )}
                  </>
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* ── Wallet ── */}
      <div className="p-2 border-t flex-shrink-0" style={{ borderColor: '#2a2a2a' }}>
        <button
          onClick={() => open()}
          className={`w-full flex items-center ${collapsed ? 'justify-center p-2' : 'gap-3 p-3'} rounded transition-all duration-150 group`}
          style={{
            background: 'rgba(249,115,22,0.08)',
            border: '1px solid rgba(249,115,22,0.25)',
            borderRadius: '4px',
          }}
        >
          <Wallet className="w-5 h-5 flex-shrink-0" style={{ color: '#f97316' }} />
          {!collapsed && (
            <div className="text-left flex-1 min-w-0">
              {mounted && isConnected && address ? (
                <div className="font-mono text-[11px] font-600 truncate" style={{ color: '#f97316' }}>
                  {shortenAddress(address)}
                </div>
              ) : (
                <div className="font-mono text-[11px] font-600" style={{ color: '#f97316' }}>Connect</div>
              )}
            </div>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* ── Desktop Sidebar (Hidden on small screens, adjusts based on toggle) ── */}
      <aside
        className={`hidden md:flex flex-col fixed top-0 left-0 bottom-0 z-40 bg-[#141414] border-r transition-all duration-300 ease-in-out`}
        style={{
          width: isOpen ? 'var(--sidebar-w)' : 'var(--sidebar-collapsed-w)',
          borderColor: '#2a2a2a'
        }}
      >
        <SidebarContent collapsed={!isOpen} />
      </aside>

      {/* ── Mobile Header ── */}
      <header
        className="md:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3"
        style={{ background: '#0c0c0c', borderBottom: '1px solid #1c1c1c', height: '56px' }}
      >
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded flex items-center justify-center" style={{ background: '#f97316', borderRadius: '3px' }}>
            <Zap className="w-3.5 h-3.5 text-black" />
          </div>
          <span className="font-display font-800 text-white text-sm">
            Flare<span style={{ color: '#f97316' }}>Swap</span>
          </span>
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="w-10 h-10 flex items-center justify-center rounded bg-[#1c1c1c] border border-[#2a2a2a]"
        >
          {mobileOpen ? <X className="w-5 h-5 text-white" /> : <Menu className="w-5 h-5 text-white" />}
        </button>
      </header>

      {/* ── Mobile Drawer + Overlay ── */}
      {/* Transparent overlay that disables everything below */}
      <div
        className={`md:hidden fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm transition-opacity duration-300 ${mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setMobileOpen(false)}
      />

      <nav
        className="md:hidden fixed top-0 left-0 bottom-0 z-[70] w-[280px] bg-[#141414] border-r border-[#2a2a2a] transition-transform duration-300 ease-in-out shadow-[20px_0_50px_rgba(0,0,0,0.5)]"
        style={{ transform: mobileOpen ? 'translateX(0)' : 'translateX(-100%)' }}
      >
        <SidebarContent />
      </nav>

      {/* ── Mobile Bottom Navigation Bar (Optional, keeping for UX) ── */}
      {!mobileOpen && (
        <nav
          className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex items-center bg-[#141414] border-t border-[#2a2a2a] h-16 pb-safe"
        >
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className="flex-1 flex flex-col items-center justify-center gap-1"
              >
                <Icon className="w-5 h-5" style={{ color: active ? '#f97316' : '#666' }} />
                <span className="font-mono text-[9px] uppercase font-600" style={{ color: active ? '#f97316' : '#666' }}>
                  {label}
                </span>
              </Link>
            );
          })}
        </nav>
      )}
    </>
  );
}
