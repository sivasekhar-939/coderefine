import os
import re
import httpx
from dotenv import load_dotenv
from typing import List, Optional, Tuple
from models.schemas import GitHubFileInfo

load_dotenv()

GITHUB_TOKEN = os.getenv("GITHUB_TOKEN", "")
GITHUB_API_BASE = "https://api.github.com"

CODE_EXTENSIONS = {
    ".py": "python", ".js": "javascript", ".ts": "typescript",
    ".jsx": "javascript", ".tsx": "typescript", ".java": "java",
    ".c": "c", ".cpp": "c++", ".cs": "c#", ".go": "go",
    ".rs": "rust", ".rb": "ruby", ".php": "php", ".swift": "swift",
    ".kt": "kotlin", ".scala": "scala", ".html": "html",
    ".css": "css", ".sql": "sql", ".sh": "bash", ".r": "r"
}


def get_headers() -> dict:
    headers = {"Accept": "application/vnd.github.v3+json"}
    if GITHUB_TOKEN:
        headers["Authorization"] = f"token {GITHUB_TOKEN}"
    return headers


def parse_github_url(url: str) -> Tuple[Optional[str], Optional[str], Optional[str]]:
    """Parse GitHub URL into (owner, repo, path). Returns (None, None, None) on failure."""
    # Match: https://github.com/owner/repo or https://github.com/owner/repo/blob/branch/path
    patterns = [
        r"github\.com/([^/]+)/([^/]+)/blob/[^/]+/(.+)",  # file URL
        r"github\.com/([^/]+)/([^/]+)/?$",               # repo URL
        r"github\.com/([^/]+)/([^/]+)/tree/[^/]+/?$",    # branch URL
    ]
    for i, pattern in enumerate(patterns):
        match = re.search(pattern, url)
        if match:
            if i == 0:
                return match.group(1), match.group(2), match.group(3)
            else:
                return match.group(1), match.group(2), None
    return None, None, None


async def fetch_file_content(download_url: str) -> str:
    """Fetch raw content of a file from GitHub."""
    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.get(download_url, headers=get_headers())
        response.raise_for_status()
        return response.text


async def list_repo_files(owner: str, repo: str, path: str = "") -> List[GitHubFileInfo]:
    """List code files in a GitHub repo directory."""
    url = f"{GITHUB_API_BASE}/repos/{owner}/{repo}/contents/{path}"

    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.get(url, headers=get_headers())
        response.raise_for_status()
        items = response.json()

    files = []
    for item in items:
        if item["type"] == "file":
            name = item["name"]
            ext = "." + name.rsplit(".", 1)[-1] if "." in name else ""
            if ext in CODE_EXTENSIONS:
                files.append(GitHubFileInfo(
                    name=name,
                    path=item["path"],
                    download_url=item.get("download_url", ""),
                    size=item.get("size", 0),
                    language=CODE_EXTENSIONS.get(ext)
                ))
        # Skip subdirectories for now (limit scope for 24hr sprint)

    return files


async def ingest_github_url(url: str):
    """Main entry: parse URL, list or fetch file(s)."""
    owner, repo, file_path = parse_github_url(url)

    if not owner or not repo:
        raise ValueError("Invalid GitHub URL. Expected format: https://github.com/owner/repo")

    if file_path:
        # Single file — fetch content directly
        raw_url = f"https://raw.githubusercontent.com/{owner}/{repo}/HEAD/{file_path}"
        content = await fetch_file_content(raw_url)
        ext = "." + file_path.rsplit(".", 1)[-1] if "." in file_path else ""
        lang = CODE_EXTENSIONS.get(ext, "unknown")
        return {
            "type": "single_file",
            "content": content,
            "filename": file_path.split("/")[-1],
            "language": lang,
            "repo": f"{owner}/{repo}"
        }
    else:
        # Repo — list files
        files = await list_repo_files(owner, repo)
        return {
            "type": "repo",
            "files": files,
            "repo": f"{owner}/{repo}"
        }
