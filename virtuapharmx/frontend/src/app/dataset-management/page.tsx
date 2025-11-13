'use client'

import DashboardLayout from '@/components/layout/DashboardLayout'
import { Database, Plus, Upload, Download, Trash2, Info, Sparkles } from 'lucide-react'

export default function DatasetManagementPage() {
  const datasets = [
    { name: 'APD3 Database', sequences: 3124, source: 'External', lastUpdated: '2024-01-15' },
    { name: 'CAMP Repository', sequences: 8200, source: 'External', lastUpdated: '2024-01-10' },
    { name: 'Custom AMPs', sequences: 245, source: 'User', lastUpdated: '2024-01-20' },
    { name: 'Validated Hits', sequences: 89, source: 'User', lastUpdated: '2024-01-22' },
  ]

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header with Gradient */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500/20 via-neon-orange/20 to-neon-yellow/20 p-8 border border-white/10 backdrop-blur-xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-400/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-neon-orange/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
          
          <div className="relative flex items-start justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-4 rounded-2xl bg-gradient-orange shadow-glow-orange">
                <Database className="w-10 h-10 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-orange mb-2">
                  Dataset Management
                </h1>
                <p className="text-lg text-slate-300">
                  Manage peptide sequence databases and collections
                </p>
              </div>
            </div>
            <a href="/help/datasets" className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold transition-all flex items-center space-x-2">
              <Info className="w-5 h-5" />
              <span>Documentation</span>
            </a>
          </div>
        </div>

        {/* Actions Bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button className="px-6 py-3.5 rounded-xl bg-gradient-orange text-white font-bold hover:scale-105 transition-all shadow-glow-orange flex items-center space-x-2">
              <Plus className="w-5 h-5" />
              <span>New Dataset</span>
            </button>
            <button className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold transition-all flex items-center space-x-2">
              <Upload className="w-5 h-5" />
              <span>Import</span>
            </button>
          </div>

          <input
            type="text"
            placeholder="Search datasets..."
            className="w-80 px-5 py-3.5 rounded-xl bg-white/5 border border-white/10 focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/50 text-white placeholder-slate-400 transition-all"
          />
        </div>

        {/* Datasets Table */}
        <div className="relative p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 overflow-hidden">
          <div className="absolute top-0 left-0 w-64 h-64 bg-gradient-cyan/5 rounded-full blur-3xl animate-float" />
          
          <div className="relative overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full">
              <thead>
                <tr className="bg-white/5 border-b border-white/10">
                  <th className="px-6 py-5 text-left text-sm font-bold text-slate-300 uppercase tracking-wider">Dataset Name</th>
                  <th className="px-6 py-5 text-left text-sm font-bold text-slate-300 uppercase tracking-wider">Sequences</th>
                  <th className="px-6 py-5 text-left text-sm font-bold text-slate-300 uppercase tracking-wider">Source</th>
                  <th className="px-6 py-5 text-left text-sm font-bold text-slate-300 uppercase tracking-wider">Last Updated</th>
                  <th className="px-6 py-5 text-left text-sm font-bold text-slate-300 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {datasets.map((dataset, i) => (
                  <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="px-6 py-5">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 rounded-xl bg-gradient-cyan shadow-glow-sm">
                          <Database className="w-5 h-5 text-white" />
                        </div>
                        <span className="font-semibold text-white text-lg">{dataset.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="text-white font-bold text-lg">{dataset.sequences.toLocaleString()}</span>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`px-4 py-2 rounded-lg font-semibold text-sm ${
                        dataset.source === 'External' 
                          ? 'bg-gradient-to-br from-blue-500/20 to-cyan-500/20 text-cyan-300 border border-cyan-500/30' 
                          : 'bg-gradient-to-br from-purple-500/20 to-pink-500/20 text-pink-300 border border-pink-500/30'
                      }`}>
                        {dataset.source}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-slate-400 font-medium">{dataset.lastUpdated}</td>
                    <td className="px-6 py-5">
                      <div className="flex items-center space-x-2">
                        <button className="p-2.5 rounded-lg bg-white/10 hover:bg-gradient-cyan border border-white/10 hover:border-neon-cyan text-slate-300 hover:text-white transition-all group">
                          <Download className="w-5 h-5 group-hover:scale-110 transition-transform" />
                        </button>
                        <button className="p-2.5 rounded-lg bg-white/10 hover:bg-red-500/20 border border-white/10 hover:border-red-500 text-slate-300 hover:text-red-400 transition-all group">
                          <Trash2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
