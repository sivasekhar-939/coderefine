from fastapi import APIRouter, HTTPException, UploadFile, File
from models.schemas import AnalyzeRequest, AnalyzeResponse, ErrorResponse
from services.llm_service import analyze_code, SUPPORTED_LANGUAGES
from services.github_service import ingest_github_url, fetch_file_content

router = APIRouter(prefix="/analyze", tags=["Analysis"])


@router.post("", response_model=AnalyzeResponse)
async def analyze_code_endpoint(request: AnalyzeRequest):
    """
    Analyze source code for bugs, security issues, and performance problems.
    Accepts direct code paste or a GitHub file URL.
    """
    code = request.code.strip()
    language = request.language or "auto"
    filename = request.filename

    # If GitHub URL provided alongside empty code, fetch it
    if request.github_url and not code:
        try:
            result = await ingest_github_url(request.github_url)
            if result["type"] == "single_file":
                code = result["content"]
                language = result.get("language", "auto")
                filename = result.get("filename")
            else:
                raise HTTPException(
                    status_code=400,
                    detail="GitHub URL points to a repo, not a file. Use /github/ingest to list files."
                )
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))
        except Exception as e:
            raise HTTPException(status_code=502, detail=f"GitHub fetch failed: {str(e)}")

    if not code:
        raise HTTPException(status_code=400, detail="No code provided. Please paste code or supply a GitHub file URL.")

    if len(code) > 50000:
        raise HTTPException(status_code=400, detail="Code too large. Maximum 50,000 characters per request.")

    try:
        result = await analyze_code(code, language, filename)
        return result
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        error_msg = str(e)
        if "401" in error_msg or "403" in error_msg:
            raise HTTPException(status_code=401, detail="Invalid OpenRouter API key. Check your .env file.")
        elif "429" in error_msg:
            raise HTTPException(status_code=429, detail="OpenRouter rate limit reached. Please wait and try again.")
        elif "Illegal header" in error_msg:
            raise HTTPException(status_code=422, detail="OPENROUTER_API_KEY is missing. Open backend/.env and add your key from https://openrouter.ai/keys")
        else:
            raise HTTPException(status_code=500, detail=f"AI analysis failed: {error_msg}")


@router.post("/file", response_model=AnalyzeResponse)
async def analyze_uploaded_file(file: UploadFile = File(...)):
    """Analyze an uploaded source code file."""
    if file.size and file.size > 100000:
        raise HTTPException(status_code=400, detail="File too large. Maximum 100KB.")

    content = await file.read()
    try:
        code = content.decode("utf-8")
    except UnicodeDecodeError:
        raise HTTPException(status_code=400, detail="File must be a UTF-8 encoded text file.")

    if not code.strip():
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    try:
        result = await analyze_code(code, "auto", file.filename)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI analysis failed: {str(e)}")


@router.get("/languages")
async def get_supported_languages():
    """Return list of supported programming languages."""
    return {"languages": SUPPORTED_LANGUAGES}