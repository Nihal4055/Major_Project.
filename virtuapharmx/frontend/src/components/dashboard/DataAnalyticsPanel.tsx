'use client'

import { BarChart3, PieChart, LineChart } from 'lucide-react'

export default function DataAnalyticsPanel() {
  return (
    <div className="glass-panel h-full p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white/90">Analytics Overview</h3>
        <div className="flex items-center space-x-1">
          <TabButton active><BarChart3 className="w-4 h-4" /></TabButton>
          <TabButton><PieChart className="w-4 h-4" /></TabButton>
          <TabButton><LineChart className="w-4 h-4" /></TabButton>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 h-[calc(100%-40px)]">
        <AnalyticsCard
          title="Activity Distribution"
          value="94%"
          subtitle="High activity candidates"
          color="cyan"
        />
        <AnalyticsCard
          title="ADMET Compliance"
          value="87%"
          subtitle="Passing all filters"
          color="emerald"
        />
        <AnalyticsCard
          title="Avg. MIC"
          value="4.2"
          subtitle="μg/mL"
          color="purple"
        />
      </div>
    </div>
  )
}

function TabButton({ active, children }: { active?: boolean; children: React.ReactNode }) {
  return (
    <button
      className={`p-2 rounded-lg transition-colors ${
        active
          ? 'bg-cyan-500/20 text-cyan-400'
          : 'text-white/40 hover:text-white/70 hover:bg-white/5'
      }`}
    >
      {children}
    </button>
  )
}

function AnalyticsCard({
  title,
  value,
  subtitle,
  color,
}: {
  title: string
  value: string
  subtitle: string
  color: string
}) {
  const colorClasses = {
    cyan: 'from-cyan-500/10 to-cyan-600/5 border-cyan-500/20',
    emerald: 'from-emerald-500/10 to-emerald-600/5 border-emerald-500/20',
    purple: 'from-purple-500/10 to-purple-600/5 border-purple-500/20',
  }

  return (
    <div
      className={`p-4 rounded-xl bg-gradient-to-br ${colorClasses[color as keyof typeof colorClasses]} border backdrop-blur-sm`}
    >
      <div className="text-xs text-white/50 mb-2">{title}</div>
      <div className="text-3xl font-bold text-white mb-1">{value}</div>
      <div className="text-xs text-white/40">{subtitle}</div>
    </div>
  )
}
