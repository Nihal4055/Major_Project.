'use client'

import { useEffect, useState } from 'react'

export default function ActivityHeatmap() {
  return (
    <div className="w-full h-full flex items-center justify-center p-8">
      <div className="w-full max-w-2xl space-y-6">
        <div className="text-center">
          <h3 className="text-white/90 font-semibold mb-2">Activity Heatmap</h3>
          <p className="text-white/50 text-sm">Antimicrobial activity across peptide space</p>
        </div>

        <div className="grid grid-cols-12 gap-1">
          {Array.from({ length: 144 }, (_, i) => {
            const value = Math.random()
            const intensity = value > 0.7 ? 3 : value > 0.4 ? 2 : value > 0.2 ? 1 : 0
            const colors = [
              'bg-slate-800',
              'bg-cyan-900/50',
              'bg-cyan-600/70',
              'bg-cyan-400',
            ]

            return (
              <div
                key={i}
                className={`aspect-square rounded ${colors[intensity]} hover:scale-110 transition-transform cursor-pointer`}
                title={`Activity: ${(value * 100).toFixed(0)}%`}
              />
            )
          })}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs text-white/40">Low Activity</span>
          <div className="flex items-center space-x-1">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`w-6 h-6 rounded ${
                  ['bg-slate-800', 'bg-cyan-900/50', 'bg-cyan-600/70', 'bg-cyan-400'][i]
                }`}
              />
            ))}
          </div>
          <span className="text-xs text-white/40">High Activity</span>
        </div>
      </div>
    </div>
  )
}
