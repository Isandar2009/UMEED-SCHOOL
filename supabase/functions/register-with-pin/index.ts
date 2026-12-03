import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

const jsonResponse = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });

const allowedRoles = ['student', 'teacher', 'teacher_assistant'];
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const hmacSha256 = async (value: string, secret: string) => {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const digest = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
};

Deno.serve(async request => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return jsonResponse({ error: 'Method not allowed.' }, 405);

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse({ error: 'Registration is not configured.' }, 500);
    }

    const length = Number(request.headers.get('content-length') || 0);
    if (length > 16 * 1024) return jsonResponse({ error: 'Registration details are too large.' }, 413);
    let body: Record<string, unknown>;
    try {
      const parsed = await request.json();
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return jsonResponse({ error: 'Invalid registration details.' }, 400);
      }
      body = parsed as Record<string, unknown>;
    } catch {
      return jsonResponse({ error: 'Invalid registration details.' }, 400);
    }

    const role = typeof body.role === 'string' ? body.role : '';
    const pin = typeof body.pin === 'string' ? body.pin : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const fullName = typeof body.full_name === 'string' ? body.full_name.trim() : '';
    const deviceId = typeof body.device_id === 'string' ? body.device_id : '';

    if (!allowedRoles.includes(role) || !/^\d{6}$/.test(pin) || !uuidPattern.test(deviceId)) {
      return jsonResponse({ error: 'Invalid registration details.' }, 400);
    }
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      fullName.length < 2 || fullName.length > 100 || /[\u0000-\u001f\u007f]/.test(fullName)) {
      return jsonResponse({ error: 'Invalid registration details.' }, 400);
    }

    const service = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const originIp = (request.headers.get('cf-connecting-ip')
      || request.headers.get('x-real-ip')
      || request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim()
      || 'unknown').trim().slice(0, 128);
    const ipHash = await hmacSha256(originIp, serviceRoleKey);
    const deviceHash = await hmacSha256(deviceId, serviceRoleKey);
    const { data: pinResult, error: pinError } = await service.rpc('verify_registration_pin', {
      p_role: role,
      p_pin: pin,
      p_ip_hash: ipHash,
      p_device_hash: deviceHash,
      p_email: email
    });
    if (pinError) {
      console.error('Registration PIN verification failed:', pinError.message);
      return jsonResponse({ error: 'Registration could not be completed. Try again later.' }, 500);
    }
    if (pinResult === 'rate_limited') {
      return jsonResponse({ error: 'Too many attempts. Try again in 15 minutes.' }, 429);
    }
    if (typeof pinResult !== 'string' || !pinResult.startsWith('ticket:')) {
      return jsonResponse({ error: 'Registration could not be completed. Check your details and try again.' }, 400);
    }
    const registrationTicket = pinResult.slice('ticket:'.length);

    return jsonResponse({ success: true, registration_ticket: registrationTicket });
  } catch (error) {
    console.error('PIN registration failed:', error);
    return jsonResponse({ error: 'Registration could not be completed. Try again later.' }, 500);
  }
});
