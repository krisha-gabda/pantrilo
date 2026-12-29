from supabase import create_client, Client
from config import get_settings

settings = get_settings()


def get_supabase_client() -> Client:
    """
    Creates a Supabase client using the application's
    publishable key.
    """
    return create_client(
        settings.SUPABASE_URL,
        settings.SUPABASE_KEY
    )


def get_authenticated_client(access_token: str) -> Client:
    """
    Creates a Supabase client authenticated as the
    current user, allowing RLS to identify them.
    """
    client = get_supabase_client()
    client.postgrest.auth(access_token)

    return client