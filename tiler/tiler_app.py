from fastapi import FastAPI
from starlette.middleware.cors import CORSMiddleware
from titiler.core.factory import TilerFactory
from titiler.core.errors import DEFAULT_STATUS_CODES, add_exception_handlers

app = FastAPI(title="Custom TiTiler API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # More permissive for testing
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create COG (Cloud Optimized GeoTIFF) endpoint
cog = TilerFactory()
app.include_router(cog.router, prefix="/cog", tags=["Cloud Optimized GeoTIFF"])

# Add TiTiler's exception handlers
add_exception_handlers(app, DEFAULT_STATUS_CODES)

# Add a simple root endpoint
@app.get("/")
async def root():
    return {"message": "TiTiler API is running", "docs": "/docs"}

# Add favicon handler to avoid 404s
@app.get("/favicon.ico")
async def favicon():
    return {"message": "No favicon"}
