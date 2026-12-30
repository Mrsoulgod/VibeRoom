import '@supabase/functions-js/edge-runtime.d.ts';
import { withSupabase } from '@supabase/server';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface RecapPayload {
  sessionTitle?: string;
  ideaOneLiner?: string;
  stackTags?: string[];
  prompts?: string[];
}

export default {
  fetch: withSupabase({ auth: 'user' }, async (req, ctx) => {
    if (req.method === 'OPTIONS') {
      return new Response('ok', { headers: corsHeaders });
    }

    const email = ctx.userClaims?.email ?? 'builder';
    let body: RecapPayload = {};
    try {
      if (req.method === 'POST') {
        body = (await req.json()) as RecapPayload;
      }
    } catch {
      body = {};
    }

    const title = (body.sessionTitle || 'Live VibeRoom Session').slice(0, 120);
    const idea = (body.ideaOneLiner || 'Shipping an AI-assisted build with the community.').slice(0, 240);
    const stack = Array.isArray(body.stackTags) ? body.stackTags.slice(0, 6).join(', ') : 'React, Supabase';
    const promptCount = Array.isArray(body.prompts) ? body.prompts.length : 0;

    return Response.json(
      {
        ok: true,
        requestedBy: email,
        recap: `${title} (${stack}): ${idea} — ${promptCount} prompt checkpoint(s) logged.`,
        generatedAt: new Date().toISOString(),
      },
      { headers: corsHeaders }
    );
  }),
};
