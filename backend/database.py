import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy.pool import NullPool

load_dotenv()

IS_VERCEL = bool(os.getenv("VERCEL"))
DEFAULT_SQLITE_URL = (
    "sqlite:////tmp/placement_tracker.db"
    if IS_VERCEL
    else "sqlite:///./placement_tracker.db"
)
raw_url = (os.getenv("DATABASE_URL") or "").strip().strip('"').strip("'")


def _is_placeholder_url(url: str) -> bool:
    lowered = url.lower()
    return (
        "your-host" in lowered
        or "your_neon" in lowered
        or "example.com" in lowered
    )


def _normalize_db_url(url: str) -> str:
    if not url or _is_placeholder_url(url):
        if url and _is_placeholder_url(url):
            print(
                "[database.py] Warning: Placeholder DATABASE_URL detected. "
                f"Falling back to SQLite ({DEFAULT_SQLITE_URL})."
            )
        return DEFAULT_SQLITE_URL
    if url.startswith("postgres://"):
        return url.replace("postgres://", "postgresql+psycopg://", 1)
    if url.startswith("postgresql://") and "+psycopg" not in url:
        return url.replace("postgresql://", "postgresql+psycopg://", 1)
    return url


DATABASE_URL = _normalize_db_url(raw_url)
is_sqlite = DATABASE_URL.startswith("sqlite")
connect_args = {"check_same_thread": False} if is_sqlite else {}

engine_kwargs = {
    "connect_args": connect_args,
}

if IS_VERCEL and not is_sqlite:
    # Avoid holding open connection pools across frozen serverless containers.
    engine_kwargs["poolclass"] = NullPool
else:
    engine_kwargs["pool_pre_ping"] = True

engine = create_engine(DATABASE_URL, **engine_kwargs)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
