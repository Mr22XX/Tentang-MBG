use axum::{routing::{get, post}, Json, Router};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use tower_http::cors::CorsLayer;

#[derive(Serialize)]
struct Stat { label: &'static str, value: &'static str, as_of: &'static str, source: &'static str }
#[derive(Serialize, Clone)]
struct Food { id: &'static str, name: &'static str, group: &'static str, kcal: u32, protein: u32, harga: u32, color: &'static str }

// Harga per porsi adalah CONTOH untuk game, bukan harga resmi.
const FOODS: &[Food] = &[
  Food{id:"nasi",name:"Nasi putih",group:"karbohidrat",kcal:200,protein:4,harga:1500,color:"#f5f1e3"},
  Food{id:"jagung",name:"Jagung rebus",group:"karbohidrat",kcal:120,protein:4,harga:2000,color:"#f2c230"},
  Food{id:"ubi",name:"Ubi kukus",group:"karbohidrat",kcal:130,protein:2,harga:1500,color:"#a0522d"},
  Food{id:"ayam",name:"Ayam bakar",group:"protein",kcal:180,protein:18,harga:5000,color:"#b5651d"},
  Food{id:"ikan",name:"Ikan kembung",group:"protein",kcal:140,protein:17,harga:4500,color:"#7d8fa3"},
  Food{id:"telur",name:"Telur rebus",group:"protein",kcal:75,protein:6,harga:2000,color:"#fff3c4"},
  Food{id:"tempe",name:"Tempe goreng",group:"protein",kcal:120,protein:9,harga:1000,color:"#c9a86a"},
  Food{id:"tahu",name:"Tahu bacem",group:"protein",kcal:90,protein:7,harga:1000,color:"#e9d8a6"},
  Food{id:"bayam",name:"Sayur bayam",group:"sayur",kcal:30,protein:2,harga:1000,color:"#2e8b3d"},
  Food{id:"sop",name:"Sop wortel buncis",group:"sayur",kcal:50,protein:2,harga:1500,color:"#e8731c"},
  Food{id:"pisang",name:"Pisang",group:"buah",kcal:90,protein:1,harga:1500,color:"#ffe066"},
  Food{id:"jeruk",name:"Jeruk",group:"buah",kcal:45,protein:1,harga:1500,color:"#ff9f1c"},
  Food{id:"keripik",name:"Keripik kemasan",group:"jajanan",kcal:150,protein:1,harga:2000,color:"#d62828"},
];

async fn stats() -> Json<Vec<Stat>> { Json(vec![
  Stat{label:"Penerima manfaat",value:"62,35 juta",as_of:"April 2026",source:"Metro TV / BGN"},
  Stat{label:"Target penerima 2026",value:"82,9 juta",as_of:"Jan 2026",source:"BGN"},
  Stat{label:"Dapur SPPG",value:"19.188",as_of:"31 Des 2025",source:"BGN"},
  Stat{label:"Anggaran APBN 2026",value:"± Rp335 triliun",as_of:"Jan 2026",source:"Mensesneg"},
])}
async fn foods() -> Json<Vec<Food>> { Json(FOODS.to_vec()) }

fn load() -> Value {
  serde_json::from_str(&std::fs::read_to_string("data/provinsi.json").unwrap_or_default()).unwrap_or(json!({}))
}
async fn provinsi() -> Json<Value> { Json(load()) }

async fn analisis() -> Json<Value> {
  let d = load(); let empty = vec![];
  let ps = d["provinsi"].as_array().unwrap_or(&empty);
  let g = |p: &Value| p["sppg"].as_u64().unwrap_or(0);
  let nm = |p: &Value| p["nama"].as_str().unwrap_or("").to_string();
  let tot: u64 = ps.iter().map(g).sum();
  let jawa = ["Banten","DKI Jakarta","Jawa Barat","Jawa Tengah","DI Yogyakarta","Jawa Timur"];
  let s_jawa: u64 = ps.iter().filter(|p| jawa.contains(&nm(p).as_str())).map(g).sum();
  let papua: u64 = ps.iter().filter(|p| nm(p).starts_with("Papua")).map(g).sum();
  let mut r: Vec<&Value> = ps.iter().collect(); r.sort_by_key(|p| std::cmp::Reverse(g(p)));
  let top3: u64 = r.iter().take(3).map(|p| g(p)).sum();
  let pct = |x: u64| if tot > 0 { x as f64 * 100.0 / tot as f64 } else { 0.0 };
  let mut pesan = vec![
    format!("Tiga provinsi teratas (Jabar, Jateng, Jatim) menampung {:.0}% dari seluruh dapur.", pct(top3)),
    format!("Pulau Jawa menampung {:.0}% dapur SPPG.", pct(s_jawa)),
    format!("Enam provinsi di Tanah Papua digabung hanya punya {} dapur ({:.1}%).", papua, pct(papua)),
  ];
  for p in ps.iter().filter(|p| p["stunting"].is_number()) {
    pesan.push(format!("{}: stunting {}%, tetapi hanya {:.1}% dapur nasional.", nm(p), p["stunting"], pct(g(p))));
  }
  Json(json!({"total_sppg":tot,"top5":r.iter().take(5).map(|p| json!({"nama":p["nama"],"sppg":p["sppg"]})).collect::<Vec<_>>(),
    "bawah5":r.iter().rev().take(5).map(|p| json!({"nama":p["nama"],"sppg":p["sppg"]})).collect::<Vec<_>>(),
    "pesan":pesan,"as_of":d["as_of"],"sumber":d["sumber"]}))
}

#[derive(Deserialize)] struct Plate { items: Vec<String>, kcal_min: u32, kcal_max: u32, protein_min: u32, budget: u32 }

async fn score(Json(p): Json<Plate>) -> Json<Value> {
  let f: Vec<&Food> = p.items.iter().filter_map(|id| FOODS.iter().find(|x| x.id == id)).collect();
  let kcal: u32 = f.iter().map(|x| x.kcal).sum(); let prot: u32 = f.iter().map(|x| x.protein).sum();
  let harga: u32 = f.iter().map(|x| x.harga).sum();
  let missing: Vec<&str> = ["karbohidrat","protein","sayur","buah"].into_iter().filter(|g| !f.iter().any(|x| x.group == *g)).collect();
  let mut s: i32 = (4 - missing.len() as i32) * 15; let mut saran = vec![];
  if (p.kcal_min..=p.kcal_max).contains(&kcal) { s += 20 } else { saran.push(format!("Kalori {kcal} kkal, target {}–{}.", p.kcal_min, p.kcal_max)) }
  if prot >= p.protein_min { s += 10 } else { saran.push(format!("Protein {prot} g, butuh minimal {} g.", p.protein_min)) }
  if harga <= p.budget { s += 10 } else { saran.push(format!("Biaya Rp{harga} melebihi anggaran Rp{}.", p.budget)) }
  if f.iter().any(|x| x.group == "jajanan") { s -= 15; saran.push("Jajanan kemasan tinggi garam dan minim gizi.".into()) }
  if !missing.is_empty() { saran.insert(0, format!("Lengkapi: {}.", missing.join(", "))) }
  Json(json!({"score":s.max(0),"kcal":kcal,"protein":prot,"harga":harga,"saran":saran}))
}

#[tokio::main]
async fn main() {
  let app = Router::new().route("/api/stats", get(stats)).route("/api/provinsi", get(provinsi))
    .route("/api/analisis", get(analisis)).route("/api/foods", get(foods)).route("/api/score", post(score))
    .layer(CorsLayer::permissive());
  let l = tokio::net::TcpListener::bind("0.0.0.0:3001").await.unwrap();
  println!("API di http://localhost:3001"); axum::serve(l, app).await.unwrap();
}
