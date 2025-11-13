'use client'

import DashboardLayout from '@/components/layout/DashboardLayout'
import MolecularViewer from '@/components/visualizations/MolecularViewer'
import { Info, Download, RotateCcw } from 'lucide-react'

export default function MolecularVisualizationPage() {
  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="page-title">Molecular Visualization</h1>
            <p className="page-subtitle">
              3D structure visualization and analysis
            </p>
          </div>
          <a href="/help/visualization" className="btn-ghost btn-sm">
            <Info className="w-4 h-4 mr-2" />
            Documentation
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* 3D Viewer */}
          <div className="lg:col-span-3">
            <div className="card h-[600px] relative">
              <div className="absolute top-4 left-4 z-10 flex items-center space-x-2">
                <button className="btn-secondary btn-sm">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset View
                </button>
                <button className="btn-secondary btn-sm">
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </button>
              </div>
              <MolecularViewer sequence="KWKLKLKKFIKKAFKAVKILKL" />
            </div>
          </div>

          {/* Controls */}
          <div className="space-y-6">
            <div className="card-compact">
              <h3 className="font-semibold text-slate-200 mb-3">Sequence</h3>
              <input
                type="text"
                defaultValue="KWKLKLKKFIKKAFKAVKILKL"
                className="input font-mono text-xs"
              />
            </div>

            <div className="card-compact">
              <h3 className="font-semibold text-slate-200 mb-3">Display Options</h3>
              <div className="space-y-2 text-sm">
                <label className="flex items-center space-x-2">
                  <input type="checkbox" defaultChecked />
                  <span>Show Grid</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" defaultChecked />
                  <span>Show Bonds</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" />
                  <span>Show Labels</span>
                </label>
              </div>
            </div>

            <div className="card-compact">
              <h3 className="font-semibold text-slate-200 mb-3">Properties</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Length:</span>
                  <span className="text-slate-100">22 aa</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">MW:</span>
                  <span className="text-slate-100">2.4 kDa</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Charge:</span>
                  <span className="text-slate-100">+8</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
