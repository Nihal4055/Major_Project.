'use client'

import { useState } from 'react'
import { Play, Settings, Filter, Sparkles, ChevronDown, ChevronRight } from 'lucide-react'

interface SidebarProps {
  onCampaignStart: (campaignId: string) => void
}

export default function Sidebar({ onCampaignStart }: SidebarProps) {
  const [objectivesExpanded, setObjectivesExpanded] = useState(true)
  const [filtersExpanded, setFiltersExpanded] = useState(true)
  const [paramsExpanded, setParamsExpanded] = useState(false)

  // Objective toggles
  const [objectives, setObjectives] = useState({
    activity: true,
    selectivity: true,
    admet: true,
    emergent: true,
  })

  // Filter values
  const [filters, setFilters] = useState({
    toxicity: 0.5,
    activity: 0.5,
    length: [10, 30],
  })

  // Optimization parameters
  const [params, setParams] = useState({
    population: 100,
    generations: 50,
    crossover: 0.7,
    mutation: 0.2,
  })

  const handleStartCampaign = () => {
    // Generate mock campaign ID
    const campaignId = `camp_${Date.now()}`
    onCampaignStart(campaignId)

    // Show notification (you can implement a toast system)
    console.log('Campaign started:', campaignId)
  }

  return (
    <aside className="w-80 border-r border-dark-border bg-dark-card/30 backdrop-blur-md overflow-y-auto">
      <div className="p-6 space-y-6">
        {/* Action Button */}
        <button
          onClick={handleStartCampaign}
          className="w-full cyber-button-primary group"
        >
          <div className="relative z-10 flex items-center justify-center space-x-2">
            <Play className="w-4 h-4" />
            <span>INITIATE SCREENING</span>
            <div className="ml-auto">
              <Sparkles className="w-4 h-4 animate-pulse" />
            </div>
          </div>
        </button>

        {/* Objective Discovery Section */}
        <Section
          title="OBJECTIVE DISCOVERY"
          icon={<Sparkles className="w-4 h-4" />}
          expanded={objectivesExpanded}
          onToggle={() => setObjectivesExpanded(!objectivesExpanded)}
        >
          <div className="space-y-3">
            {Object.entries(objectives).map(([key, enabled]) => (
              <div key={key} className="flex items-center justify-between">
                <label className="flex items-center space-x-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={(e) =>
                      setObjectives({ ...objectives, [key]: e.target.checked })
                    }
                    className="w-4 h-4 rounded border-dark-border bg-dark-panel text-cyber-cyan focus:ring-cyber-cyan focus:ring-offset-0"
                  />
                  <span className="text-sm font-mono text-text-secondary group-hover:text-text-primary transition-colors capitalize">
                    {key}
                  </span>
                </label>

                {/* Pareto Rank Badge */}
                {enabled && key !== 'emergent' && (
                  <span className="cyber-badge-cyan">
                    P{Math.floor(Math.random() * 3) + 1}
                  </span>
                )}

                {/* Emergent Indicator */}
                {key === 'emergent' && enabled && (
                  <span className="text-xs font-mono text-cyber-purple flex items-center space-x-1">
                    <Sparkles className="w-3 h-3" />
                    <span>Auto</span>
                  </span>
                )}
              </div>
            ))}

            {/* Correlation Heatmap Placeholder */}
            <div className="mt-4 p-3 rounded-md bg-dark-panel border border-dark-border">
              <div className="text-xs font-mono text-text-secondary mb-2">
                Objective Correlations
              </div>
              <div className="grid grid-cols-4 gap-1">
                {[...Array(16)].map((_, i) => {
                  const intensity = Math.random()
                  const color =
                    intensity > 0.7
                      ? 'bg-cyber-purple/50'
                      : intensity > 0.3
                      ? 'bg-cyber-cyan/30'
                      : 'bg-dark-bg'
                  return <div key={i} className={`h-4 ${color} rounded-sm`} />
                })}
              </div>
            </div>
          </div>
        </Section>

        {/* ADMET Filters Section */}
        <Section
          title="ADMET FILTERS"
          icon={<Filter className="w-4 h-4" />}
          expanded={filtersExpanded}
          onToggle={() => setFiltersExpanded(!filtersExpanded)}
        >
          <div className="space-y-4">
            {/* Toxicity Slider */}
            <SliderControl
              label="Max Toxicity"
              value={filters.toxicity}
              onChange={(value) => setFilters({ ...filters, toxicity: value })}
              min={0}
              max={1}
              step={0.1}
              valueDisplay={(v) => `${(v * 100).toFixed(0)}%`}
            />

            {/* Activity Slider */}
            <SliderControl
              label="Min Activity"
              value={filters.activity}
              onChange={(value) => setFilters({ ...filters, activity: value })}
              min={0}
              max={1}
              step={0.1}
              valueDisplay={(v) => `${(v * 100).toFixed(0)}%`}
            />

            {/* Length Range */}
            <div>
              <label className="block text-xs font-mono text-text-secondary mb-2">
                Length Range
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  value={filters.length[0]}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      length: [parseInt(e.target.value), filters.length[1]],
                    })
                  }
                  className="w-full cyber-input text-xs"
                  min={5}
                  max={50}
                />
                <span className="text-text-muted">-</span>
                <input
                  type="number"
                  value={filters.length[1]}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      length: [filters.length[0], parseInt(e.target.value)],
                    })
                  }
                  className="w-full cyber-input text-xs"
                  min={5}
                  max={50}
                />
              </div>
            </div>

            {/* Filter Presets */}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button className="text-xs font-mono px-3 py-2 rounded-md bg-dark-panel border border-dark-border hover:border-cyber-cyan transition-colors">
                Strict
              </button>
              <button className="text-xs font-mono px-3 py-2 rounded-md bg-dark-panel border border-dark-border hover:border-cyber-cyan transition-colors">
                Balanced
              </button>
            </div>
          </div>
        </Section>

        {/* Optimization Parameters */}
        <Section
          title="OPTIMIZATION PARAMS"
          icon={<Settings className="w-4 h-4" />}
          expanded={paramsExpanded}
          onToggle={() => setParamsExpanded(!paramsExpanded)}
        >
          <div className="space-y-4">
            <SliderControl
              label="Population Size"
              value={params.population}
              onChange={(value) => setParams({ ...params, population: Math.round(value) })}
              min={50}
              max={500}
              step={50}
              valueDisplay={(v) => v.toString()}
            />

            <SliderControl
              label="Generations"
              value={params.generations}
              onChange={(value) => setParams({ ...params, generations: Math.round(value) })}
              min={10}
              max={200}
              step={10}
              valueDisplay={(v) => v.toString()}
            />

            <SliderControl
              label="Crossover Rate"
              value={params.crossover}
              onChange={(value) => setParams({ ...params, crossover: value })}
              min={0}
              max={1}
              step={0.1}
              valueDisplay={(v) => v.toFixed(1)}
            />

            <SliderControl
              label="Mutation Rate"
              value={params.mutation}
              onChange={(value) => setParams({ ...params, mutation: value })}
              min={0}
              max={1}
              step={0.1}
              valueDisplay={(v) => v.toFixed(1)}
            />
          </div>
        </Section>

        {/* Constraint Manager */}
        <div className="p-4 rounded-md bg-dark-panel border border-dark-border">
          <div className="text-xs font-mono text-text-secondary mb-2">
            Active Constraints
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="cyber-badge-cyan">
              Synthesis ✓
            </span>
            <span className="cyber-badge-green">
              Solubility ✓
            </span>
          </div>
        </div>
      </div>
    </aside>
  )
}

// Collapsible Section Component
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
    <div className="border border-dark-border rounded-lg overflow-hidden bg-dark-panel/50">
      {/* Header */}
      <button
        onClick={onToggle}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-dark-panel/50 transition-colors group"
      >
        <div className="flex items-center space-x-2">
          <div className="text-cyber-cyan group-hover:text-cyber-cyan-bright transition-colors">
            {icon}
          </div>
          <span className="text-xs font-mono font-medium text-text-primary">
            {title}
          </span>
        </div>
        <div className="text-text-secondary group-hover:text-cyber-cyan transition-colors">
          {expanded ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </div>
      </button>

      {/* Content */}
      {expanded && <div className="p-4 border-t border-dark-border">{children}</div>}
    </div>
  )
}

// Slider Control Component
function SliderControl({
  label,
  value,
  onChange,
  min,
  max,
  step,
  valueDisplay,
}: {
  label: string
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  step: number
  valueDisplay: (value: number) => string
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs font-mono text-text-secondary">{label}</label>
        <span className="text-xs font-mono text-cyber-cyan font-medium">
          {valueDisplay(value)}
        </span>
      </div>
      <input
        type="range"
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        min={min}
        max={max}
        step={step}
        className="w-full h-2 bg-dark-bg rounded-lg appearance-none cursor-pointer
          [&::-webkit-slider-thumb]:appearance-none
          [&::-webkit-slider-thumb]:w-4
          [&::-webkit-slider-thumb]:h-4
          [&::-webkit-slider-thumb]:rounded-full
          [&::-webkit-slider-thumb]:bg-cyber-cyan
          [&::-webkit-slider-thumb]:shadow-neon-cyan-sm
          [&::-webkit-slider-thumb]:cursor-pointer
          [&::-moz-range-thumb]:w-4
          [&::-moz-range-thumb]:h-4
          [&::-moz-range-thumb]:rounded-full
          [&::-moz-range-thumb]:bg-cyber-cyan
          [&::-moz-range-thumb]:border-0
          [&::-moz-range-thumb]:shadow-neon-cyan-sm
          [&::-moz-range-thumb]:cursor-pointer"
        style={{
          background: `linear-gradient(to right, #00D9FF 0%, #00D9FF ${
            ((value - min) / (max - min)) * 100
          }%, #141A3F ${((value - min) / (max - min)) * 100}%, #141A3F 100%)`,
        }}
      />
    </div>
  )
}
