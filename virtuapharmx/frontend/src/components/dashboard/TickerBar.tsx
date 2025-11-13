'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Activity, Cpu, Database, Zap, TrendingUp, Clock } from 'lucide-react'

export default function TickerBar() {
  const [metrics, setMetrics] = useState({
    throughput: 2847,
    latency: 42,
    cpuUsage: 67,
    memoryUsage: 54,
    activeTasks: 12,
    queueDepth: 8,
  })

  const [time, setTime] = useState<string>('')

  useEffect(() => {
    // Update time
    const updateTime = () => {
      const now = new Date()
      setTime(now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }))
    }
    updateTime()
    const timeInterval = setInterval(updateTime, 1000)

    // Update metrics
    const metricsInterval = setInterval(() => {
      setMetrics({
        throughput: 2400 + Math.floor(Math.random() * 800),
        latency: 35 + Math.floor(Math.random() * 25),
        cpuUsage: 60 + Math.floor(Math.random() * 30),
        memoryUsage: 50 + Math.floor(Math.random() * 20),
        activeTasks: 8 + Math.floor(Math.random() * 8),
        queueDepth: Math.floor(Math.random() * 15),
      })
    }, 3000)

    return () => {
      clearInterval(timeInterval)
      clearInterval(metricsInterval)
    }
  }, [])

  return (
    <div className="ticker-bar">
      <div className="h-full px-6 flex items-center justify-between">
        {/* Left: System Status */}
        <div className="flex items-center space-x-8">
          <TickerItem
            icon={<Activity className="w-4 h-4" />}
            label="THROUGHPUT"
            value={`${metrics.throughput.toLocaleString()}/s`}
            color="cyan"
          />
          <TickerItem
            icon={<Zap className="w-4 h-4" />}
            label="LATENCY"
            value={`${metrics.latency}ms`}
            color="purple"
          />
          <TickerItem
            icon={<Cpu className="w-4 h-4" />}
            label="CPU"
            value={`${metrics.cpuUsage}%`}
            color="emerald"
          />
          <TickerItem
            icon={<Database className="w-4 h-4" />}
            label="MEMORY"
            value={`${metrics.memoryUsage}%`}
            color="amber"
          />
        </div>

        {/* Center: Scrolling Messages */}
        <div className="flex-1 mx-8 overflow-hidden relative">
          <ScrollingText />
        </div>

        {/* Right: Status & Time */}
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2">
            <div className="status-online" />
            <span className="text-xs font-tech text-emerald-400">SYSTEMS OPERATIONAL</span>
          </div>

          <div className="flex items-center space-x-2 px-3 py-1 rounded bg-black/50 border border-cyan-500/30">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span className="text-sm font-tech-bold text-cyan-400">{time || '00:00:00'}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function TickerItem({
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
    cyan: 'text-cyan-400',
    purple: 'text-purple-400',
    emerald: 'text-emerald-400',
    amber: 'text-amber-400',
  }

  return (
    <div className="flex items-center space-x-2">
      <div className={`${colorClasses[color as keyof typeof colorClasses]}`}>{icon}</div>
      <div>
        <div className="text-[10px] font-tech text-white/50 uppercase tracking-wider">
          {label}
        </div>
        <div className={`text-sm font-tech-bold ${colorClasses[color as keyof typeof colorClasses]}`}>
          {value}
        </div>
      </div>
    </div>
  )
}

function ScrollingText() {
  const messages = [
    '→ AMODO-EO optimization engine initialized',
    '→ Neural network models loaded successfully',
    '→ ADMET prediction system online',
    '→ Screening pipeline ready for deployment',
    '→ Molecular database synchronized',
    '→ GPU acceleration enabled',
  ]

  return (
    <motion.div
      className="flex space-x-12 whitespace-nowrap"
      animate={{
        x: [0, -2000],
      }}
      transition={{
        x: {
          duration: 40,
          repeat: Infinity,
          ease: 'linear',
        },
      }}
    >
      {[...messages, ...messages].map((msg, i) => (
        <span key={i} className="text-xs font-tech text-white/60">
          {msg}
        </span>
      ))}
    </motion.div>
  )
}
