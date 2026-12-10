// Server lokal (cargo run). Di Cloudflare yang dipakai src/cf.rs.
#[cfg(not(target_arch = "wasm32"))]
#[tokio::main]
async fn main() {
    use axum::{routing::{get, post}, Json, Router};
    use tentang_mbg_api::api;
    use tower_http::cors::CorsLayer;
    let app = Router::new()
        .route("/api/stats", get(|| async { Json(api::stats()) }))
        .route("/api/foods", get(|| async { Json(api::foods()) }))
        .route("/api/provinsi", get(|| async { Json(api::provinsi()) }))
        .route("/api/analisis", get(|| async { Json(api::analisis()) }))
        .route("/api/score", post(|Json(p): Json<api::Plate>| async move { Json(api::score(p)) }))
        .layer(CorsLayer::permissive());
    let l = tokio::net::TcpListener::bind("0.0.0.0:3001").await.unwrap();
    println!("API di http://localhost:3001");
    axum::serve(l, app).await.unwrap();
}
#[cfg(target_arch = "wasm32")]
fn main() {}
