from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from .auth import create_token, current_user, hash_password, verify_password
from .chatbot import ask_gemini
from .config import FRONTEND_ORIGIN
from .database import Base, Task, User, engine, get_db

Base.metadata.create_all(engine)

app = FastAPI(title="Task Management API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN],
    allow_methods=["*"],
    allow_headers=["*"],
)


class Credentials(BaseModel):
    email: str
    password: str


class TaskIn(BaseModel):
    title: str


class TaskUpdate(BaseModel):
    title: str | None = None
    done: bool | None = None


class TaskOut(BaseModel):
    id: int
    title: str
    done: bool


class ChatIn(BaseModel):
    message: str


@app.post("/auth/register")
def register(body: Credentials, db: Session = Depends(get_db)):
    if db.scalar(select(User).where(User.email == body.email)):
        raise HTTPException(400, "Email sudah terdaftar")
    user = User(email=body.email, password_hash=hash_password(body.password))
    db.add(user)
    db.commit()
    return {"access_token": create_token(user.id)}


@app.post("/auth/login")
def login(body: Credentials, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == body.email))
    if not user or not verify_password(body.password, user.password_hash):
        raise HTTPException(401, "Email atau password salah")
    return {"access_token": create_token(user.id)}


def get_own_task(task_id: int, user: User, db: Session) -> Task:
    task = db.get(Task, task_id)
    if not task or task.user_id != user.id:
        raise HTTPException(404, "Task tidak ditemukan")
    return task


@app.get("/tasks", response_model=list[TaskOut])
def list_tasks(user: User = Depends(current_user), db: Session = Depends(get_db)):
    return db.scalars(select(Task).where(Task.user_id == user.id).order_by(Task.id)).all()


@app.post("/tasks", response_model=TaskOut)
def create_task(body: TaskIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    task = Task(title=body.title, user_id=user.id)
    db.add(task)
    db.commit()
    return task


@app.patch("/tasks/{task_id}", response_model=TaskOut)
def update_task(
    task_id: int, body: TaskUpdate, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    task = get_own_task(task_id, user, db)
    for key, value in body.model_dump(exclude_none=True).items():
        setattr(task, key, value)
    db.commit()
    return task


@app.delete("/tasks/{task_id}")
def delete_task(task_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    db.delete(get_own_task(task_id, user, db))
    db.commit()
    return {"ok": True}


@app.post("/chat")
def chat(body: ChatIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    tasks = db.scalars(select(Task).where(Task.user_id == user.id)).all()
    return {"reply": ask_gemini(body.message, list(tasks))}
