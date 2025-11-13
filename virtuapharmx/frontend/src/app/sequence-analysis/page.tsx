'use client'

import { useState } from 'react'
import DashboardLayout from '@/components/layout/DashboardLayout'
import { Upload, Play, Download, Info, Dna, Sparkles, Zap } from 'lucide-react'

export default function SequenceAnalysisPage() {
  const [sequences, setSequences] = useState('')
  const [results, setResults] = useState<any>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const handleAnalyze = async () => {
    setIsAnalyzing(true)
    // Simulate analysis
    setTimeout(() => {
      setResults({
        sequences: sequences.split('\n').filter(s => s.trim()),
        analyzed: 3,
        avgLength: 22,
        avgCharge: 6.5,
        avgHydrophobicity: 0.45,
      })
      setIsAnalyzing(false)
    }, 2000)
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header with Gradient */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-500/20 via-neon-cyan/20 to-emerald-500/20 p-8 border border-white/10 backdrop-blur-xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-400/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-neon-cyan/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
          
          <div className="relative flex items-start justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-4 rounded-2xl bg-gradient-cyan shadow-glow-cyan">
                <Dna className="w-10 h-10 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-neon-cyan mb-2">
                  Sequence Analysis
                </h1>
                <p className="text-lg text-slate-300">
                  Analyze peptide sequences for physicochemical properties and activity predictions
                </p>
              </div>
            </div>
            <a href="/help/sequence-analysis" className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold transition-all flex items-center space-x-2">
              <Info className="w-5 h-5" />
              <span>Documentation</span>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Input Panel */}
          <div className="lg:col-span-2 space-y-6">
            <div className="relative p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 overflow-hidden group hover:border-white/30 transition-all">
              <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-cyan/10 rounded-full blur-3xl" />
              
              <div className="relative">
                <div className="flex items-center space-x-3 mb-6">
                  <Sparkles className="w-6 h-6 text-neon-cyan" />
                  <h2 className="text-2xl font-bold text-white">Input Sequences</h2>
                </div>
                <p className="text-slate-300 mb-6">
                  Enter peptide sequences (one per line) or upload a FASTA file
                </p>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-300 mb-3">Peptide Sequences</label>
                    <textarea
                      value={sequences}
                      onChange={(e) => setSequences(e.target.value)}
                      className="w-full px-6 py-4 rounded-2xl bg-white/5 border border-white/10 focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/50 text-white placeholder-slate-400 font-mono text-sm min-h-[250px] transition-all"
                      placeholder="KWKLKLKKFIKKAFKAVKILKL&#10;GIGKFLHSAKKFGKAFVGEIMNS&#10;KLAKLAKKLAKLAK"
                    />
                    <div className="text-xs text-slate-400 mt-2">
                      Enter amino acid sequences using single-letter codes (A-Z)
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <button className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold transition-all flex items-center space-x-2">
                      <Upload className="w-5 h-5" />
                      <span>Upload FASTA</span>
                    </button>
                    <button
                      onClick={handleAnalyze}
                      disabled={!sequences.trim() || isAnalyzing}
                      className="flex-1 px-6 py-3 rounded-xl bg-gradient-cyan text-white font-bold hover:scale-105 transition-all shadow-glow-cyan disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center space-x-2"
                    >
                      {isAnalyzing ? (
                        <>
                          <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>Analyzing...</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-5 h-5" />
                          <span>Analyze Sequences</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Results */}
            {results && (
              <div className="relative p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 overflow-hidden">
                <div className="absolute top-0 left-0 w-64 h-64 bg-gradient-purple/10 rounded-full blur-3xl animate-float" />
                
                <div className="relative">
                  <h2 className="text-2xl font-bold text-white mb-6 flex items-center space-x-3">
                    <Sparkles className="w-6 h-6 text-emerald-400" />
                    <span>Analysis Results</span>
                  </h2>
                  <p className="card-description">
                    Physicochemical properties and predictions
                  </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <MetricBox label="Sequences Analyzed" value={results.analyzed} />
                  <MetricBox label="Avg. Length" value={results.avgLength} unit="aa" />
                  <MetricBox label="Avg. Charge" value={results.avgCharge} unit="+" />
                  <MetricBox
                    label="Avg. Hydrophobicity"
                    value={results.avgHydrophobicity}
                  />
                </div>

                <div className="table-container">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Sequence</th>
                        <th>Length</th>
                        <th>Charge</th>
                        <th>MW (kDa)</th>
                        <th>Activity</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.sequences.map((seq: string, i: number) => (
                        <tr key={i}>
                          <td className="font-mono text-xs">{seq.slice(0, 20)}...</td>
                          <td>{seq.length}</td>
                          <td>+{Math.floor(Math.random() * 10)}</td>
                          <td>{(Math.random() * 3 + 1).toFixed(1)}</td>
                          <td>{(Math.random() * 0.5 + 0.5).toFixed(2)}</td>
                          <td>
                            <span className="badge-success">Valid</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 flex justify-end">
                  <button className="btn-secondary btn-sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export Results (CSV)
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar Info */}
          <div className="space-y-6">
            <div className="card-compact">
              <h3 className="font-semibold text-slate-200 mb-3">Analysis Parameters</h3>
              <div className="space-y-3">
                <div>
                  <label className="label">Sequence Format</label>
                  <select className="input">
                    <option>Single-letter code</option>
                    <option>Three-letter code</option>
                  </select>
                </div>
                <div>
                  <label className="label">Activity Model</label>
                  <select className="input">
                    <option>Default (Ensemble)</option>
                    <option>XGBoost</option>
                    <option>Neural Network</option>
                  </select>
                </div>
                <div>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="checkbox" className="w-4 h-4" defaultChecked />
                    <span className="text-sm text-slate-300">
                      Include structure prediction
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <div className="card-compact bg-blue-900/20 border-blue-800">
              <h4 className="font-semibold text-blue-300 mb-2">Tip</h4>
              <p className="text-sm text-blue-200/80">
                For best results, sequences should be between 8-50 amino acids long and
                use only standard amino acid codes.
              </p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

function MetricBox({
  label,
  value,
  unit,
}: {
  label: string
  value: number
  unit?: string
}) {
  return (
    <div className="p-3 rounded-lg bg-slate-800 border border-slate-700">
      <div className="text-xs text-slate-500 mb-1">{label}</div>
      <div className="text-xl font-bold text-slate-100">
        {value}
        {unit && <span className="text-sm text-slate-400 ml-1">{unit}</span>}
      </div>
    </div>
  )
}
