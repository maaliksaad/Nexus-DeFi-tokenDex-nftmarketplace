// ============================================================
//  components/TokenSelector.tsx — FlareSwap token dropdown
// ============================================================
'use client';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';
import { SUPPORTED_TOKENS, type SupportedToken } from '@/config/contracts';
import { formatTokenAmount } from '@/lib/utils';
import { useTokenBalances } from '@/hooks/useDEX';

interface TokenSelectorProps {
  value: SupportedToken | null;
  onChange: (token: SupportedToken) => void;
  exclude?: `0x${string}`[];
  showBalance?: boolean;
  label?: string;
}

export function TokenSelector({ value, onChange, exclude = [], showBalance = false, label }: TokenSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { balances } = useTokenBalances();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setIsOpen(false);
    };
    if (isOpen) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen]);

  const available = SUPPORTED_TOKENS.filter(t => {
    return !(exclude || []).map(a => a.toLowerCase()).includes(t.address.toLowerCase());
  });

  return (
    <div className="relative" ref={containerRef}>
      {label && <p className="section-label mb-1.5">{label}</p>}

      <button
        onClick={() => setIsOpen(o => !o)}
        className="w-full flex items-center justify-between px-3 py-2 transition-all duration-150"
        style={{
          background: isOpen ? '#1c1c1c' : '#141414',
          border: `1px solid ${isOpen ? '#f97316' : '#2a2a2a'}`,
          borderRadius: '4px',
          outline: isOpen ? '2px solid rgba(249,115,22,0.1)' : 'none',
          outlineOffset: '0',
        }}
      >
        {value ? (
          <div className="flex items-center min-w-0">
            <div className="text-left min-w-0">
              <div className="font-mono font-700 text-xs text-white">{value.symbol}</div>
              {showBalance && (
                <div className="font-mono text-[9px] truncate" style={{ color: '#666' }}>
                  {formatTokenAmount((balances[value.symbol] as unknown as bigint | undefined) ?? 0n, 18, 3)}
                </div>
              )}
            </div>
          </div>
        ) : (
          <span className="font-mono text-xs" style={{ color: '#666' }}>Select token</span>
        )}
        <ChevronDown
          className="w-3.5 h-3.5 flex-shrink-0 transition-transform duration-150"
          style={{ color: isOpen ? '#f97316' : '#666', transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="absolute left-0 right-0 top-full mt-1 z-50 overflow-hidden"
            initial={{ opacity: 0, y: -6, scaleY: 0.95 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: -6, scaleY: 0.95 }}
            transition={{ duration: 0.12 }}
            style={{
              background: '#141414',
              border: '1px solid #2a2a2a',
              borderRadius: '4px',
              boxShadow: '0 16px 32px rgba(0,0,0,0.7)',
              transformOrigin: 'top',
              overflowY: 'auto',
              maxHeight: '260px',
            }}
          >
            {available.map((token, idx) => {
              const bal = (balances[token.symbol] as unknown as bigint | undefined) ?? 0n;
              const selected = value?.symbol === token.symbol;
              return (
                <button
                  key={token.symbol}
                  onClick={() => { onChange(token); setIsOpen(false); }}
                  className="w-full flex items-center justify-between px-3 py-2.5 transition-all duration-100"
                  style={{
                    background: selected ? 'rgba(249,115,22,0.08)' : 'transparent',
                    borderBottom: idx < available.length - 1 ? '1px solid #1c1c1c' : 'none',
                    borderLeft: selected ? '2px solid #f97316' : '2px solid transparent',
                  }}
                  onMouseEnter={e => { if (!selected) (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.03)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = selected ? 'rgba(249,115,22,0.08)' : 'transparent'; }}
                >
                  <div className="flex items-center">
                    <div className="text-left">
                      <div className="font-mono font-700 text-xs text-white">{token.symbol}</div>
                      <div className="font-mono text-[9px]" style={{ color: '#666' }}>{token.name}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {showBalance && (
                      <div className="text-right">
                        <div className="font-mono text-xs font-600 text-white">{formatTokenAmount(bal, 18, 3)}</div>
                      </div>
                    )}
                    {selected && <Check className="w-3.5 h-3.5" style={{ color: '#f97316', flexShrink: 0 }} />}
                  </div>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
