from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import Optional

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.workspace import Workspace
from app.models.document import Document

router = APIRouter(prefix="/workspaces", tags=["workspaces"])

class WorkspaceCreate(BaseModel):
    name: str
    description: str = ""
    color: str = "#6366f1"
    icon: str = "folder"

class WorkspaceUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    color: Optional[str] = None

@router.post("/")
async def create_workspace(
    req: WorkspaceCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    ws = Workspace(
        name=req.name,
        description=req.description,
        color=req.color,
        icon=req.icon,
        owner_id=current_user.id
    )
    db.add(ws)
    await db.commit()
    await db.refresh(ws)
    return format_workspace(ws)

@router.get("/")
async def list_workspaces(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(
        select(Workspace).where(Workspace.owner_id == current_user.id).order_by(Workspace.created_at.desc())
    )
    workspaces = result.scalars().all()

    # Get document counts
    output = []
    for ws in workspaces:
        count_result = await db.execute(
            select(Document).where(Document.workspace_id == ws.id)
        )
        docs = count_result.scalars().all()
        ws_dict = format_workspace(ws)
        ws_dict["document_count"] = len(docs)
        output.append(ws_dict)

    return output

@router.get("/{ws_id}")
async def get_workspace(
    ws_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    ws = await get_user_workspace(ws_id, current_user.id, db)
    return format_workspace(ws)

@router.put("/{ws_id}")
async def update_workspace(
    ws_id: int,
    req: WorkspaceUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    ws = await get_user_workspace(ws_id, current_user.id, db)
    if req.name is not None:
        ws.name = req.name
    if req.description is not None:
        ws.description = req.description
    if req.color is not None:
        ws.color = req.color
    await db.commit()
    return format_workspace(ws)

@router.delete("/{ws_id}")
async def delete_workspace(
    ws_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    ws = await get_user_workspace(ws_id, current_user.id, db)
    await db.delete(ws)
    await db.commit()
    return {"message": "Workspace deleted"}

async def get_user_workspace(ws_id: int, user_id: int, db: AsyncSession) -> Workspace:
    result = await db.execute(
        select(Workspace).where(Workspace.id == ws_id, Workspace.owner_id == user_id)
    )
    ws = result.scalar_one_or_none()
    if not ws:
        raise HTTPException(status_code=404, detail="Workspace not found")
    return ws

def format_workspace(ws: Workspace) -> dict:
    return {
        "id": ws.id,
        "name": ws.name,
        "description": ws.description,
        "color": ws.color,
        "icon": ws.icon,
        "created_at": ws.created_at.isoformat(),
        "owner_id": ws.owner_id
    }
