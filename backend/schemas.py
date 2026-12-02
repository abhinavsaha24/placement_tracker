from typing import Optional, List, Literal
from pydantic import BaseModel, Field, ConfigDict


ApplicationStatus = Literal["Applied", "Shortlisted", "Interview", "Selected", "Rejected"]


class LoginRequest(BaseModel):
    login_id: str = Field(..., min_length=2)
    password: str = Field(..., min_length=4)


class StudentRegisterRequest(BaseModel):
    login_id: str = Field(..., min_length=3)
    full_name: str = Field(..., min_length=2)
    email: Optional[str] = None
    password: str = Field(..., min_length=4)
    branch: str = Field(..., min_length=2)
    cgpa: float = Field(..., ge=0.0, le=10.0)
    backlogs: int = Field(0, ge=0)
    grad_year: int = Field(2027, ge=2020, le=2035)
    resume_url: Optional[str] = None


class StudentProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=2)
    email: Optional[str] = None
    branch: Optional[str] = Field(None, min_length=2)
    cgpa: Optional[float] = Field(None, ge=0.0, le=10.0)
    backlogs: Optional[int] = Field(None, ge=0)
    grad_year: Optional[int] = Field(None, ge=2020, le=2035)
    resume_url: Optional[str] = None


class DriveCreateRequest(BaseModel):
    company_name: str = Field(..., min_length=1)
    role_title: str = Field(..., min_length=1)
    ctc_lpa: float = Field(..., ge=0.0)
    location: Optional[str] = "Remote / Pan-India"
    description: Optional[str] = ""
    min_cgpa: float = Field(0.0, ge=0.0, le=10.0)
    allowed_branches: str = "ALL"
    max_backlogs: int = Field(0, ge=0)
    eligible_grad_year: int = Field(2027, ge=2020, le=2035)
    deadline: Optional[str] = None


class DriveUpdateRequest(BaseModel):
    company_name: Optional[str] = Field(None, min_length=1)
    role_title: Optional[str] = Field(None, min_length=1)
    ctc_lpa: Optional[float] = Field(None, ge=0.0)
    location: Optional[str] = None
    description: Optional[str] = None
    min_cgpa: Optional[float] = Field(None, ge=0.0, le=10.0)
    allowed_branches: Optional[str] = None
    max_backlogs: Optional[int] = Field(None, ge=0)
    eligible_grad_year: Optional[int] = Field(None, ge=2020, le=2035)
    deadline: Optional[str] = None
    is_active: Optional[bool] = None


class ApplicationStatusUpdate(BaseModel):
    status: ApplicationStatus


class DriveOut(BaseModel):
    id: int
    company_name: str
    role_title: str
    ctc_lpa: float
    location: Optional[str]
    description: Optional[str]
    min_cgpa: float
    allowed_branches: str
    max_backlogs: int
    eligible_grad_year: int
    deadline: Optional[str]
    is_active: bool
    is_eligible: bool = True
    ineligibility_reasons: List[str] = []
    applied_status: Optional[str] = None
    applicant_count: int = 0

    model_config = ConfigDict(from_attributes=True)
