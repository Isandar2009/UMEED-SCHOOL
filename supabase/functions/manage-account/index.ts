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

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const validEmail = (email: string) =>
  email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validFullName = (name: string) =>
  name.length >= 2 && name.length <= 100 && !/[\u0000-\u001f\u007f]/.test(name);

Deno.serve(async request => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const authorization = request.headers.get('Authorization');
    if (!supabaseUrl || !anonKey || !serviceRoleKey || !authorization) {
      return jsonResponse({ error: 'Account administration is not configured.' }, 500);
    }

    const caller = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const { data: { user }, error: authError } = await caller.auth.getUser();
    if (authError || !user) return jsonResponse({ error: 'Authentication required.' }, 401);

    const service = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const { data: callerProfile, error: profileError } = await service
      .from('profiles')
      .select('role,is_active,assigned_teacher_id')
      .eq('id', user.id)
      .single();
    if (profileError || callerProfile?.role !== 'admin' || callerProfile?.assigned_teacher_id ||
      callerProfile?.is_active !== true) {
      return jsonResponse({ error: 'Manager access required.' }, 403);
    }

    const length = Number(request.headers.get('content-length') || 0);
    if (length > 32 * 1024) return jsonResponse({ error: 'Request is too large.' }, 413);
    let body: Record<string, unknown>;
    try {
      const parsed = await request.json();
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return jsonResponse({ error: 'Invalid account operation.' }, 400);
      }
      body = parsed as Record<string, unknown>;
    } catch {
      return jsonResponse({ error: 'Invalid account operation.' }, 400);
    }
    const action = body.action;
    const validRoles = ['admin', 'teacher_assistant', 'teacher', 'student'];

    if (action === 'get-registration-pins') {
      const { data: configuredPins, error } = await service
        .from('registration_pins')
        .select('role,expires_at,successful_uses');
      if (error) return jsonResponse({ error: `Could not load registration PIN settings: ${error.message}` }, 500);
      return jsonResponse({
        pins: ['student', 'teacher', 'teacher_assistant'].map(role => ({
          role,
          configured: (configuredPins || []).some(pin =>
            pin.role === role && new Date(pin.expires_at).getTime() > Date.now() && pin.successful_uses < 100
          )
        }))
      });
    }

    if (action === 'set-registration-pin') {
      const role = typeof body.role === 'string' ? body.role : '';
      const pin = typeof body.pin === 'string' ? body.pin : '';
      if (!['student', 'teacher', 'teacher_assistant'].includes(role) || !/^\d{6}$/.test(pin)) {
        return jsonResponse({ error: 'Choose a supported role and enter a six-digit PIN.' }, 400);
      }
      const { error } = await service.rpc('set_registration_pin', {
        p_role: role,
        p_pin: pin,
        p_manager_id: user.id
      });
      if (error) return jsonResponse({ error: `Could not save registration PIN: ${error.message}` }, 500);
      return jsonResponse({ success: true });
    }

    if (action === 'invite') {
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const fullName = typeof body.full_name === 'string' ? body.full_name.trim() : '';
      const role = typeof body.role === 'string' ? body.role : '';
      if (!validEmail(email) || !validFullName(fullName) ||
        !validRoles.includes(role)) {
        return jsonResponse({ error: 'A valid name, email, and role are required.' }, 400);
      }
      const storedRole = role;
      const { data, error } = await service.auth.admin.inviteUserByEmail(email, {
        data: { full_name: fullName, role: storedRole, assigned_teacher_id: null },
        redirectTo: `${Deno.env.get('SITE_URL') || request.headers.get('origin') || ''}/accept-invite`
      });
      if (error) return jsonResponse({ error: error.message }, 400);
      if (data.user) {
        const { error: updateError } = await service
          .from('profiles')
          .update({ full_name: fullName, role: storedRole, assigned_teacher_id: null, is_active: true })
          .eq('id', data.user.id);
        if (updateError) return jsonResponse({ error: `Invitation created but profile update failed: ${updateError.message}` }, 500);
      }
      return jsonResponse({ success: true });
    }

    if (action !== 'update' && action !== 'set-active' && action !== 'delete') {
      return jsonResponse({ error: 'Unknown account operation.' }, 400);
    }

    const id = typeof body.id === 'string' ? body.id : '';
    if (!uuidPattern.test(id)) return jsonResponse({ error: 'A valid account ID is required.' }, 400);
    const { data: target, error: targetError } = await service
      .from('profiles')
      .select('id,role,is_active,assigned_teacher_id')
      .eq('id', id)
      .single();
    if (targetError || !target) return jsonResponse({ error: 'Account not found.' }, 404);

    if (action === 'set-active' || action === 'delete') {
      const deactivating = action === 'delete' || body.active === false;
      if (id === user.id && deactivating) {
        return jsonResponse({ error: 'You cannot deactivate or delete your own account.' }, 400);
      }
      if (target.role === 'teacher' && deactivating) {
        const { count, error } = await service
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .eq('assigned_teacher_id', id);
        if (error) return jsonResponse({ error: error.message }, 500);
        if ((count || 0) > 0) return jsonResponse({ error: 'Legacy teacher-linked accounts must be reassigned before this teacher is deactivated or deleted.' }, 400);
      }
      if (target.role === 'admin' && !target.assigned_teacher_id && deactivating && target.is_active !== false) {
        const { count, error } = await service
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .eq('role', 'admin')
          .is('assigned_teacher_id', null)
          .eq('is_active', true);
        if (error) return jsonResponse({ error: error.message }, 500);
        if ((count || 0) <= 1) {
          return jsonResponse({ error: 'The last active manager cannot be deactivated or deleted.' }, 400);
        }
      }
    }

    if (action === 'update') {
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const fullName = typeof body.full_name === 'string' ? body.full_name.trim() : '';
      const role = typeof body.role === 'string' ? body.role : '';
      if (!validEmail(email) || !validFullName(fullName) ||
        !validRoles.includes(role)) {
        return jsonResponse({ error: 'A valid name, email, and role are required.' }, 400);
      }
      const storedRole = role;
      const assignedTeacherId = null;
      const targetIsManager = target.role === 'admin' && !target.assigned_teacher_id;
      const newRoleIsManager = storedRole === 'admin' && !assignedTeacherId;
      if (targetIsManager && !newRoleIsManager && target.is_active !== false) {
        const { count, error } = await service
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .eq('role', 'admin')
          .is('assigned_teacher_id', null)
          .eq('is_active', true);
        if (error) return jsonResponse({ error: error.message }, 500);
        if ((count || 0) <= 1) return jsonResponse({ error: 'The last active manager cannot be demoted.' }, 400);
      }
      const { data: authUser, error: getAuthUserError } = await service.auth.admin.getUserById(id);
      if (getAuthUserError || !authUser.user) {
        return jsonResponse({ error: getAuthUserError?.message || 'Authentication account not found.' }, 404);
      }
      const { error: authUpdateError } = await service.auth.admin.updateUserById(id, {
        email,
        user_metadata: { ...authUser.user.user_metadata, full_name: fullName, role: storedRole, assigned_teacher_id: assignedTeacherId }
      });
      if (authUpdateError) return jsonResponse({ error: authUpdateError.message }, 400);
      const { error: updateError } = await service
        .from('profiles')
        .update({ email, full_name: fullName, role: storedRole, assigned_teacher_id: assignedTeacherId })
        .eq('id', id);
      if (updateError) return jsonResponse({ error: updateError.message }, 500);
      return jsonResponse({ success: true });
    }

    if (action === 'set-active') {
      if (typeof body.active !== 'boolean') return jsonResponse({ error: 'Active status is required.' }, 400);
      const { error: authUpdateError } = await service.auth.admin.updateUserById(id, {
        ban_duration: body.active ? 'none' : '876000h'
      });
      if (authUpdateError) return jsonResponse({ error: authUpdateError.message }, 400);
      const { error: updateError } = await service
        .from('profiles')
        .update({ is_active: body.active })
        .eq('id', id);
      if (updateError) {
        await service.auth.admin.updateUserById(id, { ban_duration: body.active ? '876000h' : 'none' });
        return jsonResponse({ error: updateError.message }, 500);
      }
      return jsonResponse({ success: true });
    }

    const { error: deleteError } = await service.auth.admin.deleteUser(id);
    if (deleteError) return jsonResponse({ error: deleteError.message }, 400);
    return jsonResponse({ success: true });
  } catch (error) {
    console.error('Account administration failed:', error);
    return jsonResponse({ error: error instanceof Error ? error.message : 'Account operation failed.' }, 500);
  }
});
