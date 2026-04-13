// ============================================================
//  app/dex/page.tsx — FlareSwap DEX
// ============================================================
'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PageLayout } from '@/components/PageLayout';
import { TokenSelector } from '@/components/TokenSelector';
import { useDEXFactory, usePool, useSwap, useLiquidity, useTokenBalances } from '@/hooks/useDEX';
import { useAccount } from 'wagmi';
import { useAppKit } from '@reown/appkit/react';
import { useReadContract } from 'wagmi';
import { type SupportedToken, CONTRACTS, SUPPORTED_TOKENS } from '@/config/contracts';
import { DEX_FACTORY_ABI, LIQUIDITY_POOL_ABI } from '@/config/abis';
import { formatTokenAmount, parseTokenAmount, calcPriceImpact } from '@/lib/utils';
import { Skeleton } from '@/components/Skeleton';
import { ArrowLeftRight, Plus, Minus, ArrowDown, AlertTriangle, TrendingUp, Info } from 'lucide-react';

type Tab = 'swap' | 'add' | 'remove';

export default function DEXPage() {
  const [tab, setTab] = useState<Tab>('swap');

  return (
    <PageLayout title="DEX / Swap" subtitle="constant-product AMM · 0.3% fee">
      <div className="grid grid-cols-12 gap-4">
        {/* Left: tab panel */}
        <div className="col-span-12 lg:col-span-6 xl:col-span-5">

          {/* Tab bar */}
          <div
            className="flex border-b mb-4"
            style={{ borderColor: '#2a2a2a' }}
          >
            {([['swap', 'Swap', ArrowLeftRight], ['add', 'Add Liq', Plus], ['remove', 'Remove', Minus]] as const).map(([key, label, Icon]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className="flex items-center gap-1.5 px-4 py-2.5 font-mono text-xs font-600 uppercase tracking-wide transition-all relative"
                style={{
                  color: tab === key ? '#f97316' : '#666',
                  background: 'transparent',
                  borderBottom: tab === key ? '2px solid #f97316' : '2px solid transparent',
                  marginBottom: '-1px',
                }}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {tab === 'swap' && <SwapPanel key="swap" />}
            {tab === 'add' && <AddPanel key="add" />}
            {tab === 'remove' && <RemovePanel key="remove" />}
          </AnimatePresence>
        </div>

        {/* Right: info panel */}
        <div className="col-span-12 lg:col-span-6 xl:col-span-7 space-y-4">
          <div className="panel p-4">
            <div className="section-label mb-3">How It Works</div>
            {[
              ['Constant Product', 'x × y = k formula ensures prices adjust automatically based on supply.'],
              ['LP Fee Rewards', '0.3% of every swap goes directly to liquidity providers.'],
              ['Two-Step Buy', 'Approve token spending first, then execute the swap.'],
            ].map(([title, desc]) => (
              <div key={title} className="flex gap-3 py-3 border-b last:border-0" style={{ borderColor: '#2a2a2a' }}>
                <div className="w-1 flex-shrink-0 mt-1 rounded-full" style={{ height: '14px', background: '#f97316' }} />
                <div>
                  <div className="font-display font-700 text-xs text-white mb-0.5">{title}</div>
                  <div className="font-mono text-[10px] leading-relaxed" style={{ color: '#666' }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="panel p-4">
            <div className="section-label mb-3">Supported Pairs</div>
            {[['NXS', '#f97316', 'WETH', '#0ea5e9'], ['NXS', '#f97316', 'BETA', '#ec4899'], ['WETH', '#0ea5e9', 'BETA', '#ec4899']].map(([a, ca, b, cb]) => (
              <div key={`${a}${b}`} className="flex items-center gap-3 py-2.5 border-b last:border-0" style={{ borderColor: '#2a2a2a' }}>
                <span className="font-mono font-700 text-xs" style={{ color: ca }}>{a}</span>
                <ArrowLeftRight className="w-3 h-3" style={{ color: '#383838' }} />
                <span className="font-mono font-700 text-xs" style={{ color: cb }}>{b}</span>
                <span className="ml-auto font-mono text-[9px] px-1.5 py-0.5" style={{ background: 'rgba(249,115,22,0.1)', color: '#f97316', borderRadius: '2px' }}>0.3% FEE</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageLayout>
  );
}

// ─── Swap Panel ───────────────────────────────────────────────
function SwapPanel() {
  const { isConnected } = useAccount();
  const { open } = useAppKit();
  const { balances, refetch } = useTokenBalances();
  const [tokenIn, setTokenIn] = useState<SupportedToken>(SUPPORTED_TOKENS[0]);
  const [tokenOut, setTokenOut] = useState<SupportedToken>(SUPPORTED_TOKENS[1]);
  const [amountIn, setAmountIn] = useState('');
  const [step, setStep] = useState<'idle' | 'approved'>('idle');

  const { data: poolAddress } = useReadContract({
    address: CONTRACTS.DEX_FACTORY, abi: DEX_FACTORY_ABI,
    functionName: 'getPool', args: [tokenIn.address, tokenOut.address],
    query: { enabled: !!tokenIn && !!tokenOut },
  });

  const pool = usePool(poolAddress as `0x${string}` | undefined);
  const { approveAndSwap, executeSwap, isPending, txSuccess, isApproved } = useSwap(poolAddress as `0x${string}` | undefined);

  const amountInWei = parseTokenAmount(amountIn);
  const isZeroAddr = poolAddress === '0x0000000000000000000000000000000000000000';
  const noPool = isZeroAddr || !poolAddress;
  const direction = pool.tokenAAddr?.toLowerCase() === tokenIn.address.toLowerCase() ? 'AtoB' : 'BtoA';

  const { data: preview } = useReadContract({
    address: poolAddress as `0x${string}`, abi: LIQUIDITY_POOL_ABI,
    functionName: direction === 'AtoB' ? 'previewSwap' : 'previewSwapReverse',
    args: [amountInWei],
    query: { enabled: !noPool && amountInWei > 0n, refetchInterval: 5000 },
  });

  const priceImpact = (!noPool && pool.reserves[0] > 0n && amountInWei > 0n)
    ? calcPriceImpact(amountInWei, direction === 'AtoB' ? pool.reserves[0] : pool.reserves[1], direction === 'AtoB' ? pool.reserves[1] : pool.reserves[0])
    : 0;

  const balValue = balances[tokenIn.symbol];
  const bal = typeof balValue === 'bigint' ? balValue : 0n;
  const noLiquidity = !noPool && (pool.reserves[0] === 0n || pool.reserves[1] === 0n);

  const flip = () => { setTokenIn(tokenOut); setTokenOut(tokenIn); setAmountIn(''); setStep('idle'); };

  const handleSwap = () => {
    if (!isConnected) { open(); return; }
    if (!poolAddress || amountInWei === 0n) return;
    if (step === 'idle') approveAndSwap(tokenIn.address, amountInWei);
    else executeSwap(direction, amountInWei);
  };

  useEffect(() => {
    if (txSuccess) {
      setAmountIn('');
      setStep('idle');
      refetch();
    }
    else if (isApproved) {
      setStep('approved');
      executeSwap(direction, amountInWei);
    }
  }, [txSuccess, isApproved, executeSwap, direction, amountInWei, refetch]);

  return (
    <motion.div
      className="panel p-4 space-y-3"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    >
      {/* From */}
      <div>
        <div className="flex justify-between mb-1.5">
          <span className="section-label">From</span>
          <button
            className="font-mono text-[10px] transition-colors hover:text-orange-400"
            style={{ color: '#666' }}
            onClick={() => { setAmountIn(formatTokenAmount(bal, 18, 6)); setStep('idle'); }}
          >
            BAL: {formatTokenAmount(bal, 18, 3, true)} {tokenIn.symbol}
          </button>
        </div>
        <div className="flex gap-2">
          <input
            type="number" value={amountIn} onChange={e => { setAmountIn(e.target.value); setStep('idle'); }}
            placeholder="0.00"
            className="input-cyber flex-1"
            style={{ fontSize: '1.25rem', fontWeight: 700 }}
          />
          <div className="flex-shrink-0" style={{ width: '140px' }}>
            <TokenSelector value={tokenIn} onChange={t => { setTokenIn(t); setAmountIn(''); setStep('idle'); }} exclude={[tokenOut.address]} label="" />
          </div>
        </div>
      </div>

      {/* Flip */}
      <div className="flex justify-center">
        <button
          onClick={flip}
          className="w-8 h-8 flex items-center justify-center transition-all hover:rotate-180 duration-200"
          style={{ background: '#1c1c1c', border: '1px solid #2a2a2a', borderRadius: '4px', color: '#f97316' }}
        >
          <ArrowDown className="w-4 h-4" />
        </button>
      </div>

      {/* To */}
      <div>
        <span className="section-label mb-1.5 block">To</span>
        <div className="flex gap-2">
          <div
            className="input-cyber flex-1 flex items-center cursor-not-allowed"
            style={{ fontSize: '1.25rem', fontWeight: 700, color: preview ? '#f5f5f5' : '#383838', opacity: 0.9 }}
          >
            {preview ? formatTokenAmount(preview as bigint, 18, 6, true) : '0.00'}
          </div>
          <div className="flex-shrink-0" style={{ width: '140px' }}>
            <TokenSelector value={tokenOut} onChange={t => { setTokenOut(t); setStep('idle'); }} exclude={[tokenIn.address]} label="" />
          </div>
        </div>
      </div>

      {/* Route info */}
      {!noPool && amountInWei > 0n && preview && (
        <div className="panel-2 p-3 space-y-2">
          {[
            { k: 'Rate', v: `1 ${tokenIn.symbol} = ${formatTokenAmount(((preview as bigint) * BigInt(10) ** BigInt(18)) / amountInWei, 18, 4)} ${tokenOut.symbol}` },
            { k: 'Fee (0.3%)', v: `${formatTokenAmount(amountInWei * 3n / 1000n, 18, 4)} ${tokenIn.symbol}` },
            { k: 'Price Impact', v: `${priceImpact.toFixed(2)}%`, color: priceImpact > 5 ? '#ef4444' : priceImpact > 2 ? '#facc15' : '#22c55e' },
          ].map(row => (
            <div key={row.k} className="flex justify-between font-mono text-[10px]">
              <span style={{ color: '#666' }}>{row.k}</span>
              <span style={{ color: row.color ?? '#a3a3a3' }}>{row.v}</span>
            </div>
          ))}
        </div>
      )}

      {noPool && (
        <div className="flex items-center gap-2 p-2.5 font-mono text-[10px]" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '4px', color: '#ef4444' }}>
          <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
          No pool exists for this pair.
        </div>
      )}

      <button
        onClick={handleSwap}
        disabled={isPending || noPool || noLiquidity || amountInWei === 0n || bal < amountInWei || step !== 'idle'}
        className="btn-primary w-full py-3"
      >
        {(isPending || step !== 'idle')
          ? <><motion.div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full" animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} /> Processing...</>
          : !isConnected ? 'Connect Wallet'
            : noLiquidity ? 'Insufficient Liquidity'
              : 'Swap Tokens'
        }
      </button>
    </motion.div>
  );
}

// ─── Add Panel ────────────────────────────────────────────────
function AddPanel() {
  const { isConnected } = useAccount();
  const { open } = useAppKit();
  const { balances, refetch } = useTokenBalances();
  const [tokenA, setTokenA] = useState<SupportedToken>(SUPPORTED_TOKENS[0]);
  const [tokenB, setTokenB] = useState<SupportedToken>(SUPPORTED_TOKENS[1]);
  const [amtA, setAmtA] = useState('');
  const [amtB, setAmtB] = useState('');
  const [step, setStep] = useState<'idle' | 'approvedA' | 'approvedB' | 'ready'>('idle');

  const { data: poolAddress } = useReadContract({
    address: CONTRACTS.DEX_FACTORY, abi: DEX_FACTORY_ABI,
    functionName: 'getPool', args: [tokenA.address, tokenB.address],
    query: { enabled: !!tokenA && !!tokenB },
  });

  const pool = usePool(poolAddress as `0x${string}` | undefined);
  const { approveToken, addLiquidity, isPending, txType, isSuccess, isApprovedA, isApprovedB } = useLiquidity(poolAddress as `0x${string}` | undefined);
  const hasLiquidity = pool.reserves[0] > 0n;

  const isA0 = tokenA.address.toLowerCase() < tokenB.address.toLowerCase();
  const resA = isA0 ? pool.reserves[0] : pool.reserves[1];
  const resB = isA0 ? pool.reserves[1] : pool.reserves[0];

  const handleAmtAChange = (val: string) => {
    setAmtA(val); setStep('idle');
    if (hasLiquidity && val && resA > 0n) {
      // Calculate B required. 
      const bWei = (parseTokenAmount(val) * resB) / resA + 1n;
      setAmtB(formatTokenAmount(bWei, 18, 10)); // High precision for ratio
    }
  };

  const handleAdd = () => {
    if (!isConnected) { open(); return; }
    const aWei = parseTokenAmount(amtA); const bWei = parseTokenAmount(amtB);
    if (aWei === 0n || bWei === 0n) return;

    // contract expects arguments sorted by token address order (token0, token1)
    const [finalA, finalB] = isA0 ? [aWei, bWei] : [bWei, aWei];

    if (step === 'idle') approveToken(tokenA.address, aWei, true);
    else if (step === 'approvedA') approveToken(tokenB.address, bWei, false);
    else addLiquidity(finalA, finalB);
  };

  useEffect(() => {
    if (isApprovedA) {
      setStep('approvedA');
      const bWei = parseTokenAmount(amtB);
      approveToken(tokenB.address, bWei, false);
    }
    else if (isApprovedB) {
      setStep('ready');
      const aWei = parseTokenAmount(amtA);
      const bWei = parseTokenAmount(amtB);
      addLiquidity(aWei, bWei);
    }
    else if (isSuccess && txType === 'add') {
      setAmtA('');
      setAmtB('');
      setStep('idle');
      refetch();
    }
  }, [isApprovedA, isApprovedB, isSuccess, txType, approveToken, addLiquidity, tokenB.address, amtA, amtB, refetch]);

  const balA = typeof balances[tokenA.symbol] === 'bigint' ? balances[tokenA.symbol] : 0n;
  const balB = typeof balances[tokenB.symbol] === 'bigint' ? balances[tokenB.symbol] : 0n;

  return (
    <motion.div className="panel p-4 space-y-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="flex items-start gap-2 p-2.5 font-mono text-[10px]" style={{ background: 'rgba(249,115,22,0.06)', border: '1px solid rgba(249,115,22,0.15)', borderRadius: '4px', color: '#a3a3a3' }}>
        <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" style={{ color: '#f97316' }} />
        3-step: Approve A → Approve B → Add Liquidity
      </div>

      {[{ token: tokenA, setToken: setTokenA, amt: amtA, setAmt: handleAmtAChange, bal: balA, label: 'Token A', other: tokenB },
      { token: tokenB, setToken: setTokenB, amt: amtB, setAmt: (v: string) => { setAmtB(v); setStep('idle'); }, bal: balB, label: 'Token B', other: tokenA }
      ].map(({ token, setToken, amt, setAmt, bal, label, other }) => (
        <div key={label}>
          <div className="flex justify-between mb-1.5">
            <span className="section-label">{label}</span>
            <button className="font-mono text-[10px]" style={{ color: '#666' }} onClick={() => setAmt(formatTokenAmount(bal, 18, 6))}>
              Max: {formatTokenAmount(bal, 18, 3, true)}
            </button>
          </div>
          <input type="number" value={amt} onChange={e => setAmt(e.target.value)} placeholder="0.0" className="input-cyber mb-2" />
          <TokenSelector value={token} onChange={t => { setToken(t); setStep('idle'); }} exclude={[other.address]} showBalance />
        </div>
      ))}

      <button
        onClick={handleAdd}
        disabled={isPending || parseTokenAmount(amtA) === 0n || step !== 'idle'}
        className="btn-primary w-full py-3"
      >
        {(isPending || step !== 'idle') ? 'Processing...' : !isConnected ? 'Connect Wallet' : 'Add Liquidity'}
      </button>
    </motion.div>
  );
}

// ─── Remove Panel ─────────────────────────────────────────────
function RemovePanel() {
  const { isConnected } = useAccount();
  const { open } = useAppKit();
  const [tokenA, setTokenA] = useState<SupportedToken>(SUPPORTED_TOKENS[0]);
  const [tokenB, setTokenB] = useState<SupportedToken>(SUPPORTED_TOKENS[1]);
  const [percent, setPercent] = useState(50);

  const { data: poolAddress } = useReadContract({
    address: CONTRACTS.DEX_FACTORY, abi: DEX_FACTORY_ABI,
    functionName: 'getPool', args: [tokenA.address, tokenB.address],
    query: { enabled: !!tokenA && !!tokenB },
  });

  const pool = usePool(poolAddress as `0x${string}` | undefined);
  const { removeLiquidity, isPending } = useLiquidity(poolAddress as `0x${string}` | undefined);

  const sharesToRemove = pool.userShares > 0n ? (pool.userShares * BigInt(percent)) / 100n : 0n;
  const willGetA = pool.totalShares > 0n ? (sharesToRemove * pool.reserves[0]) / pool.totalShares : 0n;
  const willGetB = pool.totalShares > 0n ? (sharesToRemove * pool.reserves[1]) / pool.totalShares : 0n;

  return (
    <motion.div className="panel p-4 space-y-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      {/* Pool Stats */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="panel-2 p-3">
          <div className="section-label">Your Shares</div>
          <div className="font-mono text-xs font-700 text-white">{formatTokenAmount(pool.userShares, 18, 4, true)}</div>
        </div>
        <div className="panel-2 p-3">
          <div className="section-label">Pool Share</div>
          <div className="font-mono text-xs font-700 text-white">
            {pool.totalShares > 0n ? (Number(pool.userShares * 10000n / pool.totalShares) / 100).toFixed(2) : '0.00'}%
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <span className="section-label block mb-1.5">Token A</span>
          <TokenSelector value={tokenA} onChange={setTokenA} exclude={[tokenB.address]} label="" />
        </div>
        <div>
          <span className="section-label block mb-1.5">Token B</span>
          <TokenSelector value={tokenB} onChange={setTokenB} exclude={[tokenA.address]} label="" />
        </div>
      </div>

      <div className="panel-2 p-3">
        <div className="section-label mb-1">Your LP Shares</div>
        <div className="font-display font-700 text-white text-xl">{formatTokenAmount(pool.userShares, 18, 4)}</div>
        <div className="font-mono text-[10px]" style={{ color: '#666' }}>of {formatTokenAmount(pool.totalShares, 18, 4)} total</div>
      </div>

      {pool.userShares > 0n ? (
        <>
          <div>
            <div className="flex justify-between mb-2">
              <span className="section-label">Remove amount</span>
              <span className="font-mono text-[11px] font-700" style={{ color: '#f97316' }}>{percent}%</span>
            </div>
            <input type="range" min={1} max={100} value={percent} onChange={e => setPercent(Number(e.target.value))} className="w-full" style={{ accentColor: '#f97316' }} />
          </div>

          <div className="panel-2 p-3 space-y-2">
            <div className="section-label mb-1">You will receive</div>
            {[{ t: tokenA, v: willGetA }, { t: tokenB, v: willGetB }].map(({ t, v }) => (
              <div key={t.symbol} className="flex justify-between font-mono text-xs">
                <span style={{ color: t.color }}>{t.symbol}</span>
                <span className="text-white font-600">{formatTokenAmount(v, 18, 4)}</span>
              </div>
            ))}
          </div>

          <button
            onClick={() => isConnected ? removeLiquidity(sharesToRemove) : open()}
            disabled={isPending || sharesToRemove === 0n}
            className="btn-ghost w-full py-3"
            style={{ color: '#ef4444', borderColor: 'rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.06)' }}
          >
            {isPending ? 'Removing...' : `Remove ${percent}% Liquidity`}
          </button>
        </>
      ) : (
        <div className="text-center py-8 font-mono text-xs" style={{ color: '#666' }}>No LP shares found for this pool.</div>
      )}
    </motion.div>
  );
}
