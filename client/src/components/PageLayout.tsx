// ============================================================
//  components/PageLayout.tsx — Sidebar layout wrapper (FlareSwap)
// ============================================================
'use client';
import { Navbar } from './Navbar';

interface PageLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  accentColor?: string;
  actions?: React.ReactNode;
}

export function PageLayout({
  children,
  title,
  subtitle,
  actions,
}: PageLayoutProps) {
  return (
    <div className="app-shell">
      <Navbar />

      {/* Main area — class handles offset and responsiveness */}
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

        {/* ── Page header bar ── */}
        <header
          style={{
            background: '#0c0c0c',
            borderBottom: '1px solid #1c1c1c',
            padding: '0 2rem',
            height: '56px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            zIndex: 10,
          }}
        >
          <div className="flex items-center gap-3">
            {/* Orange accent dash */}
            <div style={{ width: '3px', height: '20px', background: '#f97316', borderRadius: '2px', flexShrink: 0 }} />
            <div>
              <h1
                className="font-display font-700 text-white leading-none"
                style={{ fontSize: '1rem' }}
              >
                {title}
              </h1>
              {subtitle && (
                <p className="font-mono text-[10px] mt-0.5" style={{ color: '#666' }}>
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>

        {/* ── Page body ── */}
        <div style={{ padding: '1.5rem 2rem', minHeight: 'calc(100vh - 56px)' }}>
          {children}
        </div>
      </div>
    </div>
  );
}