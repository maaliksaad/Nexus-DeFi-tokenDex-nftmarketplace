// ============================================================
//  app/faucet/page.tsx — FlareSwap Faucet
// ============================================================
'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PageLayout } from '@/components/PageLayout';
import { useFaucet } from '@/hooks/useFaucet';
import { useAccount } from 'wagmi';
import { useAppKit } from '@reown/appkit/react';
import { formatTokenAmount, formatCountdown } from '@/lib/utils';
import { Droplets, Clock, Zap, ExternalLink, AlertTriangle } from 'lucide-react';
import { CONTRACTS } from '@/config/contracts';

export default function FaucetPage() {
  const { isConnected } = useAccount();
  const { open } = useAppKit();
  const {
    canClaim, cooldownSeconds, totalClaimed,
    globalTotal, claimAmount, cooldownPeriod, faucetTokenAddr, usesMint, claim, isClaiming, isConfirmed, txHash,
  } = useFaucet();

  const isWrongToken = faucetTokenAddr && faucetTokenAddr.toLowerCase() !== CONTRACTS.PLATFORM_TOKEN.toLowerCase();

  const [countdown, setCountdown] = useState(cooldownSeconds);
  useEffect(() => {
    setCountdown(cooldownSeconds);
    if (cooldownSeconds <= 0) return;
    const id = setInterval(() => setCountdown(c => Math.max(0, c - 1)), 1000);
    return () => clearInterval(id);
  }, [cooldownSeconds]);

  const progressPct = countdown > 0 ? ((86400 - countdown) / 86400) * 100 : 100;

  return (
    <PageLayout title="Token Faucet" subtitle="claim free NXS every 24 hours">
      <div className="grid grid-cols-12 gap-4">

        {/* ── LEFT: claim panel ── */}
        <div className="col-span-12 md:col-span-7 lg:col-span-6 space-y-4">

          {/* Warnings */}
          {isWrongToken && (
            <div className="flex gap-2 p-3 font-mono text-[10px]" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '4px', color: '#ef4444' }}>
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div><strong>Config Error</strong> — Faucet pointing to wrong token.</div>
            </div>
          )}
          {usesMint === false && globalTotal === 0n && (
            <div className="flex gap-2 p-3 font-mono text-[10px]" style={{ background: 'rgba(250,204,21,0.08)', border: '1px solid rgba(250,204,21,0.2)', borderRadius: '4px', color: '#facc15' }}>
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              Faucet is empty — waiting to be funded.
            </div>
          )}

          {/* Main claim card */}
          <div className="panel p-6">
            {/* Amount display */}
            <div className="border-b pb-6 mb-6" style={{ borderColor: '#2a2a2a' }}>
              <div className="section-label mb-4">Claim Amount</div>
              <div className="flex items-end gap-3">
                <div className="font-display font-800 text-white" style={{ fontSize: '5rem', lineHeight: 1 }}>
                  {formatTokenAmount(claimAmount, 18, 0)}
                </div>
                <div className="mb-2">
                  <div className="font-mono font-700 text-base" style={{ color: '#f97316' }}>NXS</div>
                  <div className="font-mono text-[10px]" style={{ color: '#666' }}>tokens</div>
                </div>
              </div>
            </div>

            {/* Status indicator */}
            {isConnected && !canClaim && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 section-label">
                    <Clock className="w-3 h-3" style={{ color: '#facc15' }} /> Cooldown
                  </div>
                  <span className="font-mono font-700 text-sm" style={{ color: '#facc15' }}>{formatCountdown(countdown)}</span>
                </div>
                <div className="h-1 rounded-full overflow-hidden" style={{ background: '#1c1c1c' }}>
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: 'linear-gradient(90deg, #f97316, #facc15)' }}
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPct}%` }}
                    transition={{ duration: 0.4 }}
                  />
                </div>
              </div>
            )}

            {/* Claim button */}
            {isConnected ? (
              <button
                onClick={claim}
                disabled={!canClaim || isClaiming}
                className="w-full py-4 font-mono font-700 text-sm uppercase tracking-widest flex items-center justify-center gap-3 transition-all"
                style={{
                  background: canClaim ? '#f97316' : '#1c1c1c',
                  border: canClaim ? 'none' : '1px solid #2a2a2a',
                  color: canClaim ? '#000' : '#383838',
                  borderRadius: '4px',
                  cursor: canClaim ? 'pointer' : 'not-allowed',
                  boxShadow: canClaim ? '0 4px 16px rgba(249,115,22,0.3)' : 'none',
                }}
              >
                {isClaiming ? (
                  <><motion.div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full" animate={{ rotate: 360 }} transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }} /> Claiming...</>
                ) : canClaim ? (
                  <><Zap className="w-4 h-4" /> Claim {formatTokenAmount(claimAmount, 18, 0)} NXS Now</>
                ) : (
                  <><Clock className="w-4 h-4" /> Cooldown Active – {formatCountdown(countdown)}</>
                )}
              </button>
            ) : (
              <button onClick={() => open()} className="btn-primary w-full py-4">
                <Droplets className="w-4 h-4" /> Connect Wallet
              </button>
            )}

            {/* Success */}
            <AnimatePresence>
              {isConfirmed && txHash && (
                <motion.div
                  className="mt-4 flex items-center justify-between font-mono text-[10px] p-2.5"
                  style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: '4px' }}
                  initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                >
                  <span style={{ color: '#22c55e' }}>✓ Claimed successfully</span>
                  <a
                    href={`https://sepolia.etherscan.io/tx/${txHash}`}
                    target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1 hover:opacity-80"
                    style={{ color: '#a3a3a3' }}
                  >
                    View <ExternalLink className="w-3 h-3" />
                  </a>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ── RIGHT: stats panel ── */}
        <div className="col-span-12 md:col-span-5 lg:col-span-6 space-y-4">
          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Your Claimed', value: formatTokenAmount(totalClaimed, 18, 0), unit: 'NXS' },
              { label: 'Claim Size', value: formatTokenAmount(claimAmount, 18, 0), unit: 'NXS' },
              { label: 'Cooldown', value: Math.floor(cooldownPeriod / 3600).toString(), unit: 'HRS' },
              { label: 'Delivery', value: usesMint ? 'MINT' : 'SEND', unit: '' },
            ].map(s => (
              <div key={s.label} className="panel p-4">
                <div className="section-label mb-2">{s.label}</div>
                <div className="font-display font-800 text-white text-2xl leading-none">{s.value}</div>
                <div className="font-mono text-[10px] mt-1" style={{ color: '#f97316' }}>{s.unit}</div>
              </div>
            ))}
          </div>

          {/* How it works */}
          <div className="panel p-4">
            <div className="section-label mb-3">How It Works</div>
            <div className="space-y-3">
              {[
                ['01', 'Connect your wallet to the Sepolia testnet.'],
                ['02', 'Click claim — the faucet mints NXS directly to you.'],
                ['03', 'Wait 24 hours on-chain before claiming again.'],
                ['04', 'Use NXS to swap on DEX or buy NFTs in the Market.'],
              ].map(([n, t]) => (
                <div key={n} className="flex gap-3">
                  <span className="font-mono font-700 text-xs flex-shrink-0" style={{ color: '#f97316' }}>{n}</span>
                  <span className="font-mono text-[10px] leading-relaxed" style={{ color: '#666' }}>{t}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Global info */}
          <div className="panel p-4">
            <div className="section-label mb-3">Global Stats</div>
            <div className="flex justify-between font-mono text-[11px]">
              <span style={{ color: '#666' }}>Total Distributed</span>
              <span className="font-600 text-white">{formatTokenAmount(globalTotal, 18, 0)} NXS</span>
            </div>
          </div>
        </div>

      </div>
    </PageLayout>
  );
}
