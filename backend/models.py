from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text, UniqueConstraint
from sqlalchemy.orm import relationship
from database import Base


def _utcnow():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    login_id = Column(String(50), unique=True, index=True, nullable=False)
    full_name = Column(String(120), nullable=False)
    email = Column(String(150), unique=True, nullable=True)
    role = Column(String(20), nullable=False, default="student")
    hashed_password = Column(String(255), nullable=False)

    branch = Column(String(50), nullable=True)
    cgpa = Column(Float, nullable=True, default=0.0)
    backlogs = Column(Integer, nullable=True, default=0)
    grad_year = Column(Integer, nullable=True, default=2027)
    resume_url = Column(String(500), nullable=True)
    created_at = Column(DateTime(timezone=True), default=_utcnow)

    applications = relationship("Application", back_populates="student", cascade="all, delete-orphan")


class CompanyDrive(Base):
    __tablename__ = "company_drives"

    id = Column(Integer, primary_key=True, index=True)
    company_name = Column(String(150), nullable=False)
    role_title = Column(String(150), nullable=False)
    ctc_lpa = Column(Float, nullable=False)
    location = Column(String(120), nullable=True)
    description = Column(Text, nullable=True)

    min_cgpa = Column(Float, nullable=False, default=0.0)
    allowed_branches = Column(String(250), nullable=False, default="ALL")
    max_backlogs = Column(Integer, nullable=False, default=0)
    eligible_grad_year = Column(Integer, nullable=False, default=2027)
    deadline = Column(String(50), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), default=_utcnow)

    applications = relationship("Application", back_populates="drive", cascade="all, delete-orphan")


class Application(Base):
    __tablename__ = "applications"
    __table_args__ = (UniqueConstraint("student_id", "drive_id", name="uq_student_drive"),)

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    drive_id = Column(Integer, ForeignKey("company_drives.id", ondelete="CASCADE"), nullable=False)
    status = Column(String(40), nullable=False, default="Applied")
    applied_at = Column(DateTime(timezone=True), default=_utcnow)

    student = relationship("User", back_populates="applications")
    drive = relationship("CompanyDrive", back_populates="applications")
