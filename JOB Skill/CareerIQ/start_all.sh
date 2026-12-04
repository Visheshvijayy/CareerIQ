#!/usr/bin/env bash
# ========================================================
#  CareerIQ — Start All Services (macOS / Linux)
# ========================================================

set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
VENV_DIR="$DIR/.venv"
VENV_PYTHON="$VENV_DIR/bin/python"
VENV_UVICORN="$VENV_DIR/bin/uvicorn"
VENV_NODE="$VENV_DIR/bin/node"

echo "========================================================"
echo " Starting CareerIQ — Market-Aware AI Career Intelligence"
echo "========================================================"
echo ""

# Verify Python venv
if [ ! -f "$VENV_PYTHON" ]; then
    echo "❌ Error: Virtual environment not found at $VENV_DIR"
    exit 1
fi

# Clean up child processes on exit
cleanup() {
    echo ""
    echo "🛑 Shutting down CareerIQ services..."
    if [ -n "$BACKEND_PID" ]; then
        kill "$BACKEND_PID" 2>/dev/null || true
    fi
    if [ -n "$FRONTEND_PID" ]; then
        kill "$FRONTEND_PID" 2>/dev/null || true
    fi
    wait 2>/dev/null || true
    echo "✅ All services stopped."
    exit 0
}

trap cleanup SIGINT SIGTERM EXIT

# 1. Start FastAPI Backend
echo "[1/2] 🚀 Launching FastAPI Backend on http://localhost:8000 ..."
cd "$DIR"
"$VENV_UVICORN" backend.main:app --host 127.0.0.1 --port 8000 &
BACKEND_PID=$!

# Wait briefly for backend to initialize
sleep 2

# 2. Start Next.js Frontend
echo "[2/2] 🌐 Launching Next.js Frontend on http://localhost:3000 ..."
cd "$DIR/frontend"

if [ -f "$VENV_NODE" ]; then
    "$VENV_NODE" node_modules/next/dist/bin/next dev -p 3000 &
elif command -v node >/dev/null 2>&1; then
    node node_modules/next/dist/bin/next dev -p 3000 &
elif command -v npm >/dev/null 2>&1; then
    npm run dev &
else
    echo "❌ Node.js not found to start frontend."
    exit 1
fi
FRONTEND_PID=$!

echo ""
echo "========================================================"
echo " ✨ All services are live on localhost!"
echo " 🌐 Web Dashboard:  http://localhost:3000"
echo " 📊 API Swagger UI: http://localhost:8000/docs"
echo " 🩺 Health Check:   http://localhost:8000/health"
echo "========================================================"
echo "Press Ctrl+C to stop both servers."
echo ""

# Keep running until Ctrl+C
wait

