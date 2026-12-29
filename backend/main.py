from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from config import get_settings
from supabase import Client

from dependencies.auth import (
    get_current_user,
    get_current_user_client
)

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