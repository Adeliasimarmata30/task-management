from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from ..auth import current_user
from ..database import get_db
from ..models import Task, User
from ..schemas import Status, StatusIn, TaskIn, TaskOut

router = APIRouter(prefix="/tasks", tags=["tasks"], dependencies=[Depends(current_user)])


def get_task_or_404(task_id: int, db: Session) -> Task:
    task = db.get(Task, task_id)
    if not task:
        raise HTTPException(404, "Task tidak ditemukan")
    return task


def check_assignee(assignee_id: int | None, db: Session) -> None:
    if assignee_id is not None and not db.get(User, assignee_id):
        raise HTTPException(400, "Assignee tidak ditemukan")


@router.get("", response_model=list[TaskOut])
def list_tasks(status: Status | None = None, assignee_id: int | None = None, db: Session = Depends(get_db)):
    query = select(Task).options(selectinload(Task.assignee)).order_by(Task.deadline.asc().nulls_last(), Task.id)
    if status:
        query = query.where(Task.status == status)
    if assignee_id:
        query = query.where(Task.assignee_id == assignee_id)
    return db.scalars(query).all()


@router.get("/{task_id}", response_model=TaskOut)
def get_task(task_id: int, db: Session = Depends(get_db)):
    return get_task_or_404(task_id, db)


@router.post("", response_model=TaskOut, status_code=201)
def create_task(body: TaskIn, db: Session = Depends(get_db)):
    check_assignee(body.assignee_id, db)
    task = Task(**body.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


@router.put("/{task_id}", response_model=TaskOut)
def update_task(task_id: int, body: TaskIn, db: Session = Depends(get_db)):
    task = get_task_or_404(task_id, db)
    check_assignee(body.assignee_id, db)
    for key, value in body.model_dump().items():
        setattr(task, key, value)
    db.commit()
    db.refresh(task)
    return task


@router.patch("/{task_id}/status", response_model=TaskOut)
def update_status(task_id: int, body: StatusIn, db: Session = Depends(get_db)):
    task = get_task_or_404(task_id, db)
    task.status = body.status
    db.commit()
    db.refresh(task)
    return task


@router.delete("/{task_id}", status_code=204)
def delete_task(task_id: int, db: Session = Depends(get_db)):
    db.delete(get_task_or_404(task_id, db))
    db.commit()
