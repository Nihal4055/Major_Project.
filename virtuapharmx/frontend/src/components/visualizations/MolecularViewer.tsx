'use client'

import { useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, Environment } from '@react-three/drei'
import * as THREE from 'three'

interface MolecularViewerProps {
  sequence: string
}

export default function MolecularViewer({ sequence }: MolecularViewerProps) {
  return (
    <div className="w-full h-full relative">
      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 0, 30]} />
        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          rotateSpeed={0.5}
          zoomSpeed={0.5}
        />

        {/* Lighting */}
        <ambientLight intensity={0.3} />
        <pointLight position={[10, 10, 10]} intensity={0.8} color="#00D9FF" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#B400FF" />
        <pointLight position={[0, 10, -10]} intensity={0.3} color="#39FF14" />

        {/* Peptide Structure */}
        <PeptideStructure sequence={sequence} />

        {/* Grid Floor */}
        <GridFloor />

        {/* Environment */}
        <Environment preset="night" />

        {/* Ambient particles */}
        <FloatingParticles />
      </Canvas>

      {/* Overlay Controls */}
      <div className="absolute bottom-4 right-4 space-y-2">
        <button className="p-2 rounded-md bg-dark-panel/80 border border-cyber-cyan/30 text-cyber-cyan text-xs font-mono hover:bg-cyber-cyan/10 transition-colors backdrop-blur-sm">
          Reset View
        </button>
        <button className="p-2 rounded-md bg-dark-panel/80 border border-cyber-cyan/30 text-cyber-cyan text-xs font-mono hover:bg-cyber-cyan/10 transition-colors backdrop-blur-sm">
          Toggle Grid
        </button>
      </div>
    </div>
  )
}

// Peptide Structure Component
function PeptideStructure({ sequence }: { sequence: string }) {
  const groupRef = useRef<THREE.Group>(null)

  // Simplified peptide backbone representation
  // In production, you'd use actual protein structure data or AlphaFold predictions
  const positions = sequence.split('').map((_, i) => {
    const angle = (i / sequence.length) * Math.PI * 2
    const radius = 5
    const height = (i / sequence.length) * 10 - 5
    return new THREE.Vector3(
      Math.cos(angle) * radius,
      height,
      Math.sin(angle) * radius
    )
  })

  // Rotate the structure
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.2
    }
  })

  // Color mapping for amino acids
  const getAAColor = (aa: string): string => {
    // Hydrophobic: orange/red
    if ('AVILMFYW'.includes(aa)) return '#FF6B6B'
    // Positive: blue
    if ('KRH'.includes(aa)) return '#00D9FF'
    // Negative: purple
    if ('DE'.includes(aa)) return '#B400FF'
    // Polar: green
    if ('STNQ'.includes(aa)) return '#39FF14'
    // Others: white
    return '#FFFFFF'
  }

  return (
    <group ref={groupRef}>
      {/* Backbone spheres (C-alpha atoms) */}
      {positions.map((pos, i) => {
        const aa = sequence[i]
        const color = getAAColor(aa)

        return (
          <group key={i} position={pos}>
            {/* Atom sphere */}
            <mesh>
              <sphereGeometry args={[0.3, 32, 32]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={0.5}
                metalness={0.8}
                roughness={0.2}
              />
            </mesh>

            {/* Glow effect */}
            <mesh>
              <sphereGeometry args={[0.5, 16, 16]} />
              <meshBasicMaterial
                color={color}
                transparent
                opacity={0.2}
                side={THREE.BackSide}
              />
            </mesh>

            {/* Bonds to next atom */}
            {i < positions.length - 1 && (
              <Bond
                start={pos}
                end={positions[i + 1]}
                color={color}
              />
            )}
          </group>
        )
      })}
    </group>
  )
}

// Bond between atoms
function Bond({
  start,
  end,
  color,
}: {
  start: THREE.Vector3
  end: THREE.Vector3
  color: string
}) {
  const direction = new THREE.Vector3().subVectors(end, start)
  const length = direction.length()
  const midpoint = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5)

  // Calculate rotation to align cylinder with bond direction
  const orientation = new THREE.Matrix4()
  orientation.lookAt(start, end, new THREE.Object3D().up)
  orientation.multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2))

  return (
    <mesh position={midpoint} quaternion={new THREE.Quaternion().setFromRotationMatrix(orientation)}>
      <cylinderGeometry args={[0.1, 0.1, length, 8]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.3}
        metalness={0.5}
        roughness={0.5}
      />
    </mesh>
  )
}

// Grid Floor
function GridFloor() {
  return (
    <group position={[0, -10, 0]}>
      <gridHelper
        args={[50, 50, '#00D9FF', '#1E2654']}
        rotation={[0, 0, 0]}
      />
      {/* Reflective plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial
          color="#0A0E27"
          metalness={1}
          roughness={0.2}
          transparent
          opacity={0.5}
        />
      </mesh>
    </group>
  )
}

// Floating Particles
function FloatingParticles() {
  const particlesRef = useRef<THREE.Points>(null)
  const count = 500

  // Generate random particle positions
  const positions = new Float32Array(count * 3)
  for (let i = 0; i < count * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 50
    positions[i + 1] = (Math.random() - 0.5) * 50
    positions[i + 2] = (Math.random() - 0.5) * 50
  }

  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y = state.clock.elapsedTime * 0.05

      // Animate particles floating
      const positions = particlesRef.current.geometry.attributes.position
      for (let i = 0; i < count; i++) {
        const i3 = i * 3
        positions.array[i3 + 1] += Math.sin(state.clock.elapsedTime + i) * 0.01
      }
      positions.needsUpdate = true
    }
  })

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.1}
        color="#00D9FF"
        transparent
        opacity={0.6}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
