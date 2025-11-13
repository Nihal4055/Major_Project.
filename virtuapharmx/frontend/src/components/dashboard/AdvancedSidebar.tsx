'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Play,
  Sparkles,
  Sliders,
  FlaskConical,
  ChevronDown,
  ChevronRight,
  Zap,
  Shield,
  Activity,
} from 'lucide-react'

interface AdvancedSidebarProps {
  onCampaignStart: (campaignId: string) => void
  onSequenceGenerate: (sequence: string) => void
}

export default function AdvancedSidebar({
  onCampaignStart,
  onSequenceGenerate,
}: AdvancedSidebarProps) {
  const [expandedSections, setExpandedSections] = useState<string[]>([
    'objectives',
    'admet',
  ])

  const toggleSection = (section: string) => {
    setExpandedSections((prev) =>
      prev.includes(section) ? prev.filter((s) => s !== section) : [...prev, section]
    )
  }

  const handleStartCampaign = () => {
    const campaignId = `camp_${Date.now()}`
    onCampaignStart(campaignId)
  }

  return (
    <aside className="w-80 border-r border-white/10 backdrop-blur-xl bg-white/[0.02] overflow-y-auto custom-scrollbar">
      <div className="p-6 space-y-6">
        {/* Primary Action */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleStartCampaign}
          className="w-full relative group overflow-hidden rounded-xl p-4 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 hover:border-cyan-400/50 transition-all duration-300"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-cyan-500/20">
                <Play className="w-5 h-5 text-cyan-400" />
              </div>
              <div className="text-left">
                <div className="text-sm font-semibold text-white">
                  Launch Campaign
                </div>
                <div className="text-xs text-white/50">
                  Start optimization
                </div>
              </div>
            </div>
            <Sparkles className="w-5 h-5 text-purple-400 animate-pulse" />
          </div>
        </motion.button>

        {/* Objectives Section */}
        <Section
          title="Optimization Objectives"
          icon={<Zap className="w-4 h-4" />}
          expanded={expandedSections.includes('objectives')}
          onToggle={() => toggleSection('objectives')}
        >
          <div className="space-y-3">
            <ObjectiveToggle
              label="Antimicrobial Activity"
              enabled={true}
              priority="P1"
              weight={0.4}
            />
            <ObjectiveToggle
              label="Membrane Selectivity"
              enabled={true}
              priority="P1"
              weight={0.3}
            />
            <ObjectiveToggle
              label="ADMET Score"
              enabled={true}
              priority="P2"
              weight={0.2}
            />
            <ObjectiveToggle
              label="Synthetic Accessibility"
              enabled={false}
              priority="P3"
              weight={0.1}
            />

            <div className="pt-3 mt-3 border-t border-white/5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/50">Emergent Objectives</span>
                <span className="text-purple-400 font-medium">2 discovered</span>
              </div>
            </div>
          </div>
        </Section>

        {/* ADMET Filters */}
        <Section
          title="ADMET Filters"
          icon={<Shield className="w-4 h-4" />}
          expanded={expandedSections.includes('admet')}
          onToggle={() => toggleSection('admet')}
        >
          <div className="space-y-4">
            <FilterSlider
              label="Max Toxicity"
              value={0.5}
              color="red"
            />
            <FilterSlider
              label="Min Activity"
              value={0.6}
              color="green"
            />
            <FilterSlider
              label="Selectivity Index"
              value={0.7}
              color="cyan"
            />

            <div className="grid grid-cols-2 gap-2 pt-2">
              <PresetButton>Strict</PresetButton>
              <PresetButton>Balanced</PresetButton>
            </div>
          </div>
        </Section>

        {/* Sequence Generator */}
        <Section
          title="Sequence Generator"
          icon={<FlaskConical className="w-4 h-4" />}
          expanded={expandedSections.includes('generator')}
          onToggle={() => toggleSection('generator')}
        >
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-white/50 mb-2">
                Length Range
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  defaultValue={10}
                  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-cyan-500/50"
                  min={5}
                  max={50}
                />
                <span className="text-white/30">-</span>
                <input
                  type="number"
                  defaultValue={30}
                  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-cyan-500/50"
                  min={5}
                  max={50}
                />
              </div>
            </div>

            <button
              onClick={() => onSequenceGenerate('KWKLKLKKFIKKAFKAVKILKL')}
              className="w-full px-4 py-2 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-sm font-medium hover:bg-emerald-500/30 transition-colors"
            >
              Generate Random
            </button>
          </div>
        </Section>

        {/* Advanced Parameters */}
        <Section
          title="Advanced Parameters"
          icon={<Sliders className="w-4 h-4" />}
          expanded={expandedSections.includes('advanced')}
          onToggle={() => toggleSection('advanced')}
        >
          <div className="space-y-3 text-xs">
            <ParamRow label="Population Size" value="100" />
            <ParamRow label="Generations" value="50" />
            <ParamRow label="Crossover Rate" value="0.7" />
            <ParamRow label="Mutation Rate" value="0.2" />
          </div>
        </Section>
      </div>
    </aside>
  )
}

function Section({
  title,
  icon,
  expanded,
  onToggle,
  children,
}: {
  title: string
  icon: React.ReactNode
  expanded: boolean
  onToggle: () => void
  children: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-white/[0.02] transition-colors"
      >
        <div className="flex items-center space-x-2">
          <div className="text-cyan-400">{icon}</div>
          <span className="text-sm font-medium text-white/90">{title}</span>
        </div>
        <motion.div
          animate={{ rotate: expanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="w-4 h-4 text-white/50" />
        </motion.div>
      </button>

      <motion.div
        initial={false}
        animate={{
          height: expanded ? 'auto' : 0,
          opacity: expanded ? 1 : 0,
        }}
        transition={{ duration: 0.2 }}
        className="overflow-hidden"
      >
        <div className="p-4 border-t border-white/5">{children}</div>
      </motion.div>
    </div>
  )
}

function ObjectiveToggle({
  label,
  enabled,
  priority,
  weight,
}: {
  label: string
  enabled: boolean
  priority: string
  weight: number
}) {
  return (
    <div className="flex items-center justify-between group">
      <div className="flex items-center space-x-3">
        <input
          type="checkbox"
          defaultChecked={enabled}
          className="w-4 h-4 rounded border-white/20 bg-white/5 text-cyan-500 focus:ring-cyan-500 focus:ring-offset-0"
        />
        <div>
          <div className="text-sm text-white/90">{label}</div>
          <div className="text-xs text-white/40">Weight: {weight}</div>
        </div>
      </div>
      <span className="px-2 py-0.5 rounded text-xs font-medium bg-purple-500/20 text-purple-400">
        {priority}
      </span>
    </div>
  )
}

function FilterSlider({
  label,
  value,
  color,
}: {
  label: string
  value: number
  color: string
}) {
  const colorClasses = {
    red: 'from-red-500 to-red-600',
    green: 'from-emerald-500 to-emerald-600',
    cyan: 'from-cyan-500 to-cyan-600',
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs text-white/50">{label}</label>
        <span className="text-xs text-white/90 font-medium">
          {(value * 100).toFixed(0)}%
        </span>
      </div>
      <input
        type="range"
        defaultValue={value}
        min={0}
        max={1}
        step={0.1}
        className="w-full h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer
          [&::-webkit-slider-thumb]:appearance-none
          [&::-webkit-slider-thumb]:w-4
          [&::-webkit-slider-thumb]:h-4
          [&::-webkit-slider-thumb]:rounded-full
          [&::-webkit-slider-thumb]:bg-gradient-to-r
          [&::-webkit-slider-thumb]:from-cyan-400
          [&::-webkit-slider-thumb]:to-purple-400
          [&::-webkit-slider-thumb]:cursor-pointer
          [&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(6,182,212,0.5)]"
      />
    </div>
  )
}

function PresetButton({ children }: { children: React.ReactNode }) {
  return (
    <button className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white/70 hover:bg-white/10 hover:text-white/90 hover:border-cyan-500/30 transition-all">
      {children}
    </button>
  )
}

function ParamRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-white/50">{label}</span>
      <span className="text-white/90 font-medium font-mono">{value}</span>
    </div>
  )
}
