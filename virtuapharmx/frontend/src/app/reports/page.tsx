'use client'

import DashboardLayout from '@/components/layout/DashboardLayout'
import { FileText, Download, Eye, Info, TrendingUp } from 'lucide-react'

export default function ReportsPage() {
  const reports = [
    {
      name: 'High-Potency AMP Screen',
      type: 'Screening',
      date: '2024-01-22',
      candidates: 47,
      status: 'completed',
    },
    {
      name: 'ADMET Optimization Results',
      type: 'Optimization',
      date: '2024-01-21',
      candidates: 23,
      status: 'completed',
    },
    {
      name: 'Multi-Objective Discovery',
      type: 'Optimization',
      date: '2024-01-20',
      candidates: 31,
      status: 'completed',
    },
    {
      name: 'Weekly Screening Summary',
      type: 'Summary',
      date: '2024-01-19',
      candidates: 156,
      status: 'completed',
    },
  ]

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header with Gradient */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-pink-500/20 via-neon-purple/20 to-indigo-500/20 p-8 border border-white/10 backdrop-blur-xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-pink-400/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-neon-purple/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
          
          <div className="relative flex items-start justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-4 rounded-2xl bg-gradient-purple shadow-glow-purple">
                <TrendingUp className="w-10 h-10 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-purple mb-2">
                  Reports
                </h1>
                <p className="text-lg text-slate-300">
                  View and export campaign results and analytics
                </p>
              </div>
            </div>
            <a href="/help/reports" className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold transition-all flex items-center space-x-2">
              <Info className="w-5 h-5" />
              <span>Documentation</span>
            </a>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-4">
          <select className="px-5 py-3.5 rounded-xl bg-white/5 border border-white/10 focus:border-neon-purple focus:ring-2 focus:ring-neon-purple/50 text-white transition-all cursor-pointer w-56">
            <option className="bg-slate-900">All Types</option>
            <option className="bg-slate-900">Screening</option>
            <option className="bg-slate-900">Optimization</option>
            <option className="bg-slate-900">Summary</option>
          </select>

          <select className="px-5 py-3.5 rounded-xl bg-white/5 border border-white/10 focus:border-neon-purple focus:ring-2 focus:ring-neon-purple/50 text-white transition-all cursor-pointer w-56">
            <option className="bg-slate-900">Last 30 Days</option>
            <option className="bg-slate-900">Last 7 Days</option>
            <option className="bg-slate-900">Last 3 Months</option>
            <option className="bg-slate-900">All Time</option>
          </select>

          <div className="flex-1" />

          <button className="px-6 py-3.5 rounded-xl bg-gradient-purple text-white font-bold hover:scale-105 transition-all shadow-glow-purple flex items-center space-x-2">
            <Download className="w-5 h-5" />
            <span>Export All</span>
          </button>
        </div>

        {/* Reports Table */}
        <div className="relative p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 overflow-hidden">
          <div className="absolute top-0 left-0 w-64 h-64 bg-gradient-purple/5 rounded-full blur-3xl animate-float" />
          
          <div className="relative overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full">
              <thead>
                <tr className="bg-white/5 border-b border-white/10">
                  <th className="px-6 py-5 text-left text-sm font-bold text-slate-300 uppercase tracking-wider">Report Name</th>
                  <th className="px-6 py-5 text-left text-sm font-bold text-slate-300 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-5 text-left text-sm font-bold text-slate-300 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-5 text-left text-sm font-bold text-slate-300 uppercase tracking-wider">Candidates</th>
                  <th className="px-6 py-5 text-left text-sm font-bold text-slate-300 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-5 text-left text-sm font-bold text-slate-300 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report, i) => (
                  <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="px-6 py-5">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 rounded-xl bg-gradient-purple shadow-glow-sm">
                          <FileText className="w-5 h-5 text-white" />
                        </div>
                        <span className="font-semibold text-white text-lg">{report.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="px-4 py-2 rounded-lg bg-gradient-to-br from-indigo-500/20 to-purple-500/20 text-indigo-300 border border-indigo-500/30 font-semibold text-sm">
                        {report.type}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-slate-400 font-medium">{report.date}</td>
                    <td className="px-6 py-5">
                      <span className="text-white font-bold text-lg">{report.candidates}</span>
                    </td>
                    <td className="px-6 py-5">
                      <span className="px-4 py-2 rounded-lg bg-gradient-to-br from-emerald-500/20 to-green-500/20 text-emerald-300 border border-emerald-500/30 font-semibold text-sm">
                        Completed
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center space-x-2">
                        <button className="px-4 py-2 rounded-lg bg-white/10 hover:bg-gradient-cyan border border-white/10 hover:border-neon-cyan text-slate-300 hover:text-white font-semibold transition-all flex items-center space-x-1 group">
                          <Eye className="w-4 h-4 group-hover:scale-110 transition-transform" />
                          <span>View</span>
                        </button>
                        <button className="p-2.5 rounded-lg bg-white/10 hover:bg-gradient-orange border border-white/10 hover:border-neon-orange text-slate-300 hover:text-white transition-all group">
                          <Download className="w-5 h-5 group-hover:scale-110 transition-transform" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
