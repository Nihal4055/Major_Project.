'use client'

import { useState, useEffect, useRef } from 'react'
import { Search, Play, Settings, FileText, Zap, X } from 'lucide-react'

interface CommandPaletteProps {
  isOpen: boolean
  onClose: () => void
  onCommandExecute: (command: string) => void
}

interface Command {
  id: string
  label: string
  description: string
  icon: React.ReactNode
  shortcut?: string
  category: string
}

const COMMANDS: Command[] = [
  {
    id: 'start-screening',
    label: 'Start Screening Campaign',
    description: 'Launch new high-throughput screening',
    icon: <Play className="w-4 h-4" />,
    shortcut: '⌘S',
    category: 'Actions',
  },
  {
    id: 'start-optimization',
    label: 'Start Optimization',
    description: 'Run AMODO-EO multi-objective optimization',
    icon: <Zap className="w-4 h-4" />,
    shortcut: '⌘O',
    category: 'Actions',
  },
  {
    id: 'view-campaigns',
    label: 'View Campaigns',
    description: 'List all screening campaigns',
    icon: <FileText className="w-4 h-4" />,
    category: 'Navigation',
  },
  {
    id: 'settings',
    label: 'Settings',
    description: 'Configure system parameters',
    icon: <Settings className="w-4 h-4" />,
    category: 'System',
  },
  {
    id: 'export-results',
    label: 'Export Results',
    description: 'Download screening results',
    icon: <FileText className="w-4 h-4" />,
    category: 'Actions',
  },
]

export default function CommandPalette({
  isOpen,
  onClose,
  onCommandExecute,
}: CommandPaletteProps) {
  const [search, setSearch] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const filteredCommands = COMMANDS.filter(
    (cmd) =>
      cmd.label.toLowerCase().includes(search.toLowerCase()) ||
      cmd.description.toLowerCase().includes(search.toLowerCase())
  )

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  useEffect(() => {
    setSelectedIndex(0)
  }, [search])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setSelectedIndex((prev) =>
          prev < filteredCommands.length - 1 ? prev + 1 : prev
        )
        break
      case 'ArrowUp':
        e.preventDefault()
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : 0))
        break
      case 'Enter':
        e.preventDefault()
        if (filteredCommands[selectedIndex]) {
          onCommandExecute(filteredCommands[selectedIndex].id)
        }
        break
      case 'Escape':
        e.preventDefault()
        onClose()
        break
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh] bg-black/50 backdrop-blur-sm">
      {/* Modal */}
      <div className="cyber-modal w-full max-w-2xl mx-4 overflow-hidden">
        {/* Search Input */}
        <div className="relative border-b border-cyber-cyan/30">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-cyber-cyan" />
          <input
            ref={inputRef}
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a command or search..."
            className="w-full pl-12 pr-12 py-4 bg-transparent text-text-primary placeholder-text-muted font-mono text-sm focus:outline-none"
          />
          <button
            onClick={onClose}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Commands List */}
        <div className="max-h-96 overflow-y-auto">
          {filteredCommands.length === 0 ? (
            <div className="p-8 text-center text-text-muted font-mono text-sm">
              No commands found
            </div>
          ) : (
            <div className="py-2">
              {Object.entries(groupByCategory(filteredCommands)).map(
                ([category, commands]) => (
                  <div key={category}>
                    {/* Category Header */}
                    <div className="px-4 py-2 text-xs font-mono text-text-secondary uppercase tracking-wider">
                      {category}
                    </div>

                    {/* Commands */}
                    {commands.map((cmd, idx) => {
                      const globalIndex = filteredCommands.indexOf(cmd)
                      const isSelected = globalIndex === selectedIndex

                      return (
                        <button
                          key={cmd.id}
                          onClick={() => onCommandExecute(cmd.id)}
                          className={`w-full px-4 py-3 flex items-center space-x-3 transition-colors ${
                            isSelected
                              ? 'bg-cyber-cyan/10 border-l-2 border-cyber-cyan'
                              : 'hover:bg-dark-panel/50'
                          }`}
                        >
                          {/* Icon */}
                          <div
                            className={`${
                              isSelected ? 'text-cyber-cyan' : 'text-text-secondary'
                            }`}
                          >
                            {cmd.icon}
                          </div>

                          {/* Text */}
                          <div className="flex-1 text-left">
                            <div
                              className={`font-mono text-sm ${
                                isSelected ? 'text-text-primary' : 'text-text-primary'
                              }`}
                            >
                              {cmd.label}
                            </div>
                            <div className="font-mono text-xs text-text-muted">
                              {cmd.description}
                            </div>
                          </div>

                          {/* Shortcut */}
                          {cmd.shortcut && (
                            <div className="text-xs font-mono text-text-muted px-2 py-1 rounded bg-dark-panel border border-dark-border">
                              {cmd.shortcut}
                            </div>
                          )}
                        </button>
                      )
                    })}
                  </div>
                )
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-cyber-cyan/30 flex items-center justify-between">
          <div className="flex items-center space-x-4 text-xs font-mono text-text-muted">
            <span className="flex items-center space-x-1">
              <kbd className="px-1.5 py-0.5 rounded bg-dark-panel border border-dark-border">
                ↑↓
              </kbd>
              <span>Navigate</span>
            </span>
            <span className="flex items-center space-x-1">
              <kbd className="px-1.5 py-0.5 rounded bg-dark-panel border border-dark-border">
                ↵
              </kbd>
              <span>Select</span>
            </span>
            <span className="flex items-center space-x-1">
              <kbd className="px-1.5 py-0.5 rounded bg-dark-panel border border-dark-border">
                ESC
              </kbd>
              <span>Close</span>
            </span>
          </div>

          <div className="text-xs font-mono text-text-muted">
            {filteredCommands.length} commands
          </div>
        </div>
      </div>
    </div>
  )
}

function groupByCategory(commands: Command[]): Record<string, Command[]> {
  return commands.reduce((acc, cmd) => {
    if (!acc[cmd.category]) {
      acc[cmd.category] = []
    }
    acc[cmd.category].push(cmd)
    return acc
  }, {} as Record<string, Command[]>)
}
