import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, ContactShadows } from '@react-three/drei'
import gsap from 'gsap'
import FoodModel from './Foods3D'
// Target perkiraan untuk satu kali makan; sesuaikan dengan pedoman BGN/AKG.
const MISI = [
  { id: 'sd', nama: 'Siswa SD di Bogor', kcal: [450, 650], protein: 15, budget: 10000, cerita: 'Anak-anak baru selesai olahraga. Butuh energi, tapi jangan berlebihan.' },
  { id: 'sma', nama: 'Siswa SMA di Makassar', kcal: [600, 850], protein: 20, budget: 12000, cerita: 'Remaja masa pertumbuhan. Ikan segar mudah didapat di sini.' },
  { id: 'bumil', nama: 'Ibu hamil di NTT', kcal: [550, 800], protein: 25, budget: 12000, cerita: 'Kebutuhan protein tinggi untuk mencegah stunting sejak kandungan.' },
]
const SLOT = { karbohidrat: [-1.05, -0.45], protein: [0.15, -0.45], protein2: [1.2, -0.45], sayur: [-0.6, 0.5], buah: [0.75, 0.5], jajanan: [1.5, 0.5] }
const LABEL = { karbohidrat: 'Karbo', protein: 'Lauk', sayur: 'Sayur', buah: 'Buah', jajanan: 'Jajanan' }
const R = 2.7, rp = v => 'Rp' + (v || 0).toLocaleString('id')

// Kamera menyesuaikan rasio layar supaya ompreng dan orbit selalu terlihat di HP.
function CamRig() {
  const { camera, size } = useThree()
  useEffect(() => { const a = size.width / size.height, d = a < 0.7 ? 10 : a < 1.1 ? 8 : 6.2
    camera.position.set(0, d * 0.62, d); camera.lookAt(0, 0, 0.6) }, [size, camera])
  return null
}
function Orbit({ foods, turn, onPick }) {
  const ring = useRef(), step = (Math.PI * 2) / Math.max(foods.length, 1), front = ((turn % foods.length) + foods.length) % foods.length
  useEffect(() => { if (ring.current) gsap.to(ring.current.rotation, { y: -turn * step, duration: 0.6, ease: 'power3.out' }) }, [turn, step])
  useFrame(({ clock }) => ring.current?.children.forEach((c, i) => { c.rotation.y = clock.elapsedTime * 0.6; c.position.y = i === front ? 0.35 + Math.sin(clock.elapsedTime * 3) * 0.06 : 0.15 }))
  return <group ref={ring}>{foods.map((f, i) => <group key={f.id} position={[Math.sin(i * step) * R, 0.15, Math.cos(i * step) * R]}
    scale={i === front ? 1.15 : 0.6} onClick={e => { e.stopPropagation(); onPick(i) }}><FoodModel id={f.id} /></group>)}</group>
}
function Item({ f, onClick }) {
  const g = useRef(), burst = useRef(), [x, z] = SLOT[f.slot]
  useEffect(() => {
    const tl = gsap.timeline()
    tl.fromTo(g.current.position, { x: 0, y: 0.4, z: R }, { keyframes: [{ x: x / 2, y: 1.6, z: (R + z) / 2, duration: 0.3, ease: 'power2.out' }, { x, y: 0.1, z, duration: 0.35, ease: 'bounce.out' }] })
      .fromTo(burst.current.scale, { x: 0.1, y: 0.1, z: 0.1 }, { x: 1.6, y: 1.6, z: 1.6, duration: 0.5 }, 0.55)
      .fromTo(burst.current.material, { opacity: 0.9 }, { opacity: 0, duration: 0.5 }, 0.55)
    return () => tl.kill()
  }, [x, z])
  return <><group ref={g} scale={0.85} onClick={e => { e.stopPropagation(); onClick() }}><FoodModel id={f.id} /></group>
    <mesh ref={burst} position={[x, 0.12, z]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.35, 0.45, 32]} /><meshBasicMaterial color="#f7b928" transparent opacity={0} /></mesh></>
}
export default function Game() {
  const [foods, setFoods] = useState([]); const [misi, setMisi] = useState(MISI[0]); const [turn, setTurn] = useState(0)
  const [plate, setPlate] = useState([]); const [res, setRes] = useState(null); const [msg, setMsg] = useState(''); const [toast, setToast] = useState('')
  const hasil = useRef(), toastEl = useRef()
  useEffect(() => { fetch('/api/foods').then(r => r.json()).then(list => {
    if (list.length && list[0].harga === undefined) setMsg('Backend masih versi lama. Hentikan (Ctrl+C), lalu cargo run lagi.')
    setFoods(list.map(f => ({ protein: 0, harga: 0, kcal: 0, ...f })))
  }).catch(() => setMsg('Backend belum berjalan. Jalankan cargo run di folder backend.')) }, [])
  useEffect(() => { if (res && hasil.current) gsap.fromTo(hasil.current, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 }) }, [res])
  useEffect(() => { if (toast && toastEl.current) gsap.fromTo(toastEl.current, { y: -10, opacity: 0, scale: 0.8 }, { y: 0, opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)', onComplete: () => gsap.to(toastEl.current, { opacity: 0, delay: 1.2, onComplete: () => setToast('') }) }) }, [toast])
  const n = foods.length, cur = n ? foods[((turn % n) + n) % n] : null
  const pick = i => { const c = ((turn % n) + n) % n; if (i === c) return add(foods[i]); let d = i - c; if (d > n / 2) d -= n; if (d < -n / 2) d += n; setTurn(turn + d) }
  const add = f => {
    const slot = f.group === 'protein' && plate.some(x => x.slot === 'protein') ? 'protein2' : f.group
    if (plate.some(x => x.slot === slot)) return setMsg(`Sekat ${(LABEL[f.group] || f.group).toLowerCase()} sudah terisi. Ketuk makanan di ompreng untuk mengangkatnya.`)
    setPlate([...plate, { ...f, slot }]); setRes(null); setMsg(''); setToast(`${f.name} masuk ompreng`)
  }
  const harga = plate.reduce((a, f) => a + f.harga, 0)
  const check = async () => {
    try { const r = await fetch('/api/score', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: plate.map(f => f.id), kcal_min: misi.kcal[0], kcal_max: misi.kcal[1], protein_min: misi.protein, budget: misi.budget }) })
      if (!r.ok) throw new Error(); const j = await r.json(); setRes({ ...j, saran: j.saran || [] })
    } catch { setMsg('Skor gagal dihitung. Pastikan backend terbaru sudah berjalan.') }
  }
  return <div className="game-wrap">
    <div className="misi">{MISI.map(m => <button key={m.id} className={m.id === misi.id ? 'on' : ''} onClick={() => { setMisi(m); setPlate([]); setRes(null) }}>{m.nama}</button>)}
      <p>{misi.cerita} Target {misi.kcal[0]}–{misi.kcal[1]} kkal, protein minimal {misi.protein} g, anggaran {rp(misi.budget)}.</p></div>
    <div className="game">
      {cur && <div className="pemilih"><button aria-label="Makanan sebelumnya" onClick={() => setTurn(turn - 1)}>‹</button>
        <div className="info"><b>{cur.name}</b><small>{LABEL[cur.group] || cur.group} · {cur.kcal} kkal · {cur.protein} g protein · {rp(cur.harga)}</small></div>
        <button aria-label="Makanan berikutnya" onClick={() => setTurn(turn + 1)}>›</button>
        <button className="add" onClick={() => add(cur)}>Masukkan ke ompreng</button></div>}
      {toast && <div className="toast" ref={toastEl}>{toast}</div>}
      <Canvas camera={{ position: [0, 4, 6.2], fov: 45 }}><CamRig />
        <hemisphereLight args={['#fff8e7', '#5a6b5c', 0.9]} /><directionalLight position={[4, 6, 3]} intensity={1.6} />
        <Suspense fallback={null}>
          <mesh><boxGeometry args={[3.6, 0.2, 2.2]} /><meshStandardMaterial color="#d5dde3" metalness={0.9} roughness={0.3} /></mesh>
          {plate.map(f => <Item key={f.slot} f={f} onClick={() => setPlate(plate.filter(x => x.slot !== f.slot))} />)}
          {n > 0 && <Orbit foods={foods} turn={turn} onPick={pick} />}
          <ContactShadows position={[0, -0.11, 0]} opacity={0.4} scale={10} blur={2.5} /></Suspense>
        <OrbitControls enablePan={false} enableZoom={false} maxPolarAngle={1.25} minPolarAngle={0.5} /></Canvas>
      <div className="panel"><span>Biaya {rp(harga)} dari {rp(misi.budget)} · {plate.length} sekat terisi</span>
        <button onClick={check} disabled={!plate.length}>Sajikan menu</button>
        <button className="ghost" onClick={() => { setPlate([]); setRes(null) }}>Kosongkan</button>
        {msg && <p className="warn">{msg}</p>}
        {res && <div className="hasil" ref={hasil}><strong>Skor {res.score}/100</strong> {res.kcal} kkal, {res.protein} g protein
          <ul>{res.saran.length ? res.saran.map(s => <li key={s}>{s}</li>) : <li>Menu seimbang dan sesuai anggaran.</li>}</ul></div>}</div>
    </div>
  </div>
}
