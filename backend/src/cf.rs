// Entry point Cloudflare Workers. Semua selain /api/* dilayani langsung sebagai aset statis React.
use crate::api;
use worker::*;

#[event(fetch)]
async fn fetch(req: Request, env: Env, _ctx: Context) -> Result<Response> {
    Router::new()
        .get("/api/stats", |_, _| Response::from_json(&api::stats()))
        .get("/api/foods", |_, _| Response::from_json(&api::foods()))
        .get("/api/provinsi", |_, _| Response::from_json(&api::provinsi()))
        .get("/api/analisis", |_, _| Response::from_json(&api::analisis()))
        .post_async("/api/score", |mut req, _| async move {
            let p: api::Plate = req.json().await?;
            Response::from_json(&api::score(p))
        })
        .run(req, env)
        .await
}
