'use client'

import { motion } from 'framer-motion'

export default function SimulationPanel({ sequence }: { sequence: string | null }) {
  return (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-900/50 to-slate-950/80">
      <div className="text-center space-y-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 mx-auto rounded-full border-4 border-cyan-500/30 border-t-cyan-500"
        />
        <div>
          <h3 className="text-white/90 font-medium">Molecular Dynamics Simulation</h3>
          <p className="text-white/50 text-sm mt-2">
            {sequence ? `Simulating ${sequence.slice(0, 15)}...` : 'Select a sequence to simulate'}
          </p>
        </div>
      </div>
    </div>
  )
}
