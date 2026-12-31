import json
import re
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
Jawab singkat dan jelas dalam bahasa yang dipakai pengguna.
Tulis dalam teks biasa tanpa format markdown: jangan pakai tanda bintang, pagar, atau backtick.
Untuk daftar, tulis satu task per baris diawali tanda "- ".
Tulis tanggal dalam format Indonesia, misalnya 18 Februari 2027."""


def clean_reply(text: str) -> str:
    text = re.sub(r"\*\*(.+?)\*\*|__(.+?)__", lambda m: m.group(1) or m.group(2), text)
    text = re.sub(r"^\s*[*•]\s+", "- ", text, flags=re.M)
    text = re.sub(r"^#+\s*", "", text, flags=re.M)
    return text.replace("`", "").replace("*", "").strip()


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
    return clean_reply(response.text or "")
