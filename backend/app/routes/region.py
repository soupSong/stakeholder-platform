from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Region, AuditLog
from app.schemas import RegionCreate, RegionUpdate, RegionResponse, AuditLogResponse
from app.utils import log_create, log_update, log_action
from uuid import UUID

router = APIRouter(prefix="/regions", tags=["Regions"])

@router.post("/", response_model=RegionResponse, status_code=201)
def create_region(region: RegionCreate, db: Session = Depends(get_db)):
    existing = db.query(Region).filter(
        (Region.name == region.name) | (Region.code == region.code)
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Region with this name or code already exists")

    new_region = Region(name=region.name, code=region.code)
    db.add(new_region)
    db.flush()
    log_create(db, "region", new_region.id, {
        "name": region.name,
        "code": region.code
    })
    db.commit()
    db.refresh(new_region)
    return new_region

@router.get("/", response_model=list[RegionResponse])
def get_all_regions(include_archived: bool = False, db: Session = Depends(get_db)):
    query = db.query(Region)
    if not include_archived:
        query = query.filter(Region.is_archived == False)
    return query.all()

@router.get("/code/{code}", response_model=RegionResponse)
def get_region_by_code(code: str, db: Session = Depends(get_db)):
    region = db.query(Region).filter(Region.code == code).first()
    if not region:
        raise HTTPException(status_code=404, detail="Region not found")
    return region

@router.get("/{region_id}", response_model=RegionResponse)
def get_region(region_id: UUID, db: Session = Depends(get_db)):
    region = db.query(Region).filter(Region.id == region_id).first()
    if not region:
        raise HTTPException(status_code=404, detail="Region not found")
    return region

@router.get("/{region_id}/history", response_model=list[AuditLogResponse])
def get_region_history(region_id: UUID, db: Session = Depends(get_db)):
    return db.query(AuditLog).filter(
        AuditLog.entity_type == "region",
        AuditLog.entity_id == region_id
    ).order_by(AuditLog.changed_at).all()

@router.put("/{region_id}", response_model=RegionResponse)
def update_region(region_id: UUID, region_data: RegionUpdate, db: Session = Depends(get_db)):
    region = db.query(Region).filter(Region.id == region_id).first()
    if not region:
        raise HTTPException(status_code=404, detail="Region not found")

    if region_data.name is not None:
        log_update(db, "region", region.id, "name", region.name, region_data.name)
        region.name = region_data.name
    if region_data.code is not None:
        log_update(db, "region", region.id, "code", region.code, region_data.code)
        region.code = region_data.code

    db.commit()
    db.refresh(region)
    return region

@router.patch("/{region_id}/archive", response_model=RegionResponse)
def archive_region(region_id: UUID, db: Session = Depends(get_db)):
    region = db.query(Region).filter(Region.id == region_id).first()
    if not region:
        raise HTTPException(status_code=404, detail="Region not found")

    region.is_archived = True
    log_action(db, "region", region.id, "archive")
    db.commit()
    db.refresh(region)
    return region

@router.patch("/{region_id}/restore", response_model=RegionResponse)
def restore_region(region_id: UUID, db: Session = Depends(get_db)):
    region = db.query(Region).filter(Region.id == region_id).first()
    if not region:
        raise HTTPException(status_code=404, detail="Region not found")

    region.is_archived = False
    log_action(db, "region", region.id, "restore")
    db.commit()
    db.refresh(region)
    return region

@router.delete("/{region_id}", status_code=204)
def delete_region(region_id: UUID, db: Session = Depends(get_db)):
    region = db.query(Region).filter(Region.id == region_id).first()
    if not region:
        raise HTTPException(status_code=404, detail="Region not found")

    log_action(db, "region", region.id, "delete")
    db.delete(region)
    db.commit()
    return None