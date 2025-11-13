'use client'

import DashboardLayout from '@/components/layout/DashboardLayout'
import Link from 'next/link'
import {
  Activity,
  TrendingUp,
  TrendingDown,
  Database,
  AlertCircle,
  FlaskConical,
  Shield,
  Atom,
  Search,
  ArrowRight,
  Clock,
  CheckCircle,
  Play,
  Sparkles,
  Zap,
  Flame,
} from 'lucide-react'

export default function DashboardPage() {
  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome Section with Gradient */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-neon-orange via-neon-purple to-neon-cyan p-12 animate-slide-up">
          <div className="absolute inset-0 bg-black/40" />
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
          
          <div className="relative">
            <div className="flex items-center space-x-3 mb-4">
              <Sparkles className="w-8 h-8 text-yellow-300 animate-pulse" />
              <h1 className="text-5xl font-black text-white">Welcome to VirtuaPharmX</h1>
            </div>
            <p className="text-xl text-white/90 max-w-3xl">
              Computational platform for antimicrobial peptide discovery with ML-driven optimization
            </p>
          </div>
        </div>

        {/* Key Stats with Vibrant Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="animate-slide-up delay-100">
            <VibrantStatCard
              label="Total Campaigns"
              value="24"
              change="+3 this week"
              trend="up"
              icon={<Activity className="w-7 h-7" />}
              gradient="from-neon-cyan to-blue-500"
            />
          </div>
          <div className="animate-slide-up delay-200">
            <VibrantStatCard
              label="Candidates Found"
              value="1,249"
              change="+156 new"
              trend="up"
              icon={<Database className="w-7 h-7" />}
              gradient="from-emerald-500 to-neon-cyan"
            />
          </div>
          <div className="animate-slide-up delay-300">
            <VibrantStatCard
              label="Active Screenings"
              value="3"
              change="2 completing soon"
              trend="neutral"
              icon={<Search className="w-7 h-7" />}
              gradient="from-neon-purple to-pink-500"
            />
          </div>
          <div className="animate-slide-up delay-400">
            <VibrantStatCard
              label="Success Rate"
              value="94.2%"
              change="+2.1% vs last month"
              trend="up"
              icon={<TrendingUp className="w-7 h-7" />}
              gradient="from-neon-orange to-neon-yellow"
            />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="animate-slide-up delay-200">
          <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-vibrant mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <VibrantActionCard
              title="Analyze Sequences"
              description="Run comprehensive physicochemical and activity analysis on peptide sequences"
              icon={<FlaskConical className="w-12 h-12" />}
              href="/sequence-analysis"
              action="Start Analysis"
              gradient="from-neon-cyan to-blue-500"
            />
            <VibrantActionCard
              title="Predict ADMET"
              description="Evaluate pharmacokinetic properties and toxicity profiles with ML models"
              icon={<Shield className="w-12 h-12" />}
              href="/admet-prediction"
              action="Run Prediction"
              gradient="from-emerald-500 to-neon-cyan"
            />
            <VibrantActionCard
              title="Batch Screening"
              description="High-throughput screening of large peptide libraries with filtering"
              icon={<Search className="w-12 h-12" />}
              href="/batch-screening"
              action="Start Screening"
              gradient="from-purple-500/10 to-pink-500/5"
            />
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-slide-up delay-300">
          {/* Recent Campaigns */}
          <div className="card">
            <div className="card-header">
              <div className="flex items-center space-x-3">
                <div className="icon-bg">
                  <Clock className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <h3 className="card-title">Recent Campaigns</h3>
                  <p className="card-description">Your latest screening campaigns</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <CampaignItem
                name="High-Potency AMP Screen"
                status="completed"
                date="2 hours ago"
                candidates={47}
              />
              <CampaignItem
                name="ADMET Optimization Run"
                status="running"
                date="In progress"
                candidates={0}
              />
              <CampaignItem
                name="Multi-Objective Discovery"
                status="completed"
                date="Yesterday"
                candidates={23}
              />
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800/50">
              <Link
                href="/reports"
                className="text-sm text-blue-400 hover:text-blue-300 flex items-center group transition-colors"
              >
                View all campaigns
                <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          {/* System Status */}
          <div className="card">
            <div className="card-header">
              <div className="flex items-center space-x-3">
                <div className="icon-bg-success">
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                </div>
                <div>
                  <h3 className="card-title">System Status</h3>
                  <p className="card-description">Platform health and resources</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <StatusItem
                label="AMODO-EO Engine"
                status="operational"
                details="Ready for optimization"
              />
              <StatusItem
                label="ADMET Predictor"
                status="operational"
                details="All models loaded"
              />
              <StatusItem
                label="Database Connection"
                status="operational"
                details="PostgreSQL connected"
              />
              <StatusItem
                label="Compute Resources"
                status="warning"
                details="GPU utilization at 87%"
              />
            </div>
          </div>
        </div>

        {/* Getting Started */}
        <div className="alert-info animate-slide-up delay-400">
          <div className="flex items-start space-x-3">
            <div className="p-2 rounded-lg bg-blue-500/20">
              <HelpCircle className="w-5 h-5 text-blue-400 flex-shrink-0" />
            </div>
            <div>
              <h4 className="font-semibold text-blue-200 mb-1">New to VirtuaPharmX?</h4>
              <p className="text-sm mb-3 text-blue-200/80 leading-relaxed">
                Start with our comprehensive documentation to learn about the platform&apos;s capabilities,
                workflows, and best practices for antimicrobial peptide discovery.
              </p>
              <Link
                href="/help"
                className="inline-flex items-center text-sm font-medium text-blue-300 hover:text-blue-200 transition-colors group"
              >
                View Documentation
                <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

// ============================================================================
// Enhanced Components
// ============================================================================

function StatCard({
  label,
  value,
  change,
  trend,
  icon,
  color,
}: {
  label: string
  value: string
  change: string
  trend: 'up' | 'down' | 'neutral'
  icon: React.ReactNode
  color: string
}) {
  const colorClasses = {
    blue: 'text-blue-500',
    emerald: 'text-emerald-500',
    purple: 'text-purple-500',
    cyan: 'text-cyan-500',
  }

  return (
    <div className="stat-card group">
      <div className="flex items-center justify-between mb-4">
        <div className="stat-label">{label}</div>
        <div className={`icon-bg ${colorClasses[color as keyof typeof colorClasses]}`}>{icon}</div>
      </div>
      <div className="stat-value animate-count-up">{value}</div>
      <div
        className={`${
          trend === 'up'
            ? 'stat-change-positive'
            : trend === 'down'
            ? 'stat-change-negative'
            : 'stat-change text-slate-500'
        }`}
      >
        {trend === 'up' && <TrendingUp className="w-3 h-3" />}
        {trend === 'down' && <TrendingDown className="w-3 h-3" />}
        <span>{change}</span>
      </div>
    </div>
  )
}

function ActionCard({
  title,
  description,
  icon,
  href,
  action,
  gradient,
}: {
  title: string
  description: string
  icon: React.ReactNode
  href: string
  action: string
  gradient: string
}) {
  return (
    <div className={`action-card group bg-gradient-to-br ${gradient}`}>
      <div className="icon-bg mb-4">{icon}</div>
      <h3 className="text-xl font-semibold text-slate-100 mb-2">{title}</h3>
      <p className="text-sm text-slate-400 mb-6 leading-relaxed">{description}</p>
      <Link href={href} className="btn-primary w-full">
        <Play className="w-4 h-4 mr-2" />
        {action}
        <ArrowRight className="w-4 h-4 ml-auto group-hover:translate-x-1 transition-transform" />
      </Link>
    </div>
  )
}

function CampaignItem({
  name,
  status,
  date,
  candidates,
}: {
  name: string
  status: 'completed' | 'running' | 'failed'
  date: string
  candidates: number
}) {
  const statusConfig = {
    completed: { badge: 'badge-success', text: 'Completed', icon: CheckCircle },
    running: { badge: 'badge-info', text: 'Running', icon: Activity },
    failed: { badge: 'badge-danger', text: 'Failed', icon: AlertCircle },
  }

  const StatusIcon = statusConfig[status].icon

  return (
    <div className="flex items-center justify-between p-4 rounded-xl hover:bg-slate-800/40 transition-all duration-200 border border-transparent hover:border-slate-700/50 group">
      <div className="flex-1">
        <div className="font-medium text-slate-200 mb-1 group-hover:text-slate-100 transition-colors">
          {name}
        </div>
        <div className="text-xs text-slate-500 flex items-center space-x-2">
          <Clock className="w-3 h-3" />
          <span>{date}</span>
        </div>
      </div>
      <div className="flex items-center space-x-3">
        {status === 'completed' && (
          <span className="text-sm text-slate-400 font-medium">
            {candidates} <span className="text-slate-600">candidates</span>
          </span>
        )}
        <span className={`${statusConfig[status].badge} flex items-center space-x-1`}>
          <StatusIcon className="w-3 h-3" />
          <span>{statusConfig[status].text}</span>
        </span>
      </div>
    </div>
  )
}

function StatusItem({
  label,
  status,
  details,
}: {
  label: string
  status: 'operational' | 'warning' | 'error'
  details: string
}) {
  const statusConfig = {
    operational: {
      icon: CheckCircle,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
    },
    warning: {
      icon: AlertCircle,
      color: 'text-amber-500',
      bg: 'bg-amber-500/10',
    },
    error: {
      icon: AlertCircle,
      color: 'text-red-500',
      bg: 'bg-red-500/10',
    },
  }

  const Icon = statusConfig[status].icon

  return (
    <div className="flex items-start space-x-3 p-3 rounded-lg hover:bg-slate-800/30 transition-colors">
      <div className={`p-2 rounded-lg ${statusConfig[status].bg}`}>
        <Icon className={`w-5 h-5 flex-shrink-0 ${statusConfig[status].color}`} />
      </div>
      <div className="flex-1">
        <div className="font-medium text-slate-200 mb-0.5">{label}</div>
        <div className="text-sm text-slate-500">{details}</div>
      </div>
    </div>
  )
}

function HelpCircle({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  )
}

// ============================================================================
// Vibrant Modern Components
// ============================================================================

function VibrantStatCard({
  label,
  value,
  change,
  trend,
  icon,
  gradient,
}: {
  label: string
  value: string
  change: string
  trend: 'up' | 'down' | 'neutral'
  icon: React.ReactNode
  gradient: string
}) {
  return (
    <div className="group relative p-6 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 hover:border-white/30 transition-all duration-500 hover:-translate-y-2 overflow-hidden">
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-10 group-hover:opacity-20 transition-opacity`} />
      
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm font-semibold text-slate-300 uppercase tracking-wider">{label}</div>
          <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient} text-white shadow-glow-sm`}>
            {icon}
          </div>
        </div>
        <div className="text-4xl font-black text-white mb-2 animate-count-up">{value}</div>
        <div className={`text-sm font-medium flex items-center space-x-1 ${
          trend === 'up' ? 'text-emerald-400' : trend === 'down' ? 'text-red-400' : 'text-slate-400'
        }`}>
          {trend === 'up' && <TrendingUp className="w-4 h-4" />}
          {trend === 'down' && <TrendingDown className="w-4 h-4" />}
          <span>{change}</span>
        </div>
      </div>
      
      <div className={`absolute bottom-0 right-0 w-24 h-24 bg-gradient-to-br ${gradient} opacity-10 blur-2xl`} />
    </div>
  )
}

function VibrantActionCard({
  title,
  description,
  icon,
  href,
  action,
  gradient,
}: {
  title: string
  description: string
  icon: React.ReactNode
  href: string
  action: string
  gradient: string
}) {
  return (
    <div className="group relative p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 hover:border-white/30 transition-all duration-500 hover:-translate-y-2 overflow-hidden">
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-5 group-hover:opacity-15 transition-opacity`} />
      
      <div className="relative">
        <div className={`inline-flex p-4 rounded-2xl bg-gradient-to-br ${gradient} text-white mb-6 shadow-glow-sm group-hover:scale-110 transition-transform duration-500`}>
          {icon}
        </div>
        <h3 className="text-2xl font-bold text-white mb-3">{title}</h3>
        <p className="text-slate-300 mb-8 leading-relaxed">{description}</p>
        <Link 
          href={href} 
          className={`group/btn inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-gradient-to-br ${gradient} text-white font-semibold hover:scale-105 transition-all shadow-glow-sm w-full justify-center`}
        >
          <Play className="w-5 h-5" />
          <span>{action}</span>
          <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
        </Link>
      </div>
      
      <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${gradient} opacity-10 blur-3xl animate-float`} />
    </div>
  )
}
