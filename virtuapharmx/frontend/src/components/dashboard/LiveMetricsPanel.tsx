'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

export default function LiveMetricsPanel() {
  const [metrics, setMetrics] = useState({
    throughput: 2847,
    latency: 42,
    queueSize: 12,
    successRate: 94.5,
  })

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics({
        throughput: 2400 + Math.floor(Math.random() * 800),
        latency: 35 + Math.floor(Math.random() * 25),
        queueSize: Math.floor(Math.random() * 30),
        successRate: 92 + Math.random() * 8,
      })
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="glass-panel p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white/90">Live Metrics</h3>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs text-white/50">Real-time</span>
        </div>
      </div>

      <div className="space-y-3">
        <MetricRow
          label="Throughput"
          value={metrics.throughput.toLocaleString()}
          unit="peptides/s"
          trend="up"
          color="cyan"
        />
        <MetricRow
          label="Latency"
          value={metrics.latency.toString()}
          unit="ms"
          trend="down"
          color="emerald"
        />
        <MetricRow
          label="Queue Size"
          value={metrics.queueSize.toString()}
          unit="tasks"
          trend="stable"
          color="purple"
        />
        <MetricRow
          label="Success Rate"
          value={metrics.successRate.toFixed(1)}
          unit="%"
          trend="up"
          color="cyan"
        />
      </div>
    </div>
  )
}

function MetricRow({
  label,
  value,
  unit,
  trend,
  color,
}: {
  label: string
  value: string
  unit: string
  trend: 'up' | 'down' | 'stable'
  color: string
}) {
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus

  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-white/[0.03] border border-white/5">
      <div>
        <div className="text-xs text-white/50 mb-1">{label}</div>
        <div className="flex items-baseline space-x-2">
          <span className="text-lg font-bold text-white">{value}</span>
          <span className="text-xs text-white/40">{unit}</span>
        </div>
      </div>
      <TrendIcon
        className={`w-4 h-4 ${
          trend === 'up' ? 'text-emerald-400' : trend === 'down' ? 'text-red-400' : 'text-white/30'
        }`}
      />
    </div>
  )
}
