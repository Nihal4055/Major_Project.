'use client'

import { useState } from 'react'
import DashboardLayout from '@/components/layout/DashboardLayout'
import { Search, Upload, Settings, Play, Download, Info, Sparkles, Zap, FileText } from 'lucide-react'

export default function BatchScreeningPage() {
  const [screening, setScreening] = useState(false)
  const [progress, setProgress] = useState(0)

  const handleStartScreening = () => {
    setScreening(true)
    let p = 0
    const interval = setInterval(() => {
      p += 5
      setProgress(p)
      if (p >= 100) {
        clearInterval(interval)
        setScreening(false)
      }
    }, 500)
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header with Gradient */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-neon-purple/20 via-pink-500/20 to-neon-purple/20 p-8 border border-white/10 backdrop-blur-xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-neon-purple/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-pink-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
          
          <div className="relative flex items-start justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-neon-purple to-pink-500 shadow-glow-purple">
                <Search className="w-10 h-10 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-neon-purple to-pink-500 mb-2">
                  Batch Screening
                </h1>
                <p className="text-lg text-slate-300">
                  High-throughput screening of large peptide libraries
                </p>
              </div>
            </div>
            <a href="/help/batch-screening" className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold transition-all flex items-center space-x-2">
              <Info className="w-5 h-5" />
              <span>Documentation</span>
            </a>
          </div>
        </div>

        {/* Configuration */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="relative p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 overflow-hidden group hover:border-white/30 transition-all">
              <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-purple/10 rounded-full blur-3xl" />
              
              <div className="relative">
                <div className="flex items-center space-x-3 mb-6">
                  <FileText className="w-6 h-6 text-neon-purple" />
                  <h2 className="text-2xl font-bold text-white">Upload Library</h2>
                </div>
                <p className="text-slate-300 mb-6">Upload a peptide library for screening</p>

                <div className="space-y-4">
                  <div className="relative border-2 border-dashed border-white/20 rounded-2xl p-16 text-center hover:border-neon-purple/50 transition-all cursor-pointer bg-gradient-to-br from-neon-purple/5 to-transparent group/upload overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-purple opacity-0 group-hover/upload:opacity-10 transition-opacity" />
                    <Upload className="w-16 h-16 text-neon-purple mx-auto mb-4 group-hover/upload:scale-110 transition-transform" />
                    <p className="text-white mb-2 font-semibold text-lg">
                      Drop FASTA file here or click to browse
                    </p>
                    <p className="text-sm text-slate-400">Supports .fasta, .fa, .csv files</p>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-sm text-slate-400">No file selected</span>
                    <button className="px-6 py-2.5 rounded-xl bg-gradient-purple text-white font-semibold hover:scale-105 transition-all shadow-glow-purple">
                      Browse Files
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Screening Progress */}
            {screening && (
              <div className="relative p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 overflow-hidden animate-slide-up">
                <div className="absolute top-0 left-0 w-64 h-64 bg-neon-cyan/10 rounded-full blur-3xl animate-pulse" />
                
                <div className="relative">
                  <div className="flex items-center space-x-3 mb-6">
                    <Zap className="w-6 h-6 text-neon-cyan animate-pulse" />
                    <h2 className="text-2xl font-bold text-white">Screening in Progress</h2>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <div className="flex justify-between text-sm mb-3">
                        <span className="text-slate-300 font-medium">Progress</span>
                        <span className="text-white font-bold text-lg">{progress}%</span>
                      </div>
                      <div className="h-4 rounded-full bg-white/10 overflow-hidden border border-white/20">
                        <div 
                          className="h-full bg-gradient-to-r from-neon-purple via-pink-500 to-neon-cyan transition-all duration-500 shadow-glow-purple" 
                          style={{ width: `${progress}%` }} 
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-500/10 to-transparent border border-emerald-500/20">
                        <span className="text-slate-400 text-sm block mb-1">Processed:</span>
                        <span className="text-white text-2xl font-bold">
                          {Math.floor((progress / 100) * 1000)}
                        </span>
                      </div>
                      <div className="p-4 rounded-xl bg-gradient-to-br from-amber-500/10 to-transparent border border-amber-500/20">
                        <span className="text-slate-400 text-sm block mb-1">Remaining:</span>
                        <span className="text-white text-2xl font-bold">
                          {1000 - Math.floor((progress / 100) * 1000)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="relative p-6 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-orange/10 rounded-full blur-3xl" />
              
              <div className="relative">
                <h3 className="font-bold text-white mb-6 flex items-center text-lg">
                  <Settings className="w-5 h-5 mr-2 text-neon-orange" />
                  Screening Parameters
                </h3>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-300 mb-3">Min Activity Score</label>
                    <input 
                      type="range" 
                      min="0" 
                      max="1" 
                      step="0.1" 
                      defaultValue="0.5" 
                      className="w-full h-2 rounded-full bg-white/10 appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gradient-orange [&::-webkit-slider-thumb]:shadow-glow-orange" 
                    />
                    <div className="text-sm text-neon-orange font-bold mt-2">0.5</div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-300 mb-3">Max Toxicity</label>
                    <input 
                      type="range" 
                      min="0" 
                      max="1" 
                      step="0.1" 
                      defaultValue="0.5" 
                      className="w-full h-2 rounded-full bg-white/10 appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gradient-purple [&::-webkit-slider-thumb]:shadow-glow-purple" 
                    />
                    <div className="text-sm text-neon-purple font-bold mt-2">0.5</div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-300 mb-3">Top K Candidates</label>
                    <input 
                      type="number" 
                      defaultValue="100" 
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/50 text-white transition-all" 
                    />
                  </div>
                </div>

                <button
                  onClick={handleStartScreening}
                  disabled={screening}
                  className="w-full mt-6 px-6 py-4 rounded-2xl bg-gradient-to-br from-neon-purple to-pink-500 text-white font-bold text-lg hover:scale-105 transition-all shadow-glow-purple disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center space-x-2"
                >
                  <Play className="w-5 h-5" />
                  <span>Start Screening</span>
                </button>
              </div>
            </div>

            <div className="relative p-6 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 overflow-hidden">
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-cyan/10 rounded-full blur-3xl" />
              
              <div className="relative">
                <h3 className="font-bold text-white mb-4 text-lg">Statistics</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 rounded-xl bg-white/5">
                    <span className="text-slate-400 text-sm">Total Sequences:</span>
                    <span className="text-white font-bold text-lg">0</span>
                  </div>
                  <div className="flex justify-between items-center p-3 rounded-xl bg-white/5">
                    <span className="text-slate-400 text-sm">Estimated Time:</span>
                    <span className="text-white font-bold text-lg">--</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
