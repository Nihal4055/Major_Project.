'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Home,
  FlaskConical,
  Shield,
  Atom,
  Database,
  Search,
  FileText,
  Settings,
  HelpCircle,
  Bell,
  User,
} from 'lucide-react'

interface DashboardLayoutProps {
  children: React.ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname()

  const navigationItems = [
    {
      section: 'Main',
      items: [
        { name: 'Dashboard', href: '/dashboard', icon: Home, color: 'text-blue-500' },
      ],
    },
    {
      section: 'Analysis Tools',
      items: [
        {
          name: 'Sequence Analysis',
          href: '/sequence-analysis',
          icon: FlaskConical,
          color: 'text-cyan-500',
        },
        {
          name: 'ADMET Prediction',
          href: '/admet-prediction',
          icon: Shield,
          color: 'text-emerald-500',
        },
        {
          name: 'Molecular Visualization',
          href: '/molecular-visualization',
          icon: Atom,
          color: 'text-purple-500',
        },
      ],
    },
    {
      section: 'Operations',
      items: [
        {
          name: 'Dataset Management',
          href: '/dataset-management',
          icon: Database,
          color: 'text-amber-500',
        },
        {
          name: 'Batch Screening',
          href: '/batch-screening',
          icon: Search,
          color: 'text-pink-500',
        },
        {
          name: 'Reports',
          href: '/reports',
          icon: FileText,
          color: 'text-indigo-500',
        },
      ],
    },
    {
      section: 'System',
      items: [
        { name: 'Settings', href: '/settings', icon: Settings, color: 'text-slate-500' },
      ],
    },
  ]

  return (
    <div className="app-layout">
      {/* Enhanced Sidebar */}
      <aside className="w-72 min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 border-r border-white/10 overflow-y-auto scrollbar-hide">
        {/* Logo Section */}
        <div className="h-20 flex items-center px-6 border-b border-white/10 relative">
          <div className="absolute inset-0 bg-gradient-to-r from-neon-orange/5 via-transparent to-neon-cyan/5" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-neon-orange/50 to-transparent" />

          <div className="flex items-center space-x-3 relative z-10">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-neon-orange to-neon-yellow flex items-center justify-center shadow-glow-orange">
              <FlaskConical className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-black text-xl bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">VirtuaPharmX</h1>
              <p className="text-xs text-slate-400 font-medium">Research Platform</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="py-6">
          {navigationItems.map((section) => (
            <div key={section.section} className="mb-8 px-4">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 px-3">{section.section}</div>
              {section.items.map((item) => {
                const isActive = pathname === item.href
                const Icon = item.icon

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center space-x-3 px-4 py-3.5 rounded-xl mb-2 transition-all duration-300 group ${
                      isActive
                        ? 'bg-gradient-to-r from-neon-orange/20 via-neon-yellow/10 to-transparent border border-neon-orange/30 shadow-glow-orange'
                        : 'hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <div
                      className={`p-2 rounded-lg transition-all duration-300 ${
                        isActive
                          ? 'bg-gradient-to-br from-neon-orange to-neon-yellow shadow-glow-orange'
                          : `bg-white/5 ${item.color} group-hover:scale-110`
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${isActive ? 'text-white' : ''}`} />
                    </div>
                    <span className={`flex-1 font-semibold ${isActive ? 'text-white' : 'text-slate-300 group-hover:text-white'}`}>
                      {item.name}
                    </span>
                    {isActive && (
                      <div className="w-2 h-2 rounded-full bg-neon-orange animate-pulse shadow-glow-orange" />
                    )}
                  </Link>
                )
              })}
            </div>
          ))}
        </nav>

        {/* Help Section */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/10 bg-gradient-to-t from-slate-950 via-slate-900/80 to-transparent backdrop-blur-xl">
          <Link
            href="/help"
            className="flex items-center space-x-3 px-4 py-3 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-white/5 transition-all duration-300 border border-transparent hover:border-white/10"
          >
            <div className="p-2 rounded-lg bg-white/5">
              <HelpCircle className="w-5 h-5" />
            </div>
            <span className="font-semibold">Documentation</span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Enhanced Header */}
        <header className="h-20 border-b border-white/10 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 backdrop-blur-xl sticky top-0 z-50">
          <div className="h-full px-8 flex items-center justify-between">
            {/* Left: Page Title */}
            <div>
              <h2 className="text-2xl font-black bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                {getPageTitle(pathname || '/dashboard')}
              </h2>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <button className="relative p-3 text-slate-400 hover:text-white transition-all duration-300 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/10">
                <Bell className="w-6 h-6" />
                <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-neon-orange rounded-full shadow-glow-orange animate-pulse" />
              </button>

              {/* User Profile */}
              <div className="flex items-center space-x-3 pl-4 border-l border-white/10">
                <div className="text-right">
                  <div className="text-sm font-bold text-white">Researcher</div>
                  <div className="text-xs text-slate-400">researcher@lab.edu</div>
                </div>
                <button className="p-3 rounded-xl bg-gradient-to-br from-neon-purple to-neon-cyan hover:scale-110 transition-all duration-300 shadow-glow-purple">
                  <User className="w-6 h-6 text-white" />
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area with Animation */}
        <main className="flex-1 overflow-y-auto p-8 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">{children}</main>
      </div>
    </div>
  )
}

function getPageTitle(pathname: string): string {
  const titles: Record<string, string> = {
    '/dashboard': 'Dashboard',
    '/sequence-analysis': 'Sequence Analysis',
    '/admet-prediction': 'ADMET Prediction',
    '/molecular-visualization': 'Molecular Visualization',
    '/dataset-management': 'Dataset Management',
    '/batch-screening': 'Batch Screening',
    '/reports': 'Reports',
    '/settings': 'Settings',
  }

  return titles[pathname] || 'VirtuaPharmX'
}
