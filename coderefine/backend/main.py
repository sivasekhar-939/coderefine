import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from routers import analyze, github

load_dotenv()

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

app = FastAPI(
    title="CodeRefine API",
    description="Generative AI-Powered Code Review & Optimization Engine",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS — allow frontend origin
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        FRONTEND_URL,
        "http://localhost:5173",
        "http://localhost:3000",
        "https://*.vercel.app",
        "*",  # Remove this in production and list specific origins
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(analyze.router)
app.include_router(github.router)


@app.get("/", tags=["Health"])
async def root():
    return {
        "service": "CodeRefine API",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs"
    }


@app.get("/health", tags=["Health"])
async def health_check():
    api_key_set = bool(os.getenv("OPENROUTER_API_KEY", ""))
    github_token_set = bool(os.getenv("GITHUB_TOKEN", ""))
    return {
        "status": "healthy",
        "openrouter_configured": api_key_set,
        "github_token_configured": github_token_set,
        "model": os.getenv("OPENROUTER_MODEL", "deepseek/deepseek-coder")
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
