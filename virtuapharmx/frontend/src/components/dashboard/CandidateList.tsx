'use client'

import { useState, useEffect } from 'react'
import { Trophy, Activity, Shield, AlertTriangle, Download, Eye } from 'lucide-react'

interface CandidateListProps {
  onCandidateSelect: (sequence: string) => void
  selectedSequence: string | null
}

interface Candidate {
  rank: number
  sequence: string
  compositeScore: number
  activityScore: number
  micPrediction: number
  riskScore: number
  riskCategory: string
  activitySpectrum: {
    gramPositive: number
    gramNegative: number
    fungal: number
  }
}

export default function CandidateList({
  onCandidateSelect,
  selectedSequence,
}: CandidateListProps) {
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Simulate loading candidates
    setTimeout(() => {
      setCandidates(generateMockCandidates(20))
      setLoading(false)
    }, 1000)
  }, [])

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="cyber-spinner mx-auto mb-4" />
          <div className="text-xs font-mono text-text-secondary">
            Loading candidates...
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-dark-border">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-mono font-bold text-text-primary">
            TOP CANDIDATES
          </h3>
          <button className="text-xs font-mono text-cyber-cyan hover:text-cyber-cyan-bright transition-colors flex items-center space-x-1">
            <Download className="w-3 h-3" />
            <span>Export</span>
          </button>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="p-2 rounded-md bg-dark-panel/50 border border-dark-border">
            <div className="text-xl font-mono font-bold text-cyber-cyan">
              {candidates.length}
            </div>
            <div className="text-xs font-mono text-text-secondary">
              Total
            </div>
          </div>
          <div className="p-2 rounded-md bg-dark-panel/50 border border-dark-border">
            <div className="text-xl font-mono font-bold text-cyber-green">
              {candidates.filter((c) => c.riskCategory === 'low').length}
            </div>
            <div className="text-xs font-mono text-text-secondary">
              Low Risk
            </div>
          </div>
          <div className="p-2 rounded-md bg-dark-panel/50 border border-dark-border">
            <div className="text-xl font-mono font-bold text-cyber-purple">
              {candidates.filter((c) => c.micPrediction < 10).length}
            </div>
            <div className="text-xs font-mono text-text-secondary">
              High Potency
            </div>
          </div>
        </div>
      </div>

      {/* Candidate List */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-3">
          {candidates.map((candidate) => (
            <CandidateCard
              key={candidate.rank}
              candidate={candidate}
              isSelected={candidate.sequence === selectedSequence}
              onSelect={() => onCandidateSelect(candidate.sequence)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

// Individual Candidate Card
function CandidateCard({
  candidate,
  isSelected,
  onSelect,
}: {
  candidate: Candidate
  isSelected: boolean
  onSelect: () => void
}) {
  const getRiskColor = (category: string) => {
    switch (category) {
      case 'low':
        return 'text-cyber-green border-cyber-green'
      case 'medium':
        return 'text-yellow-400 border-yellow-400'
      case 'high':
        return 'text-cyber-purple border-cyber-purple'
      default:
        return 'text-text-muted border-text-muted'
    }
  }

  return (
    <button
      onClick={onSelect}
      className={`w-full text-left p-4 rounded-lg border transition-all duration-300 ${
        isSelected
          ? 'border-cyber-cyan bg-cyber-cyan/5 shadow-neon-cyan-sm'
          : 'border-dark-border bg-dark-panel/50 hover:border-cyber-cyan/50 hover:bg-dark-panel'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2">
          {/* Rank Badge */}
          {candidate.rank <= 3 ? (
            <Trophy
              className={`w-5 h-5 ${
                candidate.rank === 1
                  ? 'text-yellow-400'
                  : candidate.rank === 2
                  ? 'text-gray-300'
                  : 'text-yellow-600'
              }`}
            />
          ) : (
            <div className="w-5 h-5 rounded-full bg-dark-bg flex items-center justify-center text-xs font-mono text-text-muted">
              {candidate.rank}
            </div>
          )}

          <div className="text-xs font-mono text-text-secondary">
            Rank #{candidate.rank}
          </div>
        </div>

        {/* Composite Score */}
        <div className="text-right">
          <div className="text-lg font-mono font-bold text-cyber-cyan">
            {candidate.compositeScore.toFixed(3)}
          </div>
          <div className="text-xs font-mono text-text-secondary">
            Score
          </div>
        </div>
      </div>

      {/* Sequence */}
      <div className="mb-3 p-2 rounded-md bg-dark-bg border border-dark-border">
        <div className="font-code text-xs text-text-primary break-all">
          {candidate.sequence}
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        {/* Activity */}
        <div className="flex items-center space-x-2">
          <Activity className="w-3 h-3 text-cyber-cyan" />
          <div className="text-xs">
            <span className="font-mono text-text-secondary">Activity: </span>
            <span className="font-mono font-medium text-text-primary">
              {(candidate.activityScore * 100).toFixed(0)}%
            </span>
          </div>
        </div>

        {/* Risk */}
        <div className="flex items-center space-x-2">
          <Shield className="w-3 h-3 text-cyber-green" />
          <div className="text-xs">
            <span className="font-mono text-text-secondary">Risk: </span>
            <span className={`font-mono font-medium ${getRiskColor(candidate.riskCategory).split(' ')[0]}`}>
              {candidate.riskCategory.toUpperCase()}
            </span>
          </div>
        </div>

        {/* MIC */}
        <div className="flex items-center space-x-2">
          <AlertTriangle className="w-3 h-3 text-yellow-400" />
          <div className="text-xs">
            <span className="font-mono text-text-secondary">MIC: </span>
            <span className="font-mono font-medium text-text-primary">
              {candidate.micPrediction.toFixed(1)} μg/mL
            </span>
          </div>
        </div>

        {/* Best Spectrum */}
        <div className="flex items-center space-x-2">
          <Eye className="w-3 h-3 text-cyber-purple" />
          <div className="text-xs">
            <span className="font-mono text-text-secondary">Best: </span>
            <span className="font-mono font-medium text-text-primary">
              {getBestSpectrum(candidate.activitySpectrum)}
            </span>
          </div>
        </div>
      </div>

      {/* Activity Spectrum Bars */}
      <div className="space-y-1">
        <SpectrumBar
          label="G+"
          value={candidate.activitySpectrum.gramPositive}
          color="bg-cyber-cyan"
        />
        <SpectrumBar
          label="G-"
          value={candidate.activitySpectrum.gramNegative}
          color="bg-cyber-purple"
        />
        <SpectrumBar
          label="Fungal"
          value={candidate.activitySpectrum.fungal}
          color="bg-cyber-green"
        />
      </div>
    </button>
  )
}

// Spectrum Bar Component
function SpectrumBar({
  label,
  value,
  color,
}: {
  label: string
  value: number
  color: string
}) {
  return (
    <div className="flex items-center space-x-2">
      <span className="text-xs font-mono text-text-secondary w-12">{label}</span>
      <div className="flex-1 h-1.5 bg-dark-bg rounded-full overflow-hidden">
        <div
          className={`h-full ${color} transition-all duration-300`}
          style={{ width: `${value * 100}%` }}
        />
      </div>
      <span className="text-xs font-mono text-text-muted w-8 text-right">
        {(value * 100).toFixed(0)}%
      </span>
    </div>
  )
}

// Helper function
function getBestSpectrum(spectrum: {
  gramPositive: number
  gramNegative: number
  fungal: number
}): string {
  const max = Math.max(spectrum.gramPositive, spectrum.gramNegative, spectrum.fungal)
  if (spectrum.gramPositive === max) return 'G+'
  if (spectrum.gramNegative === max) return 'G-'
  return 'Fungal'
}

// Generate mock candidates
function generateMockCandidates(count: number): Candidate[] {
  const sequences = [
    'KWKLKLKKFIKKAFKAVKILKL',
    'GIGKFLHSAKKFGKAFVGEIMNS',
    'KLAKLAKKLAKLAK',
    'FALALALALALA',
    'RRWWRFKKLLRR',
    'GLFDIVKKVVGALGSL',
    'KFAKFAKFAKFA',
    'ILRWPWWPWRR',
    'GLLSLLSLLGLLKKL',
    'KKLFKKILKYL',
  ]

  const riskCategories = ['low', 'medium', 'high']

  return Array.from({ length: count }, (_, i) => ({
    rank: i + 1,
    sequence: sequences[i % sequences.length] + String.fromCharCode(65 + i),
    compositeScore: 0.95 - i * 0.03,
    activityScore: 0.8 + Math.random() * 0.2,
    micPrediction: 2 + Math.random() * 20,
    riskScore: Math.random() * 0.5,
    riskCategory: riskCategories[Math.floor(Math.random() * 3)],
    activitySpectrum: {
      gramPositive: 0.6 + Math.random() * 0.4,
      gramNegative: 0.5 + Math.random() * 0.5,
      fungal: 0.3 + Math.random() * 0.4,
    },
  }))
}
