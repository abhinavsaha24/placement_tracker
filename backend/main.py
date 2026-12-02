import os
from contextlib import asynccontextmanager
from typing import List
from fastapi import FastAPI, Depends, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from database import Base, engine, get_db, SessionLocal
from models import User, CompanyDrive, Application
from schemas import (
    LoginRequest,
    StudentRegisterRequest,
    StudentProfileUpdate,
    DriveCreateRequest,
    DriveUpdateRequest,
    ApplicationStatusUpdate,
    DriveOut,
)
from auth import hash_password, verify_password, create_access_token, get_current_user, require_admin

_db_initialized = False


def ensure_db_initialized():
    global _db_initialized
    if _db_initialized:
        return
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        admin_id = os.getenv("ADMIN_ID", "ADMIN001").strip().upper()
        admin_pass = os.getenv("ADMIN_PASSWORD", "admin123")
        existing = db.query(User).filter(User.login_id == admin_id).first()
        if not existing:
            admin = User(
                login_id=admin_id,
                full_name="Placement Administrator",
                email="placement@college.edu",
                role="admin",
                hashed_password=hash_password(admin_pass),
            )
            db.add(admin)
            try:
                db.commit()
            except IntegrityError:
                db.rollback()
    finally:
        db.close()
    _db_initialized = True


@asynccontextmanager
async def lifespan(_app: FastAPI):
    ensure_db_initialized()
    yield


app = FastAPI(title="Placement Tracker API", version="1.1.0", lifespan=lifespan)

origins = [o.strip() for o in os.getenv("FRONTEND_ORIGINS", "http://localhost:5173").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def strip_api_prefix_and_init_db(request: Request, call_next):
    # Support both direct backend URLs (/drives) and unified Vercel rewrites (/api/drives).
    path = request.scope.get("path", "")
    if path == "/api":
        request.scope["path"] = "/"
    elif path.startswith("/api/"):
        request.scope["path"] = path[4:]
    ensure_db_initialized()
    return await call_next(request)


def _clean_optional(val: str | None) -> str | None:
    if val is None:
        return None
    stripped = val.strip()
    return stripped if stripped else None


def _serialize_user(user: User) -> dict:
    return {
        "login_id": user.login_id,
        "full_name": user.full_name,
        "email": user.email,
        "role": user.role,
        "branch": user.branch,
        "cgpa": user.cgpa,
        "backlogs": user.backlogs,
        "grad_year": user.grad_year,
        "resume_url": user.resume_url,
    }


def evaluate_eligibility(student: User, drive: CompanyDrive) -> tuple[bool, list[str]]:
    reasons = []
    if (student.cgpa or 0.0) < drive.min_cgpa:
        reasons.append(f"Minimum CGPA required is {drive.min_cgpa} (yours: {student.cgpa})")
    if (student.backlogs or 0) > drive.max_backlogs:
        reasons.append(f"Max allowed backlogs: {drive.max_backlogs} (yours: {student.backlogs})")
    if drive.eligible_grad_year and student.grad_year != drive.eligible_grad_year:
        reasons.append(f"Batch {drive.eligible_grad_year} only (yours: {student.grad_year})")

    allowed = [b.strip().upper() for b in (drive.allowed_branches or "ALL").split(",") if b.strip()]
    student_branch = (student.branch or "").strip().upper()
    if "ALL" not in allowed and student_branch not in allowed:
        reasons.append(f"Allowed branches: {', '.join(allowed)} (yours: {student.branch})")

    return (len(reasons) == 0), reasons


@app.get("/health")
def health_check(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"status": "ok"}


@app.post("/auth/register")
def register_student(payload: StudentRegisterRequest, db: Session = Depends(get_db)):
    login_id = payload.login_id.strip().upper()
    if db.query(User).filter(User.login_id == login_id).first():
        raise HTTPException(status_code=400, detail="Student ID already registered")

    clean_email = _clean_optional(payload.email)
    if clean_email:
        clean_email = clean_email.lower()
        if db.query(User).filter(User.email == clean_email).first():
            raise HTTPException(status_code=400, detail="Email address already registered")

    student = User(
        login_id=login_id,
        full_name=payload.full_name.strip(),
        email=clean_email,
        role="student",
        hashed_password=hash_password(payload.password),
        branch=payload.branch.strip().upper(),
        cgpa=payload.cgpa,
        backlogs=payload.backlogs,
        grad_year=payload.grad_year,
        resume_url=_clean_optional(payload.resume_url),
    )
    db.add(student)
    db.commit()
    db.refresh(student)

    token = create_access_token({"sub": student.login_id, "role": student.role})
    return {"access_token": token, "user": _serialize_user(student)}


@app.post("/auth/login")
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    login_id = payload.login_id.strip().upper()
    user = db.query(User).filter(User.login_id == login_id).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid ID or password")

    token = create_access_token({"sub": user.login_id, "role": user.role})
    return {"access_token": token, "user": _serialize_user(user)}


@app.get("/me")
def get_profile(current_user: User = Depends(get_current_user)):
    return _serialize_user(current_user)


@app.patch("/me")
def update_profile(
    payload: StudentProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "student":
        raise HTTPException(status_code=403, detail="Only students can update student profile")

    if payload.full_name is not None:
        current_user.full_name = payload.full_name.strip()
    if payload.email is not None:
        clean_email = _clean_optional(payload.email)
        if clean_email:
            clean_email = clean_email.lower()
            existing = db.query(User).filter(User.email == clean_email, User.id != current_user.id).first()
            if existing:
                raise HTTPException(status_code=400, detail="Email address already in use")
        current_user.email = clean_email
    if payload.branch is not None:
        current_user.branch = payload.branch.strip().upper()
    if payload.cgpa is not None:
        current_user.cgpa = payload.cgpa
    if payload.backlogs is not None:
        current_user.backlogs = payload.backlogs
    if payload.grad_year is not None:
        current_user.grad_year = payload.grad_year
    if payload.resume_url is not None:
        current_user.resume_url = _clean_optional(payload.resume_url)

    db.commit()
    db.refresh(current_user)
    return _serialize_user(current_user)


@app.get("/drives", response_model=List[DriveOut])
def list_drives(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    drives = db.query(CompanyDrive).order_by(CompanyDrive.created_at.desc()).all()

    counts_rows = (
        db.query(Application.drive_id, func.count(Application.id))
        .group_by(Application.drive_id)
        .all()
    )
    count_map = {drive_id: count for drive_id, count in counts_rows}

    app_map = {}
    if current_user.role == "student":
        apps = db.query(Application).filter(Application.student_id == current_user.id).all()
        app_map = {a.drive_id: a.status for a in apps}

    result = []
    for d in drives:
        if current_user.role == "student":
            eligible, reasons = evaluate_eligibility(current_user, d)
        else:
            eligible, reasons = True, []

        result.append(
            DriveOut(
                id=d.id,
                company_name=d.company_name,
                role_title=d.role_title,
                ctc_lpa=d.ctc_lpa,
                location=d.location,
                description=d.description,
                min_cgpa=d.min_cgpa,
                allowed_branches=d.allowed_branches,
                max_backlogs=d.max_backlogs,
                eligible_grad_year=d.eligible_grad_year,
                deadline=d.deadline,
                is_active=d.is_active,
                is_eligible=eligible,
                ineligibility_reasons=reasons,
                applied_status=app_map.get(d.id),
                applicant_count=count_map.get(d.id, 0),
            )
        )
    return result


@app.post("/drives")
def create_drive(
    payload: DriveCreateRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    drive = CompanyDrive(
        company_name=payload.company_name.strip(),
        role_title=payload.role_title.strip(),
        ctc_lpa=payload.ctc_lpa,
        location=_clean_optional(payload.location) or "Remote / Pan-India",
        description=_clean_optional(payload.description) or "",
        min_cgpa=payload.min_cgpa,
        allowed_branches=payload.allowed_branches.strip().upper() or "ALL",
        max_backlogs=payload.max_backlogs,
        eligible_grad_year=payload.eligible_grad_year,
        deadline=_clean_optional(payload.deadline),
    )
    db.add(drive)
    db.commit()
    db.refresh(drive)
    return {"message": "Company drive added", "drive_id": drive.id}


@app.patch("/drives/{drive_id}")
def update_drive(
    drive_id: int,
    payload: DriveUpdateRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    drive = db.query(CompanyDrive).filter(CompanyDrive.id == drive_id).first()
    if not drive:
        raise HTTPException(status_code=404, detail="Drive not found")

    if payload.company_name is not None:
        drive.company_name = payload.company_name.strip()
    if payload.role_title is not None:
        drive.role_title = payload.role_title.strip()
    if payload.ctc_lpa is not None:
        drive.ctc_lpa = payload.ctc_lpa
    if payload.location is not None:
        drive.location = _clean_optional(payload.location)
    if payload.description is not None:
        drive.description = _clean_optional(payload.description) or ""
    if payload.min_cgpa is not None:
        drive.min_cgpa = payload.min_cgpa
    if payload.allowed_branches is not None:
        drive.allowed_branches = payload.allowed_branches.strip().upper() or "ALL"
    if payload.max_backlogs is not None:
        drive.max_backlogs = payload.max_backlogs
    if payload.eligible_grad_year is not None:
        drive.eligible_grad_year = payload.eligible_grad_year
    if payload.deadline is not None:
        drive.deadline = _clean_optional(payload.deadline)
    if payload.is_active is not None:
        drive.is_active = payload.is_active

    db.commit()
    return {"message": "Drive updated"}


@app.delete("/drives/{drive_id}")
def delete_drive(drive_id: int, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    drive = db.query(CompanyDrive).filter(CompanyDrive.id == drive_id).first()
    if not drive:
        raise HTTPException(status_code=404, detail="Drive not found")
    db.delete(drive)
    db.commit()
    return {"message": "Drive deleted"}


@app.post("/drives/{drive_id}/apply")
def apply_to_drive(
    drive_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "student":
        raise HTTPException(status_code=403, detail="Only students can apply")

    drive = db.query(CompanyDrive).filter(CompanyDrive.id == drive_id).first()
    if not drive or not drive.is_active:
        raise HTTPException(status_code=404, detail="Drive not found or closed")

    eligible, reasons = evaluate_eligibility(current_user, drive)
    if not eligible:
        raise HTTPException(status_code=400, detail=f"Not eligible: {'; '.join(reasons)}")

    existing = (
        db.query(Application)
        .filter(Application.student_id == current_user.id, Application.drive_id == drive_id)
        .first()
    )
    if existing:
        raise HTTPException(status_code=400, detail="Already applied to this drive")

    application = Application(student_id=current_user.id, drive_id=drive_id, status="Applied")
    db.add(application)
    db.commit()
    return {"message": "Application submitted"}


@app.get("/admin/applications")
def list_all_applications(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    apps = (
        db.query(Application)
        .options(joinedload(Application.student), joinedload(Application.drive))
        .order_by(Application.applied_at.desc())
        .all()
    )
    return [
        {
            "application_id": a.id,
            "drive_id": a.drive_id,
            "student_id": a.student.login_id,
            "student_name": a.student.full_name,
            "email": a.student.email,
            "branch": a.student.branch,
            "cgpa": a.student.cgpa,
            "backlogs": a.student.backlogs,
            "grad_year": a.student.grad_year,
            "resume_url": a.student.resume_url,
            "company_name": a.drive.company_name,
            "role_title": a.drive.role_title,
            "ctc_lpa": a.drive.ctc_lpa,
            "status": a.status,
            "applied_at": a.applied_at.isoformat(),
        }
        for a in apps
    ]


@app.patch("/admin/applications/{application_id}")
def update_application_status(
    application_id: int,
    payload: ApplicationStatusUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    app_row = db.query(Application).filter(Application.id == application_id).first()
    if not app_row:
        raise HTTPException(status_code=404, detail="Application not found")
    app_row.status = payload.status
    db.commit()
    return {"message": "Status updated"}
