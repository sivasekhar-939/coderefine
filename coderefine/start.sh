#!/bin/bash
# CodeRefine Quick Start Script
# Run from the project root: bash start.sh

set -e

echo ""
echo "╔═══════════════════════════════════════╗"
echo "║         CodeRefine — Starting          ║"
echo "╚═══════════════════════════════════════╝"
echo ""

# Check Python
if ! command -v python3 &>/dev/null; then
  echo "❌ Python 3 not found. Install from https://python.org"
  exit 1
fi

# Check Node
if ! command -v node &>/dev/null; then
  echo "❌ Node.js not found. Install from https://nodejs.org"
  exit 1
fi

# Backend setup
echo "🔧 Setting up backend..."
cd backend

if [ ! -f ".env" ]; then
  cp .env.example .env
  echo ""
  echo "⚠️  Created backend/.env from template."
  echo "    Please add your OPENROUTER_API_KEY to backend/.env before continuing."
  echo ""
  read -p "Press Enter once you've set your API key..."
fi

if [ ! -d "venv" ]; then
  python3 -m venv venv
fi

source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null
pip install -r requirements.txt -q

echo "✅ Backend ready"

# Start backend in background
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!
echo "🚀 Backend running at http://localhost:8000 (PID: $BACKEND_PID)"

cd ..

# Frontend setup
echo ""
echo "🔧 Setting up frontend..."
cd frontend

if [ ! -f ".env" ]; then
  echo "VITE_API_URL=http://localhost:8000" > .env
fi

if [ ! -d "node_modules" ]; then
  npm install
fi

echo "✅ Frontend ready"
echo "🚀 Starting frontend at http://localhost:5173..."
echo ""
echo "Press Ctrl+C to stop both servers."
echo ""

# Start frontend (blocking)
npm run dev

# Cleanup backend on exit
kill $BACKEND_PID 2>/dev/null || true
