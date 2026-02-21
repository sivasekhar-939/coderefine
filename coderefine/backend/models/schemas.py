from pydantic import BaseModel
from typing import Optional, List


class AnalyzeRequest(BaseModel):
    code: str
    language: Optional[str] = "auto"
    github_url: Optional[str] = None
    filename: Optional[str] = None


class Issue(BaseModel):
    type: str          # bug | security | performance | style
    severity: str      # critical | high | medium | low
    line: Optional[int] = None
    title: str
    description: str
    suggestion: str


class AnalyzeResponse(BaseModel):
    success: bool
    language: str
    score: int
    summary: str
    issues: List[Issue]
    refactored_code: str
    total_issues: int
    session_id: str


class GitHubIngestRequest(BaseModel):
    github_url: str


class GitHubFileInfo(BaseModel):
    name: str
    path: str
    download_url: str
    size: int
    language: Optional[str] = None


class GitHubIngestResponse(BaseModel):
    success: bool
    repo: str
    files: List[GitHubFileInfo]
    message: str


class LanguageResponse(BaseModel):
    languages: List[str]


class ErrorResponse(BaseModel):
    success: bool = False
    error: str
    detail: Optional[str] = None
