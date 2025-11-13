'use client'

import { useState, useEffect } from 'react'
import { Activity, Zap, Command, Flame, Sparkles } from 'lucide-react'

interface HeaderProps {
  onCommandPaletteOpen: () => void
  activeCampaign: string | null
}

export default function Header({ onCommandPaletteOpen, activeCampaign }: HeaderProps) {
  const [time, setTime] = useState<Date | null>(null)

  useEffect(() => {
    // Set initial time on mount to avoid hydration mismatch
    setTime(new Date())
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <header className="h-20 border-b border-white/10 bg-black/40 backdrop-blur-xl relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-r from-neon-orange/10 via-neon-purple/10 to-neon-cyan/10 animate-gradient-shift bg-200" />
      <div className="absolute top-0 left-1/4 w-64 h-64 bg-neon-orange/5 rounded-full blur-3xl animate-float" />
      <div className="absolute top-0 right-1/4 w-64 h-64 bg-neon-cyan/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
      
      <div className="relative h-full px-8 flex items-center justify-between">
        {/* Logo & Title */}
        <div className="flex items-center space-x-6">
          {/* Animated Logo */}
          <div className="relative group">
            <div className="w-14 h-14 rounded-2xl bg-gradient-orange flex items-center justify-center shadow-glow-orange group-hover:scale-110 transition-transform">
              <Activity className="w-8 h-8 text-white" />
            </div>
            <div className="absolute inset-0 rounded-2xl bg-gradient-orange opacity-50 blur-xl animate-pulse" />
          </div>

          {/* Title */}
          <div>
            <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-vibrant bg-200 animate-gradient-shift">
              VirtuaPharmX
            </h1>
            <div className="text-xs font-mono text-slate-400 tracking-wider">
              AMP Discovery Platform <span className="text-neon-cyan">v1.0.0</span>
            </div>
          </div>

          {/* Active Campaign Indicator */}
          {activeCampaign && (
            <div className="ml-4 flex items-center space-x-2 px-4 py-2 rounded-xl bg-gradient-cyan/20 border border-neon-cyan/30 backdrop-blur-sm shadow-glow-cyan">
              <div className="w-2 h-2 rounded-full bg-neon-cyan animate-pulse shadow-neon" />
              <Flame className="w-4 h-4 text-neon-cyan animate-pulse" />
              <span className="text-sm font-bold text-neon-cyan">
                Campaign Active
              </span>
            </div>
          )}
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-6">
          {/* Neural Network Status */}
          <div className="flex items-center space-x-4 px-4 py-2 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-gradient-cyan flex items-center justify-center shadow-glow-cyan">
                <div className="w-5 h-5 rounded-full bg-white/20 animate-ping absolute" />
                <Zap className="w-5 h-5 text-white relative z-10" />
              </div>
            </div>
            <div className="text-left">
              <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                Neural Status
              </div>
              <div className="text-sm font-bold text-emerald-400 flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>ONLINE</span>
              </div>
            </div>
          </div>

          {/* System Time */}
          <div className="text-right px-4 py-2 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
            <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">
              System Time
            </div>
            <div className="text-sm font-bold text-white font-mono">
              {time ? time.toLocaleTimeString('en-US', { hour12: false }) : '--:--:--'}
            </div>
          </div>

          {/* Command Palette Button */}
          <button
            onClick={onCommandPaletteOpen}
            className="group relative px-5 py-3 rounded-xl bg-gradient-purple border border-white/20 hover:border-white/40 hover:scale-105 transition-all shadow-glow-purple"
          >
            <div className="flex items-center space-x-2">
              <Command className="w-5 h-5 text-white" />
              <span className="text-sm font-bold text-white">
                ⌘K
              </span>
            </div>

            {/* Hover glow */}
            <div className="absolute inset-0 rounded-xl bg-white/10 opacity-0 group-hover:opacity-100 blur transition-opacity duration-300" />
          </button>
        </div>
      </div>
    </header>
  )
}
