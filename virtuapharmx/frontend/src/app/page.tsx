'use client'

import Link from 'next/link'
import { useState } from 'react'
import {
  FlaskConical,
  Sparkles,
  Shield,
  Zap,
  Database,
  TrendingUp,
  ArrowRight,
  Activity,
  Atom,
  Search,
  FileText,
  CheckCircle,
  Flame,
  ChevronRight,
} from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-black/40 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="relative p-2.5 rounded-xl bg-gradient-orange shadow-glow-orange transition-all duration-300 group-hover:scale-110">
              <FlaskConical className="w-6 h-6 text-white" />
              <div className="absolute inset-0 rounded-xl bg-gradient-orange opacity-50 blur-lg animate-pulse" />
            </div>
            <span className="text-2xl font-bold text-white">
              Virtua<span className="text-transparent bg-clip-text bg-gradient-orange">PharmX</span>
            </span>
          </Link>

          {/* Nav Items */}
          <div className="flex items-center space-x-2">
            <Link 
              href="/" 
              className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all"
            >
              Home
            </Link>
            <Link 
              href="/dashboard" 
              className="px-5 py-2.5 rounded-lg text-sm font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition-all"
            >
              Dashboard
            </Link>
            <Link 
              href="/batch-screening" 
              className="px-5 py-2.5 rounded-lg text-sm font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition-all"
            >
              Screening
            </Link>
            <Link 
              href="/reports" 
              className="px-5 py-2.5 rounded-lg text-sm font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition-all"
            >
              Results
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-32">
        {/* Animated Gradient Background */}
        <div className="absolute inset-0 bg-gradient-mesh opacity-40" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-neon-orange/30 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-neon-cyan/30 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-neon-purple/20 rounded-full blur-3xl animate-pulse" />

        <div className="relative max-w-6xl mx-auto px-6 text-center">
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 px-6 py-3 rounded-full bg-gradient-orange text-white text-sm font-bold mb-10 shadow-glow-orange animate-bounce-slow">
            <Flame className="w-5 h-5 animate-pulse" />
            <span>Next-Generation Drug Discovery</span>
          </div>

          {/* Main Heading */}
          <h1 className="text-7xl md:text-8xl font-black mb-8 leading-tight">
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-white via-neon-yellow to-white animate-gradient-shift bg-200">
              Style your own
            </span>
            <span className="block mt-2 text-transparent bg-clip-text bg-gradient-vibrant animate-gradient-shift bg-200">
              VirtuaPharmX
            </span>
          </h1>

          <p className="text-2xl md:text-3xl text-slate-200 mb-6 font-bold">
            End-to-End Computational Drug Discovery Platform
          </p>
          <p className="text-xl md:text-2xl text-slate-300 mb-16">
            for Antimicrobial Peptide Design
          </p>

          <p className="text-lg text-slate-300 mb-16 max-w-3xl mx-auto leading-relaxed">
            Combining machine learning, multi-objective optimization, and ADMET filtering to
            accelerate the discovery of novel antimicrobial peptides with unprecedented speed and accuracy.
          </p>

          {/* CTA Buttons */}
          <div className="flex items-center justify-center space-x-6">
            <Link
              href="/dashboard"
              className="group relative px-10 py-5 rounded-2xl bg-gradient-orange text-white font-bold text-lg hover:scale-105 transition-all shadow-glow-orange overflow-hidden"
            >
              <span className="relative z-10 flex items-center space-x-2">
                <span>Get Started</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-neon-yellow to-neon-orange opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
            <Link
              href="/batch-screening"
              className="group px-10 py-5 rounded-2xl border-3 border-white/30 text-white font-bold text-lg hover:bg-white/10 hover:border-white/50 transition-all backdrop-blur-sm flex items-center space-x-2"
            >
              <span>Start Screening</span>
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Floating Elements */}
          <div className="absolute top-20 left-10 w-20 h-20 bg-gradient-cyan rounded-2xl rotate-12 opacity-20 animate-float blur-sm" />
          <div className="absolute bottom-20 right-10 w-32 h-32 bg-gradient-purple rounded-full opacity-20 animate-float blur-sm" style={{ animationDelay: '0.5s' }} />
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="py-32 relative">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-5xl font-black text-white mb-6">
              <span className="text-transparent bg-clip-text bg-gradient-vibrant">Core Capabilities</span>
            </h2>
            <p className="text-xl text-slate-300 max-w-2xl mx-auto">
              Powerful AI-driven tools for every stage of antimicrobial peptide discovery
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <CapabilityCard
              icon={<Zap className="w-10 h-10" />}
              title="AMODO-EO Optimization"
              description="Multi-objective evolutionary algorithm with automated objective discovery for optimal peptide design"
              gradient="from-neon-cyan to-blue-500"
            />
            <CapabilityCard
              icon={<Shield className="w-10 h-10" />}
              title="ADMET Prediction"
              description="Ensemble ML models predict pharmacokinetics and toxicity with uncertainty quantification"
              gradient="from-emerald-500 to-neon-cyan"
            />
            <CapabilityCard
              icon={<Search className="w-10 h-10" />}
              title="High-Throughput Screening"
              description="Screen 1,000+ peptides per hour with integrated scoring and filtering pipeline"
              gradient="from-neon-purple to-pink-500"
            />
            <CapabilityCard
              icon={<Atom className="w-10 h-10" />}
              title="3D Visualization"
              description="Interactive molecular structure viewer with real-time rendering and analysis"
              gradient="from-blue-500 to-neon-purple"
            />
            <CapabilityCard
              icon={<Database className="w-10 h-10" />}
              title="Dataset Management"
              description="Curated databases including APD3, CAMP, DRAMP with custom dataset support"
              gradient="from-neon-orange to-neon-yellow"
            />
            <CapabilityCard
              icon={<FileText className="w-10 h-10" />}
              title="Advanced Reporting"
              description="Comprehensive analytics with exportable reports and visualizations"
              gradient="from-indigo-500 to-neon-purple"
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-32 relative bg-gradient-to-br from-slate-900 via-purple-900/50 to-slate-900">
        <div className="absolute inset-0 bg-gradient-mesh opacity-20" />
        <div className="relative max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-5xl font-black mb-8 text-transparent bg-clip-text bg-gradient-to-r from-white to-neon-cyan">
                Powered by Advanced AI
              </h2>
              <p className="text-xl text-slate-300 mb-10 leading-relaxed">
                VirtuaPharmX combines cutting-edge algorithms with domain expertise to deliver
                accurate predictions and optimal designs with unmatched precision.
              </p>

              <div className="space-y-5">
                <FeatureItem
                  icon={<CheckCircle className="w-6 h-6 text-emerald-400" />}
                  text="Ensemble models with uncertainty quantification"
                />
                <FeatureItem
                  icon={<CheckCircle className="w-6 h-6 text-emerald-400" />}
                  text="Automated objective discovery (AMODO-EO)"
                />
                <FeatureItem
                  icon={<CheckCircle className="w-6 h-6 text-emerald-400" />}
                  text="Real-time Pareto optimization"
                />
                <FeatureItem
                  icon={<CheckCircle className="w-6 h-6 text-emerald-400" />}
                  text="Reproducible workflows with full provenance"
                />
              </div>
            </div>

            <div className="relative">
              <div className="relative aspect-square rounded-3xl bg-gradient-to-br from-neon-orange/10 to-neon-purple/10 border border-white/20 backdrop-blur-xl p-12 flex items-center justify-center overflow-hidden group hover:scale-105 transition-transform duration-500">
                <div className="absolute inset-0 bg-gradient-vibrant opacity-20 animate-gradient-shift bg-200" />
                <div className="relative text-center">
                  <Activity className="w-32 h-32 text-neon-cyan mx-auto mb-6 animate-pulse" />
                  <p className="text-lg text-white font-semibold">Interactive Molecular Visualization</p>
                </div>
                <div className="absolute top-4 right-4 w-24 h-24 bg-neon-orange/20 rounded-full blur-2xl animate-float" />
                <div className="absolute bottom-4 left-4 w-32 h-32 bg-neon-purple/20 rounded-full blur-2xl animate-float" style={{ animationDelay: '1s' }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-neon-orange via-neon-purple to-neon-cyan animate-gradient-shift bg-200" />
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative max-w-4xl mx-auto px-6 text-center text-white">
          <h2 className="text-6xl font-black mb-8">Ready to Accelerate Your Research?</h2>
          <p className="text-2xl text-white/90 mb-12 font-medium">
            Join researchers using VirtuaPharmX to discover novel antimicrobial peptides
          </p>
          <Link
            href="/dashboard"
            className="group inline-flex items-center px-12 py-6 rounded-2xl bg-white text-slate-900 font-bold text-lg hover:scale-110 transition-all shadow-glow-orange"
          >
            Launch Platform
            <ArrowRight className="w-6 h-6 ml-3 group-hover:translate-x-2 transition-transform" />
          </Link>
        </div>
        
        {/* Floating Elements */}
        <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl animate-float" />
        <div className="absolute bottom-10 right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl animate-float" style={{ animationDelay: '1.5s' }} />
      </section>

      {/* Footer */}
      <footer className="bg-black/90 text-slate-400 py-16 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center space-x-3 mb-6">
            <div className="p-2 rounded-lg bg-gradient-orange">
              <FlaskConical className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">
              Virtua<span className="text-transparent bg-clip-text bg-gradient-orange">PharmX</span>
            </span>
          </div>
          <p className="text-sm text-slate-500">
            © 2025 VirtuaPharmX. Built for scientific discovery and innovation.
          </p>
        </div>
      </footer>
    </div>
  )
}

// Components
function CapabilityCard({
  icon,
  title,
  description,
  gradient,
}: {
  icon: React.ReactNode
  title: string
  description: string
  gradient: string
}) {
  return (
    <div className="group relative p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 hover:border-white/30 hover:shadow-glow transition-all duration-500 hover:-translate-y-3 overflow-hidden">
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-20 transition-opacity duration-500`} />
      
      {/* Animated Corner Accent */}
      <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${gradient} opacity-20 blur-2xl group-hover:opacity-40 transition-opacity`} />

      <div className={`relative inline-flex p-4 rounded-2xl bg-gradient-to-br ${gradient} text-white mb-6 shadow-glow-sm`}>
        {icon}
      </div>

      <h3 className="relative text-2xl font-bold text-white mb-4">{title}</h3>
      <p className="relative text-slate-300 leading-relaxed text-lg">{description}</p>
      
      {/* Hover Indicator */}
      <div className={`absolute bottom-4 right-4 w-2 h-2 rounded-full bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-100 transition-opacity`} />
    </div>
  )
}

function FeatureItem({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center space-x-4 p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all">
      {icon}
      <span className="text-slate-100 text-lg font-medium">{text}</span>
    </div>
  )
}
