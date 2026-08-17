"""
Role: Application factory.
Description: Builds the FastAPI application and wires settings, the
session factory, CORS, the validation error shape, and the routers. The
legacy API returned 400 for invalid bodies, so validation errors are
mapped from FastAPI's default 422 to 400.
Author: Bor
"""

from fastapi import Depends
from fastapi import FastAPI
from fastapi import HTTPException
from fastapi import Request
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session
from sqlalchemy.orm import sessionmaker

from app.api import auth
from app.api import bulk
from app.api import exports
from app.api import markers
from app.api import users
from app.api.deps import get_db
from app.core.logger import get_logger
from app.core.settings import Settings
from app.core.settings import get_settings
from app.db.base import build_engine
from app.db.models import User

log = get_logger(__name__)


def create_app(settings: Settings) -> FastAPI:
    application = FastAPI(title="Mapping backend", docs_url=None, redoc_url=None)
    engine = build_engine(settings.database_url)
    application.state.settings = settings
    application.state.engine = engine
    application.state.session_factory = sessionmaker(
        bind=engine, expire_on_commit=False
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @application.exception_handler(RequestValidationError)
    async def validation_error_as_bad_request(
        request: Request, error: RequestValidationError
    ) -> JSONResponse:
        return JSONResponse(
            status_code=400, content={"detail": jsonable_encoder(error.errors())}
        )

    @application.get("/health")
    def health(db: Session = Depends(get_db)) -> dict[str, str]:
        try:
            db.execute(select(User.id).limit(1))
        except SQLAlchemyError as error:
            log.error("database readiness check failed: %s", error)
            raise HTTPException(
                status_code=503,
                detail="Database is unavailable or the application schema is missing",
            ) from error
        return {"status": "ok"}

    application.include_router(auth.router)
    application.include_router(users.router)
    application.include_router(markers.router)
    application.include_router(bulk.router)
    application.include_router(exports.router)
    log.info("application ready with %s CORS origins", len(settings.cors_origins))
    return application


def build_production_app() -> FastAPI:
    return create_app(get_settings())
