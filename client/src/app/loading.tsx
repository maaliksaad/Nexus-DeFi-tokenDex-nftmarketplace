// ============================================================
//  app/loading.tsx — FlareSwap Terminal Loader
// ============================================================
'use client';
import { motion } from 'framer-motion';
import { Zap, Command } from 'lucide-react';

export default function Loading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0c0c0c] relative overflow-hidden font-mono">
      {/* Dynamic Scanline Effect */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          background: 'linear-gradient(rgba(249,115,22,0) 50%, rgba(249,115,22,1) 50%)',
          backgroundSize: '100% 4px',
        }}
      />

      {/* Background Glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(circle at 50% 50%, rgba(249,115,22,0.08) 0%, transparent 70%)',
        }}
      />

      <div className="relative flex flex-col items-center gap-10 max-w-xs w-full px-6">
        {/* Animated Central Core */}
        <motion.div
          className="relative"
          animate={{
            scale: [1, 1.02, 1],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <div className="relative z-10 w-24 h-24 flex items-center justify-center">
            {/* Pulsing Outer Ring */}
            <motion.div
              className="absolute inset-0 border-2 border-[#f97316] rounded-lg opacity-20"
              animate={{ rotate: 90, opacity: [0.1, 0.4, 0.1] }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            />
            {/* Spinning Middle Ring */}
            <motion.div
              className="absolute inset-2 border border-[#f97316]/40 rounded-sm"
              animate={{ rotate: -180 }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            />

            <Zap
              className="w-10 h-10 text-[#f97316] relative z-20"
              style={{
                filter: 'drop-shadow(0 0 12px rgba(249,115,22,0.6))'
              }}
            />
          </div>
        </motion.div>

        {/* Terminal Text Block */}
        <div className="w-full space-y-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <Command className="w-3 h-3 text-[#f97316]" />
              <p className="text-[10px] tracking-[0.3em] uppercase text-white/90 font-700">
                FlareSwap<span className="text-[#f97316]">.Terminal</span>
              </p>
            </div>

            <div className="h-1 w-full bg-[#1c1c1c] rounded-full overflow-hidden border border-[#2a2a2a]">
              <motion.div
                className="h-full bg-[#f97316]"
                initial={{ width: '0%' }}
                animate={{ width: ['0%', '40%', '45%', '90%', '100%'] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                style={{
                  boxShadow: '0 0 10px rgba(249,115,22,0.4)'
                }}
              />
            </div>
          </div>

          <div className="flex flex-col gap-0.5">
            {[
              { text: '> INITIALIZING CORE...', delay: 0 },
              { text: '> CONNECTING TO SEPOLIA...', delay: 0.5 },
              { text: '> DECRYPTING PROTOCOL...', delay: 1.0 },
              { text: '> READY.EXE', delay: 1.5, color: '#f97316' }
            ].map((line, i) => (
              <motion.p
                key={i}
                className="text-[9px] uppercase tracking-widest"
                style={{ color: line.color || '#666' }}
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: line.delay, duration: 0.2, repeat: Infinity, repeatDelay: 2.5 }}
              >
                {line.text}
              </motion.p>
            ))}
          </div>
        </div>
      </div>

      {/* Corner Data (Aesthetic Only) */}
      <div className="absolute bottom-6 left-6 flex flex-col gap-1 pointer-events-none">
        <div className="w-12 h-0.5 bg-[#f97316]/40" />
        <p className="text-[8px] text-[#2a2a2a] uppercase tracking-tighter">SECURE CONNECTION SEC_v1.2</p>
      </div>
    </div>
  );
}
