"""Version 1 API router aggregating domain endpoint routers."""

from fastapi import APIRouter

from app.api.v1.endpoints import assessments, auth, health, knowledge_graph, lgf, students

api_router = APIRouter()
api_router.include_router(health.router, tags=["Health"])
api_router.include_router(auth.router, tags=["Authentication"])
api_router.include_router(students.router, tags=["Students"])
api_router.include_router(assessments.router, tags=["Assessments"])
api_router.include_router(lgf.router, tags=["Learning Gap Fingerprint"])
api_router.include_router(knowledge_graph.router, tags=["Knowledge Graph"])
