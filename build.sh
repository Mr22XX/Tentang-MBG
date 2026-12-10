#!/usr/bin/env bash
# Dijalankan oleh Cloudflare saat build (Linux). Tidak perlu dijalankan di Windows.
set -e
if ! command -v cargo >/dev/null; then
  curl https://sh.rustup.rs -sSf | sh -s -- -y --profile minimal
  . "$HOME/.cargo/env"
fi
rustup target add wasm32-unknown-unknown
(cd frontend && npm ci && npx vite build)
cargo install -q worker-build
(cd backend && worker-build --release)
