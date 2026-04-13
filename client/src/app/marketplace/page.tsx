// ============================================================
//  app/marketplace/page.tsx — FlareSwap NFT Marketplace
// ============================================================
'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PageLayout } from '@/components/PageLayout';
import { NFTCard } from '@/components/NFTCard';
import { useNFTListings, useCreateResaleListing, useUserNFTs, useMintNFT } from '@/hooks/useNFTMarketplace';
import { useAccount } from 'wagmi';
import { useAppKit } from '@reown/appkit/react';
import { useReadContract } from 'wagmi';
import { CONTRACTS } from '@/config/contracts';
import { NFT_COLLECTION_ABI } from '@/config/abis';
import { parseTokenAmount } from '@/lib/utils';
import { Image, Plus, RefreshCw, Search, Tag, Zap, ShoppingBag, AlertCircle } from 'lucide-react';
import { CardSkeleton } from '@/components/Skeleton';
import { useTokenBalances } from '@/hooks/useDEX';

export default function MarketplacePage() {
  const [mounted, setMounted] = useState(false);
  const { address, isConnected, chain } = useAccount();
  const { open } = useAppKit();
  const { balances } = useTokenBalances();

  useEffect(() => { setMounted(true); }, []);

  const isWrongChain = mounted && isConnected && chain?.id !== 11155111;
  const { listings, loading, refetch } = useNFTListings();

  const [filter, setFilter] = useState<'all' | 'resale'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showList, setShowList] = useState(false);
  const [showMint, setShowMint] = useState(false);
  const { refetch: refetchUserNFTs } = useUserNFTs();
  const { mint, isPending: isMinting } = useMintNFT();

  const { data: totalSupply, refetch: refetchTotalSupply } = useReadContract({
    address: CONTRACTS.NFT_COLLECTION, abi: NFT_COLLECTION_ABI,
    functionName: 'totalSupply',
    query: { refetchInterval: 5000 },
  });

  const filtered = listings
    .filter(l => {
      if (l.type === 0) return false;
      if (filter === 'resale' && l.type !== 1) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return l.tokenId.toString().includes(q) || l.metadata?.name?.toLowerCase().includes(q) || l.seller.toLowerCase().includes(q);
      }
      return true;
    })
    .sort((a, b) => Number(b.listingId - a.listingId));

  return (
    <>
      {isWrongChain && (
        <div className="fixed top-0 left-0 right-0 z-[60] text-black text-[10px] font-mono text-center py-1.5" style={{ background: '#ef4444' }}>
          ⚠ Wrong network — switch to Sepolia Testnet
        </div>
      )}

      <PageLayout
        title="NFT Market"
        subtitle={mounted ? `${listings.filter(l => l.type === 1).length} active listings` : 'Loading...'}
        actions={
          isConnected ? (
            <div className="flex items-center gap-2">
              <button onClick={() => setShowMint(true)} disabled={isMinting} className="btn-outline gap-1.5 py-2 px-3 text-xs">
                <Zap className="w-3.5 h-3.5" /> Mint
              </button>
              <button onClick={() => setShowList(true)} className="btn-primary gap-1.5 py-2 px-3 text-xs">
                <Tag className="w-3.5 h-3.5" /> List NFT
              </button>
            </div>
          ) : undefined
        }
      >
        {/* ── Stats row ── */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          {[
            { label: 'Active Listings', value: listings.filter(l => l.type === 1).length.toString() },
            { label: 'Total Minted', value: totalSupply?.toString() ?? '0' },
            { label: 'Max Supply', value: '10' },
          ].map((s, i) => (
            <div key={i} className="panel-2 p-3">
              <div className="section-label mb-1">{s.label}</div>
              <div className="font-display font-800 text-white text-2xl">{s.value}</div>
            </div>
          ))}
        </div>

        {/* ── Toolbar ── */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex gap-0 border border-collapse overflow-hidden" style={{ borderColor: '#2a2a2a', borderRadius: '4px' }}>
            {(['all', 'resale'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="px-4 py-2 font-mono text-xs uppercase tracking-wide transition-all"
                style={{
                  background: filter === f ? '#f97316' : '#141414',
                  color: filter === f ? '#000' : '#666',
                  borderRight: f === 'all' ? '1px solid #2a2a2a' : 'none',
                }}
              >
                {f === 'all' ? 'All' : 'Resale'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3" style={{ color: '#666' }} />
              <input
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="input-cyber pl-8 py-2 text-xs"
                style={{ width: '160px' }}
              />
            </div>
            <button
              onClick={() => refetch()}
              className="btn-ghost w-9 h-9 p-0 flex items-center justify-center transition-all hover:rotate-180 duration-300"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ── Grid ── */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {[...Array(12)].map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-20 gap-4 panel"
          >
            <ShoppingBag className="w-10 h-10" style={{ color: '#2a2a2a' }} />
            <div className="text-center">
              <div className="font-display font-700 text-white text-sm mb-1">No listings found</div>
              <div className="font-mono text-[10px]" style={{ color: '#666' }}>
                {searchQuery ? 'Try a different search' : 'No active NFT listings yet'}
              </div>
            </div>
            {isConnected && (
              <button onClick={() => { mint(address!); }} disabled={isMinting} className="btn-primary gap-2 text-xs py-2">
                <Zap className="w-3.5 h-3.5" /> {isMinting ? 'Minting...' : 'Mint First NFT'}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {filtered.map((listing, i) => (
              <NFTCard key={`${listing.listingId}-${listing.tokenId}-${i}`} listing={listing} index={i} onBought={refetch} />
            ))}
          </div>
        )}

        {/* ── Modals ── */}
        <AnimatePresence>
          {showList && <ListNFTModal onClose={() => setShowList(false)} onListed={refetch} currentListings={listings} />}
          {showMint && <MintNFTModal onClose={() => setShowMint(false)} onMinted={() => { refetch(); refetchUserNFTs(); refetchTotalSupply(); }} />}
        </AnimatePresence>
      </PageLayout>
    </>
  );
}

// ─── List NFT Modal ───────────────────────────────────────────
function ListNFTModal({ onClose, onListed, currentListings }: { onClose: () => void; onListed: () => void; currentListings: any[] }) {
  const { tokenIds } = useUserNFTs();
  const [selectedId, setSelectedId] = useState<bigint | null>(null);
  const [price, setPrice] = useState('');
  const [step, setStep] = useState<'idle' | 'approving' | 'listing'>('idle');
  const { approveNFT, createListing, isPending, isSuccess, isApproved } = useCreateResaleListing();

  useEffect(() => {
    if (isApproved && selectedId && price) {
      setStep('listing');
      createListing(selectedId, parseTokenAmount(price));
    }
  }, [isApproved, createListing, selectedId, price]);

  useEffect(() => {
    if (isSuccess && step === 'listing') {
      onListed();
      setTimeout(onClose, 1500);
    }
  }, [isSuccess, step, onListed, onClose]);

  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.8)' }} onClick={onClose} />
      <motion.div
        className="relative panel p-5 w-full max-w-md"
        initial={{ scale: 0.96, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96 }}
        style={{ borderLeft: '3px solid #f97316' }}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4" style={{ color: '#f97316' }} />
            <span className="font-display font-700 text-white text-sm">List NFT for Sale</span>
          </div>
          <button onClick={onClose} className="font-mono text-xs" style={{ color: '#666' }}>✕ Close</button>
        </div>

        {tokenIds.length === 0 ? (
          <div className="text-center py-8 font-mono text-xs" style={{ color: '#666' }}>You don&apos;t own any Nexus Genesis NFTs.</div>
        ) : (
          <>
            <div className="mb-4">
              <div className="section-label mb-2">Select NFT</div>
              <div className="grid grid-cols-5 gap-1.5">
                {tokenIds.map(id => (
                  <button
                    key={id.toString()}
                    onClick={() => setSelectedId(id)}
                    className="aspect-square font-mono text-xs font-700 transition-all"
                    style={{
                      background: selectedId === id ? '#f97316' : '#1c1c1c',
                      border: `1px solid ${selectedId === id ? '#f97316' : '#2a2a2a'}`,
                      borderRadius: '4px',
                      color: selectedId === id ? '#000' : '#666',
                    }}
                  >
                    #{id.toString()}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <div className="section-label mb-2">Price (NXS)</div>
              <input type="number" value={price} onChange={e => setPrice(e.target.value)} placeholder="500" className="input-cyber" />
            </div>

            {selectedId && currentListings.some(l => l.tokenId === selectedId && l.type === 1) && (
              <p className="mb-3 font-mono text-[10px] text-center" style={{ color: '#ef4444' }}>
                NFT is already listed.
              </p>
            )}

            <button
              onClick={() => {
                if (!selectedId || !price) return;
                setStep('approving');
                approveNFT(selectedId);
              }}
              disabled={!selectedId || !price || isPending || step !== 'idle' || currentListings.some(l => l.tokenId === selectedId && l.type === 1)}
              className="btn-primary w-full py-3"
            >
              {(isPending || step !== 'idle') ? 'Processing...' : 'List NFT'}
            </button>

            {isSuccess && (
              <p className="mt-3 font-mono text-[10px] text-center" style={{ color: '#22c55e' }}>
                {step === 'approving' ? 'NFT approved — click Step 2' : 'Listed! Refreshing...'}
              </p>
            )}
          </>
        )}
      </motion.div>
    </motion.div>
  );
}

// ─── Mint NFT Modal ───────────────────────────────────────────
function MintNFTModal({ onClose, onMinted }: { onClose: () => void; onMinted: () => void }) {
  const { address } = useAccount();
  const { mint, isPending, isSuccess } = useMintNFT();

  useEffect(() => {
    if (isSuccess) { onMinted(); setTimeout(onClose, 1500); }
  }, [isSuccess, onClose, onMinted]);

  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.8)' }} onClick={onClose} />
      <motion.div
        className="relative panel p-5 w-full max-w-xs"
        initial={{ scale: 0.96, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96 }}
        style={{ borderLeft: '3px solid #f97316' }}
      >
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4" style={{ color: '#f97316' }} />
            <span className="font-display font-700 text-white text-sm">Mint NFT</span>
          </div>
          <button onClick={onClose} className="font-mono text-xs" style={{ color: '#666' }}>✕</button>
        </div>

        <div
          className="flex flex-col items-center justify-center gap-3 mb-5 py-8"
          style={{ background: '#0c0c0c', border: '1px solid #2a2a2a', borderRadius: '4px' }}
        >
          <motion.div
            style={{ width: '64px', height: '64px', background: 'rgba(249,115,22,0.1)', border: '1px solid rgba(249,115,22,0.3)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            animate={{ boxShadow: ['0 0 0 0 rgba(249,115,22,0.3)', '0 0 20px 8px rgba(249,115,22,0)', '0 0 0 0 rgba(249,115,22,0.3)'] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Zap className="w-8 h-8" style={{ color: '#f97316' }} />
          </motion.div>
          <div className="text-center">
            <div className="font-display font-700 text-white text-sm">Nexus Genesis</div>
            <div className="font-mono text-[9px]" style={{ color: '#666' }}>Protocol Mint · ERC-721</div>
          </div>
        </div>

        <button
          onClick={() => { if (address) mint(address); }}
          disabled={isPending || isSuccess}
          className="btn-primary w-full py-3"
        >
          {isPending ? 'Confirming...' : isSuccess ? 'Minted! ✓' : 'Mint NFT'}
        </button>
      </motion.div>
    </motion.div>
  );
}
