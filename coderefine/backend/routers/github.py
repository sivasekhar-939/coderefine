from fastapi import APIRouter, HTTPException
from models.schemas import GitHubIngestRequest, GitHubIngestResponse
from services.github_service import ingest_github_url, fetch_file_content

router = APIRouter(prefix="/github", tags=["GitHub"])


@router.post("/ingest", response_model=GitHubIngestResponse)
async def ingest_github_repo(request: GitHubIngestRequest):
    """
    Parse a GitHub repo or file URL and return a list of code files.
    For single files, returns file info. For repos, lists all code files.
    """
    try:
        result = await ingest_github_url(request.github_url)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        error_msg = str(e)
        if "404" in error_msg:
            raise HTTPException(status_code=404, detail="GitHub repo or file not found. Make sure it's public.")
        elif "403" in error_msg:
            raise HTTPException(status_code=403, detail="GitHub rate limit exceeded. Set GITHUB_TOKEN in .env.")
        else:
            raise HTTPException(status_code=502, detail=f"GitHub API error: {error_msg}")

    if result["type"] == "single_file":
        return GitHubIngestResponse(
            success=True,
            repo=result["repo"],
            files=[],
            message=f"Single file detected: {result.get('filename', 'file')}. Use POST /analyze with github_url to review it directly."
        )

    files = result.get("files", [])
    return GitHubIngestResponse(
        success=True,
        repo=result["repo"],
        files=files,
        message=f"Found {len(files)} code file(s) in {result['repo']}"
    )


@router.get("/fetch")
async def fetch_file_from_url(url: str):
    """Fetch raw content from a GitHub raw file URL."""
    if "raw.githubusercontent.com" not in url and "raw.github.com" not in url:
        raise HTTPException(status_code=400, detail="URL must be a GitHub raw file URL.")
    try:
        content = await fetch_file_content(url)
        return {"success": True, "content": content, "length": len(content)}
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Failed to fetch file: {str(e)}")
