import { Component, useEffect, useRef, useState } from 'react'
class Aman extends Component {
  state = { err: null }
  static getDerivedStateFromError(err) { return { err } }
  render() { return this.state.err ? <p className="note">Bagian ini gagal dimuat: {this.state.err.message}. Bagian lain tetap berjalan.</p> : this.props.children }
}
import gsap from 'gsap'
import Hero3D from './Hero3D'; import Game from './Game'; import Peta from './Peta'; import Analisis from './Analisis'
export default function App() {
  const [stats, setStats] = useState([]); const hero = useRef()
  useEffect(() => { fetch('/api/stats').then(r => r.json()).then(setStats).catch(() => {}) }, [])
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.timeline().from('.hero h1 .c', { yPercent: 110, stagger: 0.04, duration: 0.7, ease: 'power3.out' })
        .from('.hero p, .hero nav', { opacity: 0, y: 20, duration: 0.5 }, '-=0.3')
        .from('.hero-3d', { scale: 0.6, opacity: 0, duration: 1, ease: 'back.out(1.6)' }, 0.2)
    }, hero); return () => ctx.revert()
  }, [])
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce), (hover: none)').matches) return
    const move = e => { const el = e.target.closest?.('.tilt'); if (!el) return; const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
      el.style.setProperty('--gx', x * 100 + '%'); el.style.setProperty('--gy', y * 100 + '%')
      gsap.to(el, { rotateY: (x - 0.5) * 14, rotateX: (0.5 - y) * 14, y: -6, transformPerspective: 800, duration: 0.3 }) }
    const out = e => { const el = e.target.closest?.('.tilt'); if (el && !el.contains(e.relatedTarget)) gsap.to(el, { rotateX: 0, rotateY: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,0.5)' }) }
    document.addEventListener('pointermove', move); document.addEventListener('pointerout', out)
    return () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerout', out) }
  }, [])
  useEffect(() => { if (stats.length) gsap.from('.stats article', { y: 30, opacity: 0, stagger: 0.1, duration: 0.5 }) }, [stats])
  return <>
    <header className="hero" ref={hero}><div>
      <span className="badge">Pemantau publik program MBG</span>
      <h1>{['Tentang', 'MBG'].map(w => <span className="w" key={w}>{w.split('').map((c, i) => <span className="c" key={i}>{c}</span>)}</span>)}</h1>
      <p>Memantau program Makan Bergizi Gratis: siapa yang sudah menerima, di mana dapurnya, dan dari mana angkanya.</p>
      <nav><a className="cta" href="#main">Main game racik menu</a><a href="#pantau">Angka terkini</a><a href="#peta">Peta sebaran</a></nav>
    </div><div className="hero-3d"><Aman><Hero3D /></Aman></div></header>
    <section id="pantau"><h2>Angka terkini</h2>
      <div className="stats">{stats.map(s => <article key={s.label} className="tilt"><strong>{s.value}</strong><span>{s.label}</span>
        <small>Per {s.as_of}, sumber: {s.source}</small></article>)}</div></section>
    <section id="peta"><h2>Peta sebaran dapur SPPG</h2><Aman><Peta /></Aman></section>
    <section id="analisis"><h2>Hasil analisis</h2><Aman><Analisis /></Aman></section>
    <section id="main"><h2>Jadi ahli gizi SPPG</h2><Aman><Game /></Aman></section>
    <footer>Data dari pernyataan BGN dan pemberitaan media. Harga dan target gizi di game adalah contoh edukatif.</footer>
  </>
}
