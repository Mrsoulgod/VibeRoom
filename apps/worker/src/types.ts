export interface Env {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  SUPABASE_ANON_KEY?: string;
  TURNSTILE_SECRET_KEY: string;
  CSRF_HMAC_SECRET: string;
  ALLOWED_ORIGINS: string;
  COOKIE_DOMAIN: string;
  ENVIRONMENT?: string;
  AI_RECAP_API_KEY?: string;
  AI_RECAP_MODEL?: string;
  WHITEBOARD_ROOM: DurableObjectNamespace;
  SESSION_PRESENCE: DurableObjectNamespace;
  RATE_LIMITER: DurableObjectNamespace;
}

export interface AuthedUser {
  id: string;
  email?: string;
  role: string;
}

export interface VerifiedApiToken {
  id: string;
  userId: string;
  sessionId: string;
  scopes: string[];
}
