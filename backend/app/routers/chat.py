from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from ..auth import current_user
from ..chatbot import ask_gemini
from ..database import get_db
from ..models import Task
from ..schemas import ChatIn, ChatOut

router = APIRouter(prefix="/chat", tags=["chat"], dependencies=[Depends(current_user)])


@router.post("", response_model=ChatOut)
def chat(body: ChatIn, db: Session = Depends(get_db)):
    tasks = db.scalars(select(Task).options(selectinload(Task.assignee)).order_by(Task.id)).all()
    return ChatOut(reply=ask_gemini(body.message, list(tasks)))
