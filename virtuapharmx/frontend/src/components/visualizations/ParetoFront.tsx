'use client'

import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'

// Dynamically import Plotly to avoid SSR issues
const Plot = dynamic(() => import('react-plotly.js'), { ssr: false })

interface ParetoFrontProps {
  onCandidateSelect: (sequence: string) => void
}

export default function ParetoFront({ onCandidateSelect }: ParetoFrontProps) {
  const [data, setData] = useState<any[]>([])

  useEffect(() => {
    // Generate mock Pareto front data
    const mockData = generateMockParetoData(50)
    setData(mockData)
  }, [])

  const plotData = [
    {
      x: data.map((d) => d.activity),
      y: data.map((d) => d.selectivity),
      mode: 'markers',
      type: 'scatter',
      marker: {
        size: 12,
        color: data.map((d) => d.score),
        colorscale: [
          [0, '#B400FF'],
          [0.5, '#00D9FF'],
          [1, '#39FF14'],
        ],
        showscale: true,
        colorbar: {
          title: 'Score',
          titlefont: { family: 'monospace', color: '#A8E6FF' },
          tickfont: { family: 'monospace', color: '#A8E6FF' },
          bgcolor: 'rgba(10, 14, 39, 0.8)',
          bordercolor: '#00D9FF',
          borderwidth: 1,
        },
        line: {
          color: '#00D9FF',
          width: 1,
        },
      },
      text: data.map((d) => d.sequence),
      hovertemplate:
        '<b>%{text}</b><br>' +
        'Activity: %{x:.3f}<br>' +
        'Selectivity: %{y:.3f}<br>' +
        '<extra></extra>',
    },
    // Pareto front boundary line
    {
      x: data
        .sort((a, b) => a.activity - b.activity)
        .map((d) => d.activity),
      y: data
        .sort((a, b) => a.activity - b.activity)
        .map((d) => d.selectivity),
      mode: 'lines',
      type: 'scatter',
      line: {
        color: '#00D9FF',
        width: 2,
        dash: 'dot',
      },
      hoverinfo: 'skip',
    },
  ]

  const layout = {
    autosize: true,
    paper_bgcolor: 'rgba(0,0,0,0)',
    plot_bgcolor: 'rgba(10, 14, 39, 0.5)',
    font: {
      family: 'monospace',
      color: '#A8E6FF',
    },
    xaxis: {
      title: 'ANTIMICROBIAL ACTIVITY',
      titlefont: { color: '#00D9FF' },
      gridcolor: '#1E2654',
      zerolinecolor: '#1E2654',
    },
    yaxis: {
      title: 'MEMBRANE SELECTIVITY',
      titlefont: { color: '#00D9FF' },
      gridcolor: '#1E2654',
      zerolinecolor: '#1E2654',
    },
    hovermode: 'closest',
    margin: { l: 60, r: 20, t: 20, b: 60 },
  }

  const config = {
    responsive: true,
    displayModeBar: false,
  }

  return (
    <div className="w-full h-full">
      <Plot
        data={plotData}
        layout={layout}
        config={config}
        style={{ width: '100%', height: '100%' }}
        onClick={(event: any) => {
          if (event.points && event.points[0]) {
            const sequence = event.points[0].text
            onCandidateSelect(sequence)
          }
        }}
      />
    </div>
  )
}

// Generate mock Pareto front data
function generateMockParetoData(count: number) {
  const sequences = [
    'KWKLKLKKFIKKAFKAVKILKL',
    'GIGKFLHSAKKFGKAFVGEIMNS',
    'KLAKLAKKLAKLAK',
    'FALALALALALA',
    'RRWWRFKKLLRR',
    'GLFDIVKKVVGALGSL',
  ]

  return Array.from({ length: count }, (_, i) => {
    const activity = 0.3 + Math.random() * 0.7
    const selectivity = 0.3 + Math.random() * 0.7
    const score = (activity + selectivity) / 2

    return {
      sequence: sequences[i % sequences.length],
      activity,
      selectivity,
      score,
    }
  })
}
