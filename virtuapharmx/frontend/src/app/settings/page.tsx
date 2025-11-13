'use client'

import DashboardLayout from '@/components/layout/DashboardLayout'
import { Save, RefreshCw, Info, Settings as SettingsIcon, Zap, Cpu } from 'lucide-react'

export default function SettingsPage() {
  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header with Gradient */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-500/20 via-neon-purple/20 to-pink-500/20 p-8 border border-white/10 backdrop-blur-xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-400/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-neon-purple/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
          
          <div className="relative flex items-start justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-500 to-neon-purple shadow-glow-purple">
                <SettingsIcon className="w-10 h-10 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-neon-purple mb-2">
                  Settings
                </h1>
                <p className="text-lg text-slate-300">
                  Configure platform parameters and preferences
                </p>
              </div>
            </div>
            <a href="/help/settings" className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold transition-all flex items-center space-x-2">
              <Info className="w-5 h-5" />
              <span>Documentation</span>
            </a>
          </div>
        </div>

        {/* Settings Sections */}
        <div className="space-y-6">
          {/* General */}
          <div className="relative p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 overflow-hidden group hover:border-white/30 transition-all">
            <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-cyan/10 rounded-full blur-3xl" />
            
            <div className="relative">
              <div className="flex items-center space-x-3 mb-6">
                <Cpu className="w-6 h-6 text-neon-cyan" />
                <h2 className="text-2xl font-bold text-white">General Settings</h2>
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-3">API Endpoint</label>
                  <input
                    type="text"
                    defaultValue="http://localhost:8000"
                    className="w-full px-5 py-4 rounded-xl bg-white/5 border border-white/10 focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/50 text-white placeholder-slate-400 transition-all font-mono"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-3">Default Model</label>
                  <select className="w-full px-5 py-4 rounded-xl bg-white/5 border border-white/10 focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/50 text-white transition-all cursor-pointer">
                    <option className="bg-slate-900">Ensemble (Recommended)</option>
                    <option className="bg-slate-900">XGBoost</option>
                    <option className="bg-slate-900">Neural Network</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Optimization */}
          <div className="relative p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 overflow-hidden group hover:border-white/30 transition-all">
            <div className="absolute top-0 left-0 w-48 h-48 bg-gradient-orange/10 rounded-full blur-3xl" />
            
            <div className="relative">
              <div className="flex items-center space-x-3 mb-6">
                <Zap className="w-6 h-6 text-neon-orange" />
                <h2 className="text-2xl font-bold text-white">Optimization Defaults</h2>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-3">Population Size</label>
                  <input 
                    type="number" 
                    defaultValue="100" 
                    className="w-full px-5 py-4 rounded-xl bg-white/5 border border-white/10 focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/50 text-white transition-all" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-3">Generations</label>
                  <input 
                    type="number" 
                    defaultValue="50" 
                    className="w-full px-5 py-4 rounded-xl bg-white/5 border border-white/10 focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/50 text-white transition-all" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-3">Crossover Rate</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    defaultValue="0.7" 
                    className="w-full px-5 py-4 rounded-xl bg-white/5 border border-white/10 focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/50 text-white transition-all" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-3">Mutation Rate</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    defaultValue="0.2" 
                    className="w-full px-5 py-4 rounded-xl bg-white/5 border border-white/10 focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/50 text-white transition-all" 
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-4">
            <button className="px-8 py-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold transition-all flex items-center space-x-2">
              <RefreshCw className="w-5 h-5" />
              <span>Reset to Defaults</span>
            </button>
            <button className="px-8 py-4 rounded-xl bg-gradient-to-br from-emerald-500 to-neon-cyan text-white font-bold hover:scale-105 transition-all shadow-glow-cyan flex items-center space-x-2">
              <Save className="w-5 h-5" />
              <span>Save Settings</span>
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
