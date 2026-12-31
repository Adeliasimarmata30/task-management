import json
from datetime import date

from fastapi import HTTPException
from google import genai
from google.genai import types

from .config import GEMINI_API_KEY, GEMINI_MODEL
from .models import Task

STATUS_LABEL = {"todo": "Todo", "in_progress": "In Progress", "done": "Done"}

SYSTEM_PROMPT = """Kamu asisten aplikasi Task Management.
Jawab hanya berdasarkan data task yang diberikan. Jika data tidak ada, katakan tidak ditemukan.
Status "Done" berarti selesai; "Todo" dan "In Progress" berarti belum selesai.
Jawab singkat dan jelas dalam bahasa yang dipakai pengguna."""


def tasks_to_json(tasks: list[Task]) -> str:
    return json.dumps(
        [
            {
                "judul": t.title,
                "deskripsi": t.description,
                "status": STATUS_LABEL.get(t.status, t.status),
                "deadline": t.deadline.isoformat() if t.deadline else None,
                "assignee": t.assignee.name if t.assignee else None,
            }
            for t in tasks
        ],
        ensure_ascii=False,
    )


def ask_gemini(message: str, tasks: list[Task]) -> str:
    if not GEMINI_API_KEY:
        raise HTTPException(503, "GEMINI_API_KEY belum diatur")

    prompt = f"Tanggal hari ini: {date.today().isoformat()}\nData task:\n{tasks_to_json(tasks)}\n\nPertanyaan: {message}"
    try:
        client = genai.Client(api_key=GEMINI_API_KEY)
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(system_instruction=SYSTEM_PROMPT),
        )
    except Exception as e:
        raise HTTPException(502, f"Gagal menghubungi Gemini: {e}")
    return response.text or ""
