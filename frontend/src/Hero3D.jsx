import { useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Html, Bounds } from '@react-three/drei'
import gsap from 'gsap'
import FoodModel from './Foods3D'
const ISI = [['nasi', -1, -0.4], ['ayam', 0.55, -0.45], ['sop', -0.7, 0.5], ['pisang', 0.9, 0.5], ['tempe', 0.15, 0.45]]
const KATA = ['Halo! Aku Si Nasi. Ayo makan bergizi, piringnya harus seimbang!', 'Jangan lupa sayur dan buah ya!', 'Protein bikin kamu tumbuh kuat!']
// Jingle orisinal dibuat langsung dengan Web Audio, tanpa file suara.
function bunyi() {
  try { const ac = new (window.AudioContext || window.webkitAudioContext)()
    ;[523, 659, 784, 1047, 784, 1047].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.12
      o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18)
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.2) }) } catch {}
}
function bicara(teks) {
  if (!('speechSynthesis' in window)) return
  const u = new SpeechSynthesisUtterance(teks); u.lang = 'id-ID'; u.pitch = 1.6; u.rate = 1.05
  speechSynthesis.cancel(); setTimeout(() => speechSynthesis.speak(u), 750)
}
const M = (c, r = 0.5) => <meshStandardMaterial color={c} roughness={r} />
function SiNasi() {
  const g = useRef(), [i, setI] = useState(0), [ucap, setUcap] = useState('')
  const bowl = new THREE.LatheGeometry([[0, 0], [0.42, 0.04], [0.62, 0.42], [0.66, 0.55]].map(([x, y]) => new THREE.Vector2(x, y)), 40)
  useFrame(({ clock }) => { if (!gsap.isTweening(g.current.position)) g.current.rotation.y = Math.sin(clock.elapsedTime * 0.8) * 0.25 - 0.35 })
  const klik = e => { e.stopPropagation(); bunyi(); bicara(KATA[i]); setUcap(KATA[i]); setI((i + 1) % KATA.length)
    gsap.timeline().to(g.current.position, { y: 0.6, duration: 0.25, ease: 'power2.out' }).to(g.current.position, { y: 0, duration: 0.45, ease: 'bounce.out' })
    gsap.fromTo(g.current.scale, { x: 1.15, y: 0.85 }, { x: 1, y: 1, duration: 0.6, ease: 'elastic.out(1,0.4)' }) }
  return <group position={[2.1, -0.5, 0.4]}><group ref={g} onClick={klik} onPointerOver={() => (document.body.style.cursor = 'pointer')} onPointerOut={() => (document.body.style.cursor = '')}>
    <mesh geometry={bowl}><meshStandardMaterial color="#3d8bd9" roughness={0.25} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.55, 0.035, 8, 40]} />{M('#fffaf0')}</mesh>
    <mesh position={[0, 0.75, 0]} scale={[1, 0.85, 1]}><sphereGeometry args={[0.6, 40, 24]} />{M('#fffdf6', 0.95)}</mesh>
    {[-0.2, 0.2].map(x => <group key={x} position={[x, 0.85, 0.5]}><mesh scale={[1, 1.3, 0.6]}><sphereGeometry args={[0.09, 20, 12]} />{M('#1b1b1b', 0.2)}</mesh>
      <mesh position={[0.03, 0.04, 0.05]}><sphereGeometry args={[0.03, 10, 8]} />{M('#ffffff', 0.1)}</mesh></group>)}
    {[-0.36, 0.36].map(x => <mesh key={x} position={[x, 0.68, 0.43]} scale={[1, 0.6, 0.4]}><sphereGeometry args={[0.08, 16, 10]} />{M('#ff8fa3')}</mesh>)}
    <mesh position={[0, 0.66, 0.5]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.1, 0.022, 8, 20, Math.PI]} />{M('#c0392b')}</mesh>
    <mesh position={[-0.7, 0.45, 0]} rotation={[0, 0, -0.9]}><capsuleGeometry args={[0.06, 0.28, 4, 10]} />{M('#fffdf6')}</mesh>
    <group position={[0.62, 0.62, 0.25]} rotation={[0.3, 0, 0.6]}><mesh rotation={[0, 0, -0.6]} position={[-0.08, -0.1, 0]}><capsuleGeometry args={[0.06, 0.26, 4, 10]} />{M('#fffdf6')}</mesh>
      <mesh position={[0.05, 0.08, 0]}><cylinderGeometry args={[0.04, 0.03, 0.3, 12]} />{M('#2b2b2b', 0.3)}</mesh>
      <mesh position={[0.05, 0.27, 0]}><sphereGeometry args={[0.09, 16, 12]} /><meshStandardMaterial color="#9aa3ab" metalness={0.8} roughness={0.35} /></mesh></group>
    {[-0.2, 0.2].map(x => <mesh key={x} position={[x, -0.08, 0]}><capsuleGeometry args={[0.07, 0.1, 4, 10]} />{M('#2b5f9e')}</mesh>)}
    <Html position={[0, 1.65, 0]} center distanceFactor={7} zIndexRange={[5, 0]}>
      <button className="klik" onClick={klik}>{ucap ? '🔊 ' + ucap : '🎤 Klik saya!'}</button></Html>
  </group></group>
}
function Ompreng() {
  const g = useRef()
  useFrame(({ clock: c }) => { g.current.rotation.y = Math.sin(c.elapsedTime * 0.4) * 0.5; g.current.position.y = Math.sin(c.elapsedTime) * 0.08 })
  return <group ref={g} position={[-0.7, 0, 0]} rotation={[0.35, 0, 0]} scale={0.85}>
    <mesh><boxGeometry args={[3.2, 0.18, 2.1]} /><meshStandardMaterial color="#d5dde3" metalness={0.9} roughness={0.25} /></mesh>
    {ISI.map(([id, x, z]) => <group key={id} position={[x, 0.09, z]} scale={0.85}><FoodModel id={id} /></group>)}
  </group>
}
export default function Hero3D() {
  return <Canvas camera={{ position: [0.4, 2.4, 6], fov: 42 }} style={{ width: '100%', height: '100%' }}>
    <hemisphereLight args={['#fff8e7', '#5a6b5c', 1]} /><directionalLight position={[3, 5, 2]} intensity={1.8} />
    {/* Bounds menyesuaikan jarak kamera dengan ukuran kanvas, jadi semua isi selalu muat */}
    <Bounds fit clip observe margin={1.3}><Ompreng /><SiNasi /></Bounds><ContactShadows position={[0, -0.65, 0]} opacity={0.35} scale={10} blur={3} />
  </Canvas>
}
