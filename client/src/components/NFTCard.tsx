// ============================================================
//  components/NFTCard.tsx — FlareSwap NFT card
// ============================================================
'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Tag, Zap, User, ShoppingCart, Check, Trash2 } from 'lucide-react';
import { type NFTListing } from '@/hooks/useNFTMarketplace';
import { type SupportedToken, SUPPORTED_TOKENS } from '@/config/contracts';
import { formatTokenAmount, ipfsToHttp, shortenAddress } from '@/lib/utils';
import { TokenSelector } from './TokenSelector';
import { usePriceInToken, useBuyNFT, useCancelListing } from '@/hooks/useNFTMarketplace';
import { CONTRACTS } from '@/config/contracts';
import { useAccount } from 'wagmi';
import { useAppKit } from '@reown/appkit/react';

interface NFTCardProps {
  listing: NFTListing;
  onBought?: () => void;
  index: number;
}

export function NFTCard({ listing, onBought, index }: NFTCardProps) {
  const { isConnected } = useAccount();
  const { open } = useAppKit();

  const [payToken, setPayToken] = useState<SupportedToken>(SUPPORTED_TOKENS[0]);
  const [step, setStep] = useState<'idle' | 'approving' | 'approved'>('idle');

  const { priceInToken } = usePriceInToken(listing.listingId, payToken.address);
  const { buyWithNXS, executeBuyWithNXS, buyWithToken, executeBuyWithToken, isPending, isSuccess, txSuccess, txType } = useBuyNFT();
  const { cancel, isPending: isCancelling, isSuccess: isCancelled } = useCancelListing();

  const { address } = useAccount();
  const isSeller = address && listing.seller.toLowerCase() === address.toLowerCase();
  const isNXS = payToken.address.toLowerCase() === CONTRACTS.PLATFORM_TOKEN.toLowerCase();
  const isMint = listing.type === 0;
  const imageUrl = listing.metadata?.image ? ipfsToHttp(listing.metadata.image) : null;
  const noLiquidity = priceInToken === 0n && !isNXS;

  const handleBuy = () => {
    if (!isConnected) { open(); return; }
    setStep('approving');
    if (isNXS) buyWithNXS(listing.listingId, listing.priceInNXS);
    else buyWithToken(listing.listingId, payToken.address, priceInToken);
  };

  useEffect(() => {
    if (txSuccess || isCancelled) { setStep('idle'); onBought?.(); }
    else if (isSuccess && txType === 'approve') {
      setStep('approved');
      if (isNXS) executeBuyWithNXS(listing.listingId);
      else executeBuyWithToken(listing.listingId, payToken.address);
    }
  }, [txSuccess, isSuccess, txType, onBought, isCancelled, isNXS, executeBuyWithNXS, executeBuyWithToken, listing.listingId, payToken.address]);

  return (
    <motion.div
      className="flex flex-col group cursor-default"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      style={{
        background: '#141414',
        border: '1px solid #2a2a2a',
        borderRadius: '6px',
        overflow: 'hidden',
        transition: 'border-color 0.15s',
      }}
      onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.borderColor = '#f97316'}
      onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.borderColor = '#2a2a2a'}
    >
      {/* ── Image ── */}
      <div className="relative aspect-[4/3] overflow-hidden" style={{ background: '#0c0c0c' }}>
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={listing.metadata?.name ?? `#${listing.tokenId}`}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div
              className="font-mono font-700 text-lg"
              style={{ color: '#2a2a2a' }}
            >
              #{listing.tokenId.toString()}
            </div>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-2 left-2">
          {isMint ? (
            <span
              className="font-mono text-[8px] font-700 uppercase px-1.5 py-0.5 flex items-center gap-1"
              style={{ background: '#22c55e', color: '#000', borderRadius: '2px' }}
            >
              <Zap className="w-2 h-2" /> MINT
            </span>
          ) : (
            <span
              className="font-mono text-[8px] font-700 uppercase px-1.5 py-0.5 flex items-center gap-1"
              style={{ background: '#f97316', color: '#000', borderRadius: '2px' }}
            >
              <Tag className="w-2 h-2" /> RESALE
            </span>
          )}
        </div>

        {/* Token ID + cancel */}
        {listing.tokenId > 0n && !isMint && (
          <div className="absolute top-2 right-2 flex gap-1">
            <span
              className="font-mono text-[8px] font-700 px-1.5 py-0.5"
              style={{ background: 'rgba(0,0,0,0.75)', color: '#a3a3a3', borderRadius: '2px' }}
            >
              #{listing.tokenId.toString()}
            </span>
            {isSeller && (
              <button
                onClick={e => { e.stopPropagation(); if (window.confirm('Cancel listing?')) cancel(listing.listingId); }}
                disabled={isCancelling}
                style={{ background: 'rgba(239,68,68,0.8)', color: '#fff', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '2px', border: 'none', cursor: 'pointer' }}
              >
                {isCancelling
                  ? <motion.div className="w-2.5 h-2.5 border-2 border-white/30 border-t-white rounded-full" animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} />
                  : <Trash2 className="w-2.5 h-2.5" />
                }
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Info ── */}
      <div className="p-2.5 flex flex-col gap-2 flex-1">
        <div>
          <div className="font-display font-700 text-[11px] text-white truncate">
            {listing.metadata?.name ?? (isMint ? 'Nexus Drop' : `Nexus #${listing.tokenId}`)}
          </div>
          <div className="flex items-center gap-1 mt-0.5">
            <User className="w-2.5 h-2.5" style={{ color: '#383838' }} />
            <span className="font-mono text-[8px] truncate" style={{ color: '#666' }}>
              {isMint ? 'Protocol' : shortenAddress(listing.seller)}
            </span>
          </div>
        </div>

        {/* Price */}
        <div
          className="flex justify-between items-center p-1.5"
          style={{ background: '#0c0c0c', border: '1px solid #1c1c1c', borderRadius: '3px' }}
        >
          <span className="font-mono text-[8px] uppercase" style={{ color: '#666' }}>Price</span>
          {noLiquidity ? (
            <span className="font-mono text-[8px] font-700" style={{ color: '#ef4444' }}>NO POOL</span>
          ) : (
            <span className="font-mono text-[10px] font-700 text-white">
              {formatTokenAmount(priceInToken, 18, 2)}{' '}
              <span style={{ color: payToken.color }}>{payToken.symbol}</span>
            </span>
          )}
        </div>

        {/* Token selector + buy */}
        <div className="space-y-1.5">
          <TokenSelector value={payToken} onChange={t => { setPayToken(t); setStep('idle'); }} label="" showBalance />

          <button
            onClick={handleBuy}
            disabled={isPending || noLiquidity}
            className="w-full font-mono font-700 text-[10px] uppercase tracking-wide py-2 flex items-center justify-center gap-1.5 transition-all"
            style={{
              background: noLiquidity ? '#1c1c1c' : step === 'approved' ? 'rgba(34,197,94,0.15)' : '#f97316',
              border: noLiquidity ? '1px solid #2a2a2a' : step === 'approved' ? '1px solid rgba(34,197,94,0.4)' : 'none',
              color: noLiquidity ? '#383838' : step === 'approved' ? '#22c55e' : '#000',
              borderRadius: '3px',
              cursor: isPending || noLiquidity ? 'not-allowed' : 'pointer',
            }}
          >
            {(isPending || step !== 'idle') ? (
              <motion.div className="w-3.5 h-3.5 border-2 border-current/30 border-t-current rounded-full" animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} />
            ) : !noLiquidity ? <ShoppingCart className="w-3.5 h-3.5" /> : null
            }
            {noLiquidity ? 'No Pool' : !isConnected ? 'Connect' : (isPending || step !== 'idle') ? 'Processing...' : 'Buy NFT'}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
