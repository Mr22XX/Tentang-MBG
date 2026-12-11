#!/usr/bin/env bash
# Dijalankan oleh Cloudflare saat build (Linux). Tidak perlu dijalankan di Windows.
set -euo pipefail
exec 2>&1

echo "===== [1/4] Menyiapkan Rust ====="
# Selalu pakai rustup sendiri: cargo bawaan image build bisa versi lama dan tanpa rustup.
if [ ! -x "$HOME/.cargo/bin/rustup" ]; then
  curl https://sh.rustup.rs -sSf | sh -s -- -y --profile minimal --default-toolchain stable
fi
export PATH="$HOME/.cargo/bin:$PATH"
rustup default stable
rustup target add wasm32-unknown-unknown
rustc --version; cargo --version

echo "===== [2/4] Build frontend ====="
(cd frontend && npm ci && npx vite build)

echo "===== [3/4] Install worker-build ====="
# Versi worker-build harus sama dengan crate worker di backend/Cargo.toml
cargo install --locked worker-build --version 0.9.0

echo "===== [4/4] Build backend Rust ke WebAssembly ====="
if ! (cd backend && worker-build --release > /tmp/wasm.log 2>&1); then
  echo "===== ERROR BUILD RUST (60 baris terakhir) ====="
  tail -n 60 /tmp/wasm.log
  exit 1
fi
echo "===== Build selesai ====="