"""Version 1 API router aggregating domain endpoint routers."""

from fastapi import APIRouter

from app.api.v1.endpoints import (
    academic_monitor,
    assessments,
    auth,
    faculty,
    health,
    knowledge_graph,
    learning_analytics,
    lgf,
    mentor,
    students,
)

api_router = APIRouter()
api_router.include_router(health.router, tags=["Health"])
api_router.include_router(auth.router, tags=["Authentication"])
api_router.include_router(students.router, tags=["Students"])
api_router.include_router(assessments.router, tags=["Assessments"])
api_router.include_router(lgf.router, tags=["Learning Gap Fingerprint"])
api_router.include_router(knowledge_graph.router, tags=["Knowledge Graph"])
api_router.include_router(mentor.router, tags=["AI Faculty Mentor"])
api_router.include_router(academic_monitor.router, tags=["Academic Monitor"])
api_router.include_router(learning_analytics.router, tags=["Learning Analytics"])
api_router.include_router(faculty.router, tags=["Faculty Intelligence"])
