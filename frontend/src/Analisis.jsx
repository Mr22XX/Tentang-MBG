import { useEffect, useState } from 'react'
const n = v => (v || 0).toLocaleString('id')
const Src = ({ s }) => s ? <a href={s.url} target="_blank" rel="noreferrer">{s.judul}</a> : null
export default function Analisis() {
  const [a, setA] = useState(null)
  useEffect(() => { fetch('/api/analisis').then(r => r.json()).then(setA).catch(() => {}) }, [])
  if (!a?.pesan) return <p className="note">Memuat analisis…</p>
  const umum = a.pesan.filter(m => !m.includes('stunting')), stunting = a.pesan.filter(m => m.includes('stunting')), S = a.sumber || {}
  return <>
    <div className="ins-grid">
      <article className="ins total tilt"><span>Total dapur SPPG</span><strong>{n(a.total_sppg)}</strong><small>38 provinsi, per {a.as_of}</small></article>
      {umum.map(m => <article key={m} className="ins tilt"><span>Sebaran</span><p>{m}</p></article>)}
    </div>
    <h3 className="sub">Stunting tinggi, dapur sedikit</h3>
    <div className="ins-grid">{stunting.map(m => { const [prov, isi] = m.split(': ')
      return <article key={m} className="ins merah tilt"><span>{prov}</span><p>{isi}</p></article> })}</div>
    <div className="ins-grid dua">
      <article className="ins tilt"><span>5 provinsi terbanyak</span><ol>{a.top5.map(t => <li key={t.nama}><b>{t.nama}</b> {n(t.sppg)}</li>)}</ol></article>
      <article className="ins tilt"><span>5 provinsi tersedikit</span><ol>{a.bawah5.map(t => <li key={t.nama}><b>{t.nama}</b> {n(t.sppg)}</li>)}</ol></article>
    </div>
    <p className="ctx">Riset BRIN dan LPEM FEB UI juga menemukan banyak dapur justru berada di daerah dengan kemiskinan dan stunting rendah. <Src s={S.konteks} />. Data dapur: <Src s={S.sppg} />. Data stunting: <Src s={S.stunting} />.</p>
  </>
}
