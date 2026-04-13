// ============================================================
//  app/portfolio/page.tsx — FlareSwap Portfolio
// ============================================================
'use client';
import { motion } from 'framer-motion';
import { PageLayout } from '@/components/PageLayout';
import { useAccount } from 'wagmi';
import { useAppKit } from '@reown/appkit/react';
import { useTokenBalances, useDEXFactory, usePool } from '@/hooks/useDEX';
import { useUserNFTs, useBurnNFT } from '@/hooks/useNFTMarketplace';
import { SUPPORTED_TOKENS, CONTRACTS } from '@/config/contracts';
import { NFT_COLLECTION_ABI } from '@/config/abis';
import { useReadContract, usePublicClient } from 'wagmi';
import { formatTokenAmount, shortenAddress, ipfsToHttp } from '@/lib/utils';
import { Wallet, LayoutGrid, Droplets, ExternalLink, Copy, Trash2, TrendingUp } from 'lucide-react';
import { useState, useEffect } from 'react';
import { ListRowSkeleton, Skeleton } from '@/components/Skeleton';
import toast from 'react-hot-toast';

export default function PortfolioPage() {
  const { isConnected, address, chain } = useAccount();
  const { open } = useAppKit();

  if (!isConnected || !address) {
    return (
      <PageLayout title="Portfolio" subtitle="view balances, LP positions, and NFTs">
        <div
          className="flex flex-col items-center justify-center gap-6 panel"
          style={{ padding: '4rem', maxWidth: '400px', margin: '4rem auto' }}
        >
          <div
            style={{ width: '64px', height: '64px', background: '#1c1c1c', border: '1px solid #2a2a2a', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderLeft: '3px solid #f97316' }}
          >
            <Wallet className="w-7 h-7" style={{ color: '#f97316' }} />
          </div>
          <div className="text-center">
            <div className="font-display font-700 text-white text-base mb-2">No wallet connected</div>
            <div className="font-mono text-[10px]" style={{ color: '#666' }}>Connect to view your portfolio</div>
          </div>
          <button onClick={() => open()} className="btn-primary px-8">Connect Wallet</button>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout title="Portfolio" subtitle={shortenAddress(address)}>
      <div className="space-y-4">
        <WalletHeader address={address} chain={chain} />
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12 lg:col-span-5"><TokenBalances /></div>
          <div className="col-span-12 lg:col-span-7"><LPPositions /></div>
        </div>
        <NFTHoldings address={address} />
      </div>
    </PageLayout>
  );
}

function WalletHeader({ address, chain }: { address: string; chain: any }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(address);
    setCopied(true);
    toast.success('Copied!');
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="panel p-4 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div
          className="font-mono font-700 text-lg flex items-center justify-center"
          style={{ width: '48px', height: '48px', background: '#1c1c1c', border: '1px solid #f97316', borderRadius: '4px', color: '#f97316', fontSize: '0.85rem', flexShrink: 0 }}
        >
          {address.slice(2, 4).toUpperCase()}
        </div>
        <div>
          <div className="font-mono font-700 text-white text-sm">{shortenAddress(address, 8)}</div>
          {chain && (
            <div className="flex items-center gap-1.5 mt-1">
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#22c55e', boxShadow: '0 0 5px rgba(34,197,94,0.8)' }} />
              <span className="font-mono text-[10px]" style={{ color: '#22c55e' }}>{chain.name}</span>
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button onClick={copy} className="btn-ghost text-xs px-3 py-2 gap-1.5">
          <Copy className="w-3 h-3" /> {copied ? 'Copied' : 'Copy'}
        </button>
        <a
          href={`https://sepolia.etherscan.io/address/${address}`}
          target="_blank" rel="noopener noreferrer"
          className="btn-ghost text-xs px-3 py-2 gap-1.5"
        >
          <ExternalLink className="w-3 h-3" /> Explorer
        </a>
      </div>
    </div>
  );
}

function TokenBalances() {
  const { balances, isLoading } = useTokenBalances();
  return (
    <div className="panel h-full">
      <div className="flex items-center gap-2 px-4 py-3 border-b" style={{ borderColor: '#2a2a2a' }}>
        <TrendingUp className="w-3.5 h-3.5" style={{ color: '#f97316' }} />
        <span className="section-label">Token Balances</span>
      </div>
      <div>
        {isLoading ? (
          <div className="p-4 space-y-3">{[...Array(4)].map((_, i) => <ListRowSkeleton key={i} />)}</div>
        ) : SUPPORTED_TOKENS.map(token => {
          const balValue = balances[token.symbol];
          const bal = typeof balValue === 'bigint' ? balValue : 0n;
          return (
            <div
              key={token.symbol}
              className="flex items-center justify-between px-4 py-3 border-b last:border-0 transition-all hover:bg-white/[0.02]"
              style={{ borderColor: '#2a2a2a' }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-8 h-8 flex items-center justify-center font-mono font-700 text-sm"
                  style={{ background: `${token.color}15`, border: `1px solid ${token.color}30`, color: token.color, borderRadius: '4px', flexShrink: 0 }}
                >
                  {token.icon}
                </div>
                <div>
                  <div className="font-display font-700 text-white text-sm">{token.symbol}</div>
                  <div className="font-mono text-[9px]" style={{ color: '#666' }}>{token.name}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono font-700 text-white text-sm">{formatTokenAmount(bal, 18, 4, true)}</div>
                <div className="font-mono text-[9px]" style={{ color: token.color, opacity: 0.6 }}>{token.symbol}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function LPPositions() {
  const { allPools } = useDEXFactory();
  return (
    <div className="panel h-full">
      <div className="flex items-center gap-2 px-4 py-3 border-b" style={{ borderColor: '#2a2a2a' }}>
        <Droplets className="w-3.5 h-3.5" style={{ color: '#f97316' }} />
        <span className="section-label">Liquidity Positions</span>
      </div>
      {allPools.length === 0 ? (
        <div className="flex items-center justify-center py-12 font-mono text-xs" style={{ color: '#666' }}>No LP positions found</div>
      ) : (
        <div>
          {allPools.map(addr => <PoolRow key={addr} poolAddress={addr} />)}
        </div>
      )}
    </div>
  );
}

function PoolRow({ poolAddress }: { poolAddress: `0x${string}` }) {
  const pool = usePool(poolAddress);
  if (pool.userShares === 0n) return null;
  const tokenA = SUPPORTED_TOKENS.find(t => t.address.toLowerCase() === pool.tokenAAddr?.toLowerCase());
  const tokenB = SUPPORTED_TOKENS.find(t => t.address.toLowerCase() === pool.tokenBAddr?.toLowerCase());
  const shareUserA = pool.totalShares > 0n ? (pool.userShares * pool.reserves[0]) / pool.totalShares : 0n;
  const shareUserB = pool.totalShares > 0n ? (pool.userShares * pool.reserves[1]) / pool.totalShares : 0n;
  return (
    <div className="px-4 py-3 border-b last:border-0" style={{ borderColor: '#2a2a2a' }}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="font-mono font-700 text-sm" style={{ color: tokenA?.color }}>{tokenA?.symbol}</span>
          <span style={{ color: '#383838' }}>/</span>
          <span className="font-mono font-700 text-sm" style={{ color: tokenB?.color }}>{tokenB?.symbol}</span>
        </div>
        <span className="tag-orange">LP: {formatTokenAmount(pool.userShares, 18, 3, true)}</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {[{ token: tokenA, val: shareUserA }, { token: tokenB, val: shareUserB }].map(({ token, val }) => (
          <div key={token?.symbol} className="panel-2 p-2">
            <div className="section-label">{token?.symbol}</div>
            <div className="font-mono text-xs font-600 text-white">{formatTokenAmount(val, 18, 3, true)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function NFTHoldings({ address }: { address: string }) {
  const { tokenIds, balance, refetch } = useUserNFTs();
  const { burn, isPending: isBurning, isSuccess: isBurned } = useBurnNFT();
  const publicClient = usePublicClient();
  const [metas, setMetas] = useState<Record<string, any>>({});

  useEffect(() => { if (isBurned) refetch(); }, [isBurned, refetch]);

  useEffect(() => {
    if (!tokenIds.length || !publicClient) return;
    const fetchMetas = async () => {
      const res: Record<string, any> = {};
      for (const id of tokenIds) {
        try {
          const uri = await publicClient.readContract({ address: CONTRACTS.NFT_COLLECTION, abi: NFT_COLLECTION_ABI, functionName: 'tokenURI', args: [id] }) as string;
          if (uri) { const r = await fetch(ipfsToHttp(uri)); res[id.toString()] = await r.json(); }
        } catch { }
      }
      setMetas(res);
    };
    fetchMetas();
  }, [tokenIds, publicClient]);

  return (
    <div className="panel">
      <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: '#2a2a2a' }}>
        <div className="flex items-center gap-2">
          <LayoutGrid className="w-3.5 h-3.5" style={{ color: '#f97316' }} />
          <span className="section-label">NFT Collection</span>
        </div>
        <span className="tag-orange">{balance.toString()} OWNED</span>
      </div>

      {balance.toString() === '0' && tokenIds.length === 0 ? (
        <div className="flex items-center justify-center py-12 font-mono text-xs" style={{ color: '#666' }}>No NFTs found</div>
      ) : (
        <div className="p-4 grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-9 gap-2">
          {tokenIds.length === 0
            ? [...Array(8)].map((_, i) => <Skeleton key={i} height="90px" />)
            : tokenIds.map(id => {
              const meta = metas[id.toString()];
              const img = meta?.image ? ipfsToHttp(meta.image) : null;
              return (
                <div
                  key={id.toString()}
                  className="group relative aspect-square overflow-hidden cursor-pointer"
                  style={{ background: '#1c1c1c', border: '1px solid #2a2a2a', borderRadius: '4px' }}
                >
                  {img
                    ? <img src={img} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" alt={`#${id}`} />
                    : <div className="w-full h-full flex items-center justify-center font-mono text-[10px]" style={{ color: '#383838' }}>?</div>
                  }

                  {/* Hover overlay */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                    style={{ background: 'rgba(12,12,12,0.8)' }}
                  >
                    <button
                      onClick={() => { if (window.confirm(`Burn NFT #${id}?`)) burn(id); }}
                      disabled={isBurning}
                      style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)', borderRadius: '4px', color: '#ef4444', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* ID badge */}
                  <div
                    className="absolute bottom-1 left-1 font-mono text-[9px] font-700 px-1 py-0.5"
                    style={{ background: 'rgba(249,115,22,0.7)', color: 'black', borderRadius: '2px' }}
                  >
                    #{id.toString()}
                  </div>
                </div>
              );
            })
          }
        </div>
      )}
    </div>
  );
}
