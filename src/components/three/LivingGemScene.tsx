'use client'

import { Environment, Lightformer, MeshTransmissionMaterial } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

import { brilliantGeometry } from './brilliant'

export const SPECIES = [
  // tint: body color; color: what light picks up passing through; depth: how pale
  { name: 'Aquamarine', tint: '#E4F6F8', color: '#7FCFD6', ior: 1.58, depth: 3.2 },
  { name: 'Ruby', tint: '#FFD3DA', color: '#C4203F', ior: 1.76, depth: 0.95 },
  { name: 'Emerald', tint: '#D6F5E6', color: '#1A9A64', ior: 1.58, depth: 1.2 },
  { name: 'Sapphire', tint: '#D7E3FF', color: '#2F62C8', ior: 1.76, depth: 1.0 },
] as const

const FPS = 30
// Frame-time check: skip the first frames (shader compile), then time a few more
const WARMUP_FRAMES = 3
const SAMPLE_FRAMES = 8
const SLOW_FRAME_MS = 80

/** Renders on demand at most 30 times a second, only while visible and the tab is shown. */
function FrameDriver({ active }: { active: boolean }) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    if (!active) return
    let raf = 0
    let last = 0
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop)
      if (document.hidden || t - last < 1000 / FPS - 2) return
      last = t
      invalidate()
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [active, invalidate])
  return null
}

function Gem({
  species,
  lite,
  onReady,
  onSlow,
}: {
  species: number
  lite: boolean
  onReady: () => void
  onSlow: () => void
}) {
  const mesh = useRef<THREE.Mesh>(null)
  const light = useRef<THREE.PointLight>(null)
  const material = useRef<THREE.MeshPhysicalMaterial & { color: THREE.Color; attenuationColor: THREE.Color }>(null)
  const geometry = useMemo(() => brilliantGeometry(), [])
  const target = useMemo(() => new THREE.Color(), [])
  const tint = useMemo(() => new THREE.Color(), [])
  const ready = useRef(false)
  const timing = useRef({ frames: 0, last: 0, gaps: [] as number[] })

  useFrame((state, delta) => {
    const m = mesh.current
    if (!m) return
    m.rotation.y += delta * 0.22
    m.rotation.x = THREE.MathUtils.damp(m.rotation.x, 0.82 + state.pointer.y * 0.1, 3, delta)
    m.rotation.z = THREE.MathUtils.damp(m.rotation.z, -state.pointer.x * 0.08, 3, delta)
    // The light follows the cursor (spec 4.5 #1)
    if (light.current) {
      light.current.position.x = THREE.MathUtils.damp(light.current.position.x, state.pointer.x * 3, 4, delta)
      light.current.position.y = THREE.MathUtils.damp(light.current.position.y, 1.5 + state.pointer.y * 2, 4, delta)
    }
    const mat = material.current
    if (mat) {
      target.set(SPECIES[species].color)
      tint.set(SPECIES[species].tint)
      mat.color.lerp(tint, 1 - Math.exp(-delta * 3))
      mat.attenuationColor.lerp(target, 1 - Math.exp(-delta * 3))
      mat.ior = THREE.MathUtils.damp(mat.ior, SPECIES[species].ior, 3, delta)
      mat.attenuationDistance = THREE.MathUtils.damp(mat.attenuationDistance, SPECIES[species].depth, 3, delta)
    }
    // Show the canvas only once frames are known to be quick enough on this device
    if (!ready.current) {
      const t = timing.current
      const now = performance.now()
      t.frames += 1
      if (t.frames > WARMUP_FRAMES) t.gaps.push(now - t.last)
      t.last = now
      if (t.gaps.length >= SAMPLE_FRAMES) {
        ready.current = true
        const median = [...t.gaps].sort((a, b) => a - b)[Math.floor(t.gaps.length / 2)]
        if (median > SLOW_FRAME_MS) onSlow()
        else onReady()
      }
    }
  })

  return (
    <>
      <pointLight ref={light} position={[0, 1.5, 3]} intensity={18} color="#fff6e8" />
      <mesh ref={mesh} geometry={geometry} rotation={[0.82, 0, 0]} scale={0.95}>
        <MeshTransmissionMaterial
          ref={material as never}
          transmission={1}
          thickness={0.85}
          roughness={0}
          ior={SPECIES[0].ior}
          chromaticAberration={lite ? 0 : 0.07}
          anisotropicBlur={lite ? 0 : 0.05}
          distortion={0}
          color={SPECIES[0].tint}
          attenuationColor={SPECIES[0].color}
          attenuationDistance={SPECIES[0].depth}
          clearcoat={1}
          clearcoatRoughness={0}
          envMapIntensity={2.6}
          // Phones: fewer samples, a smaller buffer and no second (back faces) pass
          samples={lite ? 3 : 6}
          resolution={lite ? 256 : 512}
          backside={!lite}
          backsideThickness={0.4}
        />
      </mesh>
    </>
  )
}

/** A soft pool of light behind the stone: what the gem refracts. */
function Backdrop() {
  const texture = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')!
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128)
    grad.addColorStop(0, 'rgba(232,244,246,0.95)')
    grad.addColorStop(0.35, 'rgba(120,170,180,0.45)')
    grad.addColorStop(1, 'rgba(10,10,12,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 256, 256)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [])
  return (
    <mesh position={[0, 0.15, -2.2]}>
      <circleGeometry args={[1.45, 64]} />
      <meshBasicMaterial map={texture} transparent opacity={0.85} depthWrite={false} />
    </mesh>
  )
}

/** The canvas. Loaded only on capable devices, after first paint (see HeroGem). */
export default function LivingGemScene({
  species,
  active,
  lite,
  onReady,
  onSlow,
}: {
  species: number
  active: boolean
  lite: boolean
  onReady: () => void
  onSlow: () => void
}) {
  return (
    <Canvas
      frameloop="demand"
      dpr={lite ? 1 : [1, 1.5]}
      camera={{ position: [0, 0, 5], fov: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      aria-hidden
    >
      <ambientLight intensity={0.25} />
      <directionalLight position={[-3, 4, 2]} intensity={1.6} color="#ffffff" />
      {/* A studio of soft light panels, built here: no environment file to download */}
      <Environment resolution={256} frames={1}>
        <Lightformer intensity={3} position={[0, 4, 2]} scale={[6, 1.2, 1]} form="rect" />
        <Lightformer intensity={1.6} position={[-4, 1, 1]} rotation-y={Math.PI / 2} scale={[4, 2, 1]} form="rect" />
        <Lightformer intensity={1.2} position={[4, -1, 1]} rotation-y={-Math.PI / 2} scale={[4, 2, 1]} form="rect" color="#9FD8DF" />
        <Lightformer intensity={0.8} position={[0, -3, -2]} scale={[8, 1, 1]} form="rect" color="#C6A15B" />
        {/* A ring of small bright panels: the sparkle (scintillation) as the stone turns */}
        {Array.from({ length: 10 }, (_, i) => (
          <Lightformer
            key={i}
            intensity={6}
            form="rect"
            scale={[0.35, 0.35, 1]}
            position={[Math.cos((i / 10) * Math.PI * 2) * 3, 2.2, Math.sin((i / 10) * Math.PI * 2) * 3]}
            target={[0, 0, 0]}
          />
        ))}
      </Environment>
      <Backdrop />
      <FrameDriver active={active} />
      <Gem species={species} lite={lite} onReady={onReady} onSlow={onSlow} />
    </Canvas>
  )
}
