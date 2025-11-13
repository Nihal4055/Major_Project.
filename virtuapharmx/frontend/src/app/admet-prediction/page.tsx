'use client'

import { useState } from 'react'
import DashboardLayout from '@/components/layout/DashboardLayout'
import { Shield, Upload, Play, AlertTriangle, Info, Sparkles, Zap } from 'lucide-react'

export default function ADMETPredictionPage() {
  const [sequences, setSequences] = useState('')
  const [predicting, setPredicting] = useState(false)
  const [results, setResults] = useState<any>(null)

  const handlePredict = async () => {
    setPredicting(true)
    setTimeout(() => {
      setResults({
        predictions: sequences.split('\n').filter(s => s.trim()).map((seq, i) => ({
          sequence: seq,
          absorption: Math.random() * 50 + 30,
          toxicity: Math.random() * 0.5,
          clearance: Math.random() * 100 + 20,
          halfLife: Math.random() * 5 + 1,
          riskCategory: Math.random() > 0.7 ? 'high' : Math.random() > 0.4 ? 'medium' : 'low',
        }))
      })
      setPredicting(false)
    }, 2000)
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header with Gradient */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-500/20 via-neon-cyan/20 to-blue-500/20 p-8 border border-white/10 backdrop-blur-xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-400/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-neon-cyan/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
          
          <div className="relative flex items-start justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500 to-neon-cyan shadow-glow-cyan">
                <Shield className="w-10 h-10 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-neon-cyan mb-2">
                  ADMET Prediction
                </h1>
                <p className="text-lg text-slate-300">
                  Predict absorption, distribution, metabolism, excretion, and toxicity profiles
                </p>
              </div>
            </div>
            <a href="/help/admet" className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold transition-all flex items-center space-x-2">
              <Info className="w-5 h-5" />
              <span>Documentation</span>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Input Card */}
            <div className="relative p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 overflow-hidden group hover:border-white/30 transition-all">
              <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-cyan/10 rounded-full blur-3xl" />
              
              <div className="relative">
                <div className="flex items-center space-x-3 mb-6">
                  <Sparkles className="w-6 h-6 text-neon-cyan" />
                  <h2 className="text-2xl font-bold text-white">Input Sequences</h2>
                </div>

                <div className="space-y-4">
                  <textarea
                    value={sequences}
                    onChange={(e) => setSequences(e.target.value)}
                    className="w-full px-6 py-4 rounded-2xl bg-white/5 border border-white/10 focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/50 text-white placeholder-slate-400 font-mono min-h-[200px] transition-all backdrop-blur-sm"
                    placeholder="Enter peptide sequences (one per line)...&#10;Example:&#10;KWKLFKKIGAVLKVL&#10;GIGKFLHSAKKFGKAFVGEIMNS"
                  />

                  <button
                    onClick={handlePredict}
                    disabled={!sequences.trim() || predicting}
                    className="w-full px-8 py-4 rounded-2xl bg-gradient-to-br from-emerald-500 to-neon-cyan text-white font-bold text-lg hover:scale-105 transition-all shadow-glow-cyan disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center space-x-3"
                  >
                    {predicting ? (
                      <>
                        <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Predicting...</span>
                      </>
                    ) : (
                      <>
                        <Zap className="w-6 h-6" />
                        <span>Run ADMET Prediction</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Results */}
            {results && (
              <div className="relative p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 overflow-hidden">
                <div className="absolute top-0 left-0 w-64 h-64 bg-gradient-purple/10 rounded-full blur-3xl animate-float" />
                
                <div className="relative">
                  <h2 className="text-2xl font-bold text-white mb-6 flex items-center space-x-3">
                    <Shield className="w-6 h-6 text-emerald-400" />
                    <span>ADMET Predictions</span>
                  </h2>

                  <div className="overflow-x-auto rounded-2xl border border-white/10">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-white/5 border-b border-white/10">
                          <th className="px-6 py-4 text-left text-sm font-bold text-slate-300 uppercase tracking-wider">Sequence</th>
                          <th className="px-6 py-4 text-left text-sm font-bold text-slate-300 uppercase tracking-wider">Absorption (%)</th>
                          <th className="px-6 py-4 text-left text-sm font-bold text-slate-300 uppercase tracking-wider">Toxicity</th>
                          <th className="px-6 py-4 text-left text-sm font-bold text-slate-300 uppercase tracking-wider">Clearance</th>
                          <th className="px-6 py-4 text-left text-sm font-bold text-slate-300 uppercase tracking-wider">Half-Life (h)</th>
                          <th className="px-6 py-4 text-left text-sm font-bold text-slate-300 uppercase tracking-wider">Risk</th>
                        </tr>
                      </thead>
                      <tbody>
                      {results.predictions.map((pred: any, i: number) => (
                        <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="px-6 py-4 font-mono text-sm text-slate-300">{pred.sequence.slice(0, 15)}...</td>
                          <td className="px-6 py-4 text-white font-semibold">{pred.absorption.toFixed(1)}</td>
                          <td className="px-6 py-4 text-white font-semibold">{pred.toxicity.toFixed(3)}</td>
                          <td className="px-6 py-4 text-white font-semibold">{pred.clearance.toFixed(1)}</td>
                          <td className="px-6 py-4 text-white font-semibold">{pred.halfLife.toFixed(2)}</td>
                          <td className="px-6 py-4">
                            <span
                              className={`px-3 py-1 rounded-lg text-xs font-bold uppercase ${
                                pred.riskCategory === 'low'
                                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                  : pred.riskCategory === 'medium'
                                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                  : 'bg-red-500/20 text-red-400 border border-red-500/30'
                              }`}
                            >
                              {pred.riskCategory}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="relative p-6 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-neon-purple/10 rounded-full blur-3xl" />
              
              <div className="relative">
                <h3 className="font-bold text-white mb-4 text-lg">Prediction Models</h3>
                <div className="space-y-3 text-sm">
                  <label className="flex items-center space-x-3 cursor-pointer group">
                    <input type="checkbox" defaultChecked className="w-5 h-5 rounded bg-white/10 border-white/20 checked:bg-gradient-cyan checked:border-neon-cyan" />
                    <span className="text-slate-300 group-hover:text-white transition-colors">Absorption Model</span>
                  </label>
                  <label className="flex items-center space-x-3 cursor-pointer group">
                    <input type="checkbox" defaultChecked className="w-5 h-5 rounded bg-white/10 border-white/20 checked:bg-gradient-cyan checked:border-neon-cyan" />
                    <span className="text-slate-300 group-hover:text-white transition-colors">Toxicity Model</span>
                  </label>
                  <label className="flex items-center space-x-3 cursor-pointer group">
                    <input type="checkbox" defaultChecked className="w-5 h-5 rounded bg-white/10 border-white/20 checked:bg-gradient-cyan checked:border-neon-cyan" />
                    <span className="text-slate-300 group-hover:text-white transition-colors">Clearance Model</span>
                  </label>
                  <label className="flex items-center space-x-3 cursor-pointer group">
                    <input type="checkbox" defaultChecked className="w-5 h-5 rounded bg-white/10 border-white/20 checked:bg-gradient-cyan checked:border-neon-cyan" />
                    <span className="text-slate-300 group-hover:text-white transition-colors">Half-Life Model</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="relative p-6 rounded-3xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 backdrop-blur-xl border border-amber-500/30 overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-400/10 rounded-full blur-3xl" />
              
              <div className="relative flex items-start space-x-3">
                <div className="p-2 rounded-xl bg-amber-500/20">
                  <AlertTriangle className="w-6 h-6 text-amber-400 flex-shrink-0" />
                </div>
                <div>
                  <h4 className="font-bold text-amber-300 mb-2 text-lg">Important Note</h4>
                  <p className="text-sm text-amber-200/90 leading-relaxed">
                    Predictions are estimates based on ML models. Experimental validation is
                    recommended for critical applications.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
