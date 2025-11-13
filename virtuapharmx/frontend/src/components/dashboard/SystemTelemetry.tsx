'use client'

import { useState, useEffect } from 'react'
import { Cpu, Zap, Database, Clock } from 'lucide-react'

export default function SystemTelemetry() {
  const [metrics, setMetrics] = useState({
    screeningRate: 0,
    queueSize: 0,
    latency: 0,
    memoryUsage: 0,
  })

  useEffect(() => {
    // Simulate real-time metrics updates
    const interval = setInterval(() => {
      setMetrics({
        screeningRate: 2400 + Math.floor(Math.random() * 600),
        queueSize: Math.floor(Math.random() * 50),
        latency: 45 + Math.floor(Math.random() * 30),
        memoryUsage: 60 + Math.floor(Math.random() * 20),
      })
    }, 2000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="px-6 py-3">
      <div className="grid grid-cols-5 gap-6">
        {/* Screening Rate */}
        <MetricCard
          icon={<Zap className="w-4 h-4" />}
          label="Screening Rate"
          value={`${metrics.screeningRate.toLocaleString()}`}
          unit="peptides/sec"
          color="text-cyber-cyan"
          trend="up"
        />

        {/* Queue Size */}
        <MetricCard
          icon={<Database className="w-4 h-4" />}
          label="Queue"
          value={metrics.queueSize.toString()}
          unit="tasks pending"
          color="text-cyber-purple"
          trend="stable"
        />

        {/* Latency */}
        <MetricCard
          icon={<Clock className="w-4 h-4" />}
          label="Latency"
          value={`${metrics.latency}`}
          unit="ms avg"
          color="text-cyber-green"
          trend="down"
        />

        {/* Memory Usage */}
        <MetricCard
          icon={<Cpu className="w-4 h-4" />}
          label="Memory"
          value={`${metrics.memoryUsage}%`}
          unit="usage"
          color="text-yellow-400"
          trend="stable"
        />

        {/* Active Models */}
        <MetricCard
          icon={<Activity className="w-4 h-4" />}
          label="Models"
          value="8"
          unit="inference ready"
          color="text-cyber-cyan"
          trend="stable"
        />
      </div>
    </div>
  )
}

interface MetricCardProps {
  icon: React.ReactNode
  label: string
  value: string
  unit: string
  color: string
  trend: 'up' | 'down' | 'stable'
}

function MetricCard({ icon, label, value, unit, color, trend }: MetricCardProps) {
  const getTrendIndicator = () => {
    switch (trend) {
      case 'up':
        return (
          <div className="text-cyber-green text-xs">
            ↑
          </div>
        )
      case 'down':
        return (
          <div className="text-cyber-purple text-xs">
            ↓
          </div>
        )
      default:
        return (
          <div className="text-text-muted text-xs">
            →
          </div>
        )
    }
  }

  return (
    <div className="flex items-center space-x-3">
      {/* Icon */}
      <div className={`${color}`}>
        {icon}
      </div>

      {/* Metrics */}
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline space-x-1">
          <span className={`text-lg font-mono font-bold ${color}`}>
            {value}
          </span>
          {getTrendIndicator()}
        </div>
        <div className="text-xs font-mono text-text-secondary truncate">
          {label} · {unit}
        </div>
      </div>
    </div>
  )
}

// Dummy Activity import (would use lucide-react in real app)
function Activity({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M13 10V3L4 14h7v7l9-11h-7z"
      />
    </svg>
  )
}
