from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import get_settings

app = FastAPI(title='Pantrilo')

app.add_middleware(
    CORSMiddleware,
    get_settings().ALLOWED_ORIGINS,
    allow_credentials = True,
    allow_methods = ['*'],
    allow_headers = ['*'],
)

@app.get('/')
async def root():
    return { 'status': 'ok' }