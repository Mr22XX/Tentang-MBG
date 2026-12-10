import { useMemo } from 'react'
import * as THREE from 'three'
import { RoundedBox } from '@react-three/drei'
// Model makanan prosedural: dibangun dari bentuk dasar three.js, tanpa file aset.
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647
const M = (c, r = 0.6, extra = {}) => <meshStandardMaterial color={c} roughness={r} {...extra} />
function Bowl({ broth, children }) {
  const geo = useMemo(() => new THREE.LatheGeometry([[0, 0], [0.3, 0.02], [0.42, 0.18], [0.44, 0.26], [0.42, 0.26]].map(([x, y]) => new THREE.Vector2(x, y)), 40), [])
  return <group><mesh geometry={geo}>{M('#f4f1ea', 0.3, { side: THREE.DoubleSide })}</mesh>
    <mesh position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.4, 32]} />{M(broth, 0.15, { transparent: true, opacity: 0.85 })}</mesh>{children}</group>
}
const Scatter = ({ n, seed, r, y, children }) => { const R = rnd(seed); return Array.from({ length: n }, (_, i) => {
  const a = R() * 6.28, d = Math.sqrt(R()) * r; return <group key={i} position={[Math.cos(a) * d, y + R() * 0.03, Math.sin(a) * d]} rotation={[R() * 3, R() * 3, R() * 3]}>{children}</group> }) }
const MODELS = {
  nasi: () => <group><mesh scale={[1, 0.7, 1]}><sphereGeometry args={[0.34, 32, 16, 0, 6.29, 0, 1.6]} />{M('#fbfaf5', 0.9)}</mesh>
    <Scatter n={70} seed={7} r={0.3} y={0.12}><mesh scale={[0.025, 0.025, 0.06]}><sphereGeometry args={[1, 6, 4]} />{M('#ffffff', 0.7)}</mesh></Scatter></group>,
  jagung: () => { const k = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 12; j++) { const a = j / 12 * 6.28; k.push(<mesh key={i + '-' + j} position={[i * 0.07 - 0.28, Math.sin(a) * 0.12, Math.cos(a) * 0.12]}><sphereGeometry args={[0.035, 6, 5]} />{M('#f6c33b', 0.35)}</mesh>) }
    return <group position={[0, 0.13, 0]}><mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.1, 0.1, 0.66, 16]} />{M('#e9b528')}</mesh>{k}</group> },
  ubi: () => <group position={[0, 0.15, 0]}><mesh scale={[0.42, 0.17, 0.17]} rotation={[0, 0, 0.15]}><sphereGeometry args={[1, 24, 16]} />{M('#7a3e48', 0.85)}</mesh>
    <mesh position={[0.36, 0.05, 0]} rotation={[0, 0, Math.PI / 2 + 0.15]}><circleGeometry args={[0.14, 20]} />{M('#f2a15a', 0.6)}</mesh></group>,
  ayam: () => <group position={[0, 0.17, 0]} rotation={[0, 0.5, 0]}><mesh scale={[0.3, 0.2, 0.2]}><sphereGeometry args={[1, 24, 16]} />{M('#9a4a18', 0.45, { emissive: '#3a1200', emissiveIntensity: 0.2 })}</mesh>
    <mesh position={[0.36, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.035, 0.04, 0.2, 10]} />{M('#efe6d2', 0.4)}</mesh>
    <mesh position={[0.47, 0.02, 0]}><sphereGeometry args={[0.05, 12, 8]} />{M('#efe6d2', 0.4)}</mesh>
    {[-0.12, 0, 0.12].map(x => <mesh key={x} position={[x, 0.19, 0]} rotation={[0, 0, 0.3]} scale={[0.02, 0.01, 0.17]}><boxGeometry />{M('#2a1206')}</mesh>)}</group>,
  ikan: () => <group position={[0, 0.12, 0]}><mesh scale={[0.4, 0.12, 0.13]}><sphereGeometry args={[1, 28, 16]} />{M('#6f8299', 0.25, { metalness: 0.5 })}</mesh>
    <mesh position={[-0.44, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.25]}><coneGeometry args={[0.13, 0.18, 3]} />{M('#55667a', 0.3)}</mesh>
    <mesh position={[0.3, 0.04, 0.11]}><sphereGeometry args={[0.025, 8, 6]} />{M('#111', 0.1)}</mesh>
    <mesh position={[0, -0.02, 0]} scale={[0.36, 0.07, 0.14]}><sphereGeometry args={[1, 16, 8]} />{M('#d9c8a0', 0.6)}</mesh></group>,
  telur: () => <group position={[0, 0.02, 0]}>{[-0.15, 0.15].map(x => <group key={x} position={[x, 0, 0]}><mesh scale={[0.14, 0.19, 0.14]} rotation={[0, 0, Math.PI / 2 * Math.sign(x)]}>
    <sphereGeometry args={[1, 24, 16, 0, 6.29, 0, 1.57]} />{M('#fbfbf6', 0.35)}</mesh><mesh position={[0, 0.12, 0]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.08, 16, 12]} />{M('#f6a91a', 0.5)}</mesh></group>)}</group>,
  tempe: () => <group position={[0, 0.07, 0]}><RoundedBox args={[0.55, 0.12, 0.36]} radius={0.03}>{M('#b97a2f', 0.7)}</RoundedBox>
    <Scatter n={40} seed={3} r={0.2} y={0.06}><mesh scale={[0.035, 0.02, 0.028]}><sphereGeometry args={[1, 6, 4]} />{M('#d6a25a', 0.8)}</mesh></Scatter></group>,
  tahu: () => <group position={[0, 0.12, 0]}>{[-0.13, 0.13].map(x => <RoundedBox key={x} position={[x, 0, 0]} rotation={[0, x * 2, 0]} args={[0.22, 0.22, 0.22]} radius={0.04}>{M('#7b4a1e', 0.5)}</RoundedBox>)}</group>,
  bayam: () => <Bowl broth="#c7d98a"><Scatter n={14} seed={11} r={0.3} y={0.21}><mesh scale={[0.11, 0.015, 0.07]}><sphereGeometry args={[1, 12, 8]} />{M('#1f6b2a', 0.5)}</mesh></Scatter>
    <Scatter n={10} seed={5} r={0.3} y={0.22}><mesh><sphereGeometry args={[0.025, 6, 5]} />{M('#f6c33b', 0.4)}</mesh></Scatter></Bowl>,
  sop: () => <Bowl broth="#f1d9a6"><Scatter n={12} seed={9} r={0.3} y={0.22}><mesh><boxGeometry args={[0.06, 0.06, 0.06]} />{M('#ec6d1c', 0.5)}</mesh></Scatter>
    <Scatter n={8} seed={13} r={0.3} y={0.22}><mesh rotation={[0, 0, 1.57]}><cylinderGeometry args={[0.018, 0.018, 0.14, 8]} />{M('#4f9a32', 0.5)}</mesh></Scatter></Bowl>,
  pisang: () => <group position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, -1]}><mesh><torusGeometry args={[0.36, 0.075, 12, 28, 2.1]} />{M('#f7d443', 0.55)}</mesh>
    <mesh position={[0.36, 0, 0]}><sphereGeometry args={[0.035, 8, 6]} />{M('#3b2a14')}</mesh></group>,
  jeruk: () => <group position={[0, 0.2, 0]}><mesh><icosahedronGeometry args={[0.2, 5]} />{M('#f58a1f', 0.85)}</mesh>
    <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.012, 0.012, 0.05]} />{M('#4a3b1c')}</mesh>
    <mesh position={[0.05, 0.21, 0]} rotation={[0, 0, -0.8]} scale={[0.07, 0.008, 0.035]}><sphereGeometry args={[1, 10, 6]} />{M('#2f7d32')}</mesh></group>,
  keripik: () => <group position={[0, 0.2, 0]}><RoundedBox args={[0.32, 0.42, 0.1]} radius={0.05}>{M('#e63946', 0.25, { metalness: 0.4 })}</RoundedBox>
    {[0.23, -0.23].map(y => <mesh key={y} position={[0, y, 0]}><boxGeometry args={[0.33, 0.04, 0.04]} />{M('#d8dde3', 0.2, { metalness: 0.9 })}</mesh>)}
    <mesh position={[0, 0.03, 0.051]}><circleGeometry args={[0.08, 20]} />{M('#ffd166')}</mesh></group>,
}
export default function FoodModel({ id }) { const C = MODELS[id]; return C ? <C /> : null }
