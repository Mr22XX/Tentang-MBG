import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup, Tooltip } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
const n = v => (v || 0).toLocaleString('id')
const Src = ({ s }) => s ? <a href={s.url} target="_blank" rel="noreferrer">{s.judul}</a> : null
export default function Peta() {
  const [d, setD] = useState(null); const [err, setErr] = useState(false)
  useEffect(() => {
    fetch('/api/provinsi').then(r => r.json()).then(setD).catch(() => setErr(true))
    
  }, [])
  if (err) return <p className="note">Backend belum berjalan. Jalankan <code>cargo run</code> di folder backend.</p>
  if (!d?.provinsi) return <p className="note">Memuat data peta…</p>
  const tot = d.provinsi.reduce((x, p) => x + p.sppg, 0), max = Math.max(...d.provinsi.map(p => p.sppg))
  const rank = [...d.provinsi].sort((x, y) => y.sppg - x.sppg), S = d.sumber || {}
  return <div className="peta-wrap"><div className="legend"><span><i className="g" />Sebaran biasa</span><span><i className="r" />Stunting tinggi, pangsa dapur di bawah 2%</span><span className="tip">Ketuk lingkaran untuk detail dan sumber</span></div>
    <div className="peta"><MapContainer center={[-2.5, 118]} zoom={5} scrollWheelZoom={false}>
      <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {d.provinsi.map(p => { const share = p.sppg * 100 / tot, gap = p.stunting && share < 2
        return <CircleMarker key={p.nama} center={[p.lat, p.lng]} radius={5 + 26 * Math.sqrt(p.sppg / max)}
          pathOptions={{ color: gap ? '#e5483b' : '#0f9d6b', fillOpacity: 0.45, weight: 2 }}>
          <Tooltip>{p.nama}: {n(p.sppg)} SPPG</Tooltip>
          <Popup><div className="pop"><strong>{p.nama}</strong>
            <table><tbody><tr><td>Dapur SPPG</td><td>{n(p.sppg)}</td></tr>
              <tr><td>Pangsa nasional</td><td>{share.toFixed(1)}%</td></tr>
              <tr><td>Peringkat</td><td>{rank.indexOf(p) + 1} dari 38</td></tr>
              {p.stunting && <tr><td>Prevalensi stunting</td><td>{p.stunting}%</td></tr>}</tbody></table>
            {p.catatan && <p>{p.catatan}</p>}
            {gap && <p className="warn">Stunting tinggi, tetapi porsi dapurnya kecil. Wilayah ini layak dipantau.</p>}
            <small>Sumber: <Src s={S.sppg} />{p.stunting && <>; stunting: <Src s={S.stunting} /></>}</small></div></Popup>
        </CircleMarker> })}
    </MapContainer></div>
  </div>
}
