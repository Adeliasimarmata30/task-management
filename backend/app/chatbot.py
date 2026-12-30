from fastapi import HTTPException
from google import genai

from .config import GEMINI_API_KEY, GEMINI_MODEL
from .database import Task


def ask_gemini(message: str, tasks: list[Task]) -> str:
    if not GEMINI_API_KEY:
        raise HTTPException(503, "GEMINI_API_KEY belum diatur di backend/.env")

    task_list = "\n".join(f"- [{'x' if t.done else ' '}] {t.title}" for t in tasks) or "(belum ada task)"
    prompt = (
        "Kamu asisten manajemen tugas. Jawab singkat dalam bahasa pengguna.\n"
        f"Daftar task pengguna:\n{task_list}\n\nPertanyaan: {message}"
    )
    client = genai.Client(api_key=GEMINI_API_KEY)
    response = client.models.generate_content(model=GEMINI_MODEL, contents=prompt)
    return response.text or ""
