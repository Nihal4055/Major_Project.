'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, Shield, Activity } from 'lucide-react'

interface CandidateGalleryProps {
  onCandidateSelect: (sequence: string) => void
  selectedSequence: string | null
}

export default function CandidateGallery({
  onCandidateSelect,
  selectedSequence,
}: CandidateGalleryProps) {
  const [candidates, setCandidates] = useState(generateMockCandidates(8))

  return (
    <div className="glass-panel p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white/90">Top Candidates</h3>
        <span className="text-xs text-white/50">{candidates.length} found</span>
      </div>

      <div className="space-y-3">
        {candidates.map((candidate, index) => (
          <CandidateCard
            key={candidate.sequence}
            candidate={candidate}
            rank={index + 1}
            isSelected={candidate.sequence === selectedSequence}
            onClick={() => onCandidateSelect(candidate.sequence)}
          />
        ))}
      </div>
    </div>
  )
}

function CandidateCard({
  candidate,
  rank,
  isSelected,
  onClick,
}: {
  candidate: any
  rank: number
  isSelected: boolean
  onClick: () => void
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      onClick={onClick}
      className={`w-full text-left p-4 rounded-xl border transition-all duration-300 ${
        isSelected
          ? 'bg-cyan-500/10 border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.2)]'
          : 'bg-white/[0.02] border-white/10 hover:border-white/20'
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2">
          {rank <= 3 ? (
            <Sparkles className="w-4 h-4 text-amber-400" />
          ) : (
            <span className="text-xs text-white/50">#{rank}</span>
          )}
        </div>
        <div className="text-right">
          <div className="text-lg font-bold text-white">{candidate.score.toFixed(3)}</div>
          <div className="text-xs text-white/50">Score</div>
        </div>
      </div>

      <div className="font-mono text-xs text-white/70 bg-white/5 rounded p-2 mb-3 break-all">
        {candidate.sequence}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <MetricBadge
          icon={<Activity className="w-3 h-3" />}
          label="Activity"
          value={`${(candidate.activity * 100).toFixed(0)}%`}
          color="cyan"
        />
        <MetricBadge
          icon={<Shield className="w-3 h-3" />}
          label="Risk"
          value={candidate.risk}
          color={candidate.risk === 'LOW' ? 'emerald' : 'amber'}
        />
      </div>
    </motion.button>
  )
}

function MetricBadge({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode
  label: string
  value: string
  color: string
}) {
  const colorClasses = {
    cyan: 'text-cyan-400 bg-cyan-500/10',
    emerald: 'text-emerald-400 bg-emerald-500/10',
    amber: 'text-amber-400 bg-amber-500/10',
  }

  return (
    <div className={`flex items-center space-x-2 px-2 py-1.5 rounded-lg ${colorClasses[color as keyof typeof colorClasses]}`}>
      {icon}
      <div className="text-xs">
        <div className="text-white/40">{label}</div>
        <div className="font-medium">{value}</div>
      </div>
    </div>
  )
}

function generateMockCandidates(count: number) {
  const sequences = [
    'KWKLKLKKFIKKAFKAVKILKL',
    'GIGKFLHSAKKFGKAFVGEIMNS',
    'KLAKLAKKLAKLAK',
    'GLFDIVKKVVGALGSL',
    'RRWWRFKKLLRR',
    'ILRWPWWPWRR',
    'KFAKFAKFAKFA',
    'GLLSLLSLLGLLKKL',
  ]

  return Array.from({ length: count }, (_, i) => ({
    sequence: sequences[i % sequences.length],
    score: 0.95 - i * 0.04,
    activity: 0.8 + Math.random() * 0.2,
    risk: i < 5 ? 'LOW' : 'MED',
  }))
}
