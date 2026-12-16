import { supabase } from '../lib/supabaseClient';
import { getCurrentSchoolId, getCurrentUser } from '../lib/session';
import { getPlanAmount, formatPlanPrice } from '../data/pricingPlans';

const SCREENSHOT_BUCKET = 'subscription-screenshots';
const VALID_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_SCREENSHOT_MB = 5;

/**
 * Uploads a payment screenshot to Supabase Storage and returns its public URL.
 */
export const uploadPaymentScreenshot = async (file, schoolId) => {
  if (!file) {
    throw new Error('Please attach a payment screenshot.');
  }
  if (!VALID_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Screenshot must be a PNG, JPG, WEBP or GIF image.');
  }
  if (file.size > MAX_SCREENSHOT_MB * 1024 * 1024) {
    throw new Error(`Screenshot must be smaller than ${MAX_SCREENSHOT_MB}MB.`);
  }

  const sid = schoolId || getCurrentSchoolId();
  const safeName = (file.name || 'screenshot.png')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(-60);
  const filePath = `${sid}/${Date.now()}_${safeName}`;

  const { error: uploadErr } = await supabase.storage
    .from(SCREENSHOT_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      // Plain insert (no upsert): under storage RLS an upsert additionally
      // requires an UPDATE policy even when no conflict occurs, which fails
      // with "new row violates row-level security policy".
      upsert: false,
      contentType: file.type || 'image/png',
    });

  if (uploadErr) {
    console.error('Screenshot upload failed:', uploadErr);
    throw new Error(`Failed to upload screenshot: ${uploadErr.message}`);
  }

  const { data: urlData } = supabase.storage
    .from(SCREENSHOT_BUCKET)
    .getPublicUrl(filePath);

  if (!urlData?.publicUrl) {
    throw new Error('Failed to retrieve screenshot URL.');
  }

  return urlData.publicUrl;
};

/**
 * Inserts a new subscription request row on behalf of the logged-in school.
 */
export const submitSubscriptionRequest = async (payload) => {
  const user = getCurrentUser() || {};
  const schoolId = payload.school_id || getCurrentSchoolId();

  if (!schoolId) {
    throw new Error('No active school session found. Please sign in again.');
  }

  const row = {
    school_id: schoolId,
    school_name: payload.school_name || user.schoolName || user.name || 'Unknown School',
    admin_name: payload.admin_name || user.name || null,
    email: payload.email || user.email || null,
    phone: payload.phone || user.phone || null,
    plan: payload.plan,
    billing_cycle: payload.billing_cycle,
    amount: payload.amount ?? getPlanAmount(payload.plan, payload.billing_cycle),
    currency: payload.currency || 'USD',
    payment_method: payload.payment_method || null,
    reference_note: payload.reference_note || null,
    screenshot_url: payload.screenshot_url || null,
    screenshot_name: payload.screenshot_name || null,
    status: 'pending',
  };

  const { data, error } = await supabase
    .from('subscription_requests')
    .insert(row)
    .select()
    .single();

  if (error || !data) {
    console.error('Insert subscription request failed:', error);
    throw new Error(error?.message || 'Failed to submit subscription request.');
  }

  return data;
};

/**
 * Fetches every subscription request, newest first (super admin).
 */
export const getSubscriptionRequests = async () => {
  const { data, error } = await supabase
    .from('subscription_requests')
    .select('*')
    .order('submitted_at', { ascending: false });

  if (error) {
    console.error('Fetch subscription requests failed:', error);
    throw new Error(error.message || 'Failed to load subscription requests.');
  }
  return data || [];
};

/**
 * Updates the status / review metadata of a single request.
 */
export const updateSubscriptionRequestStatus = async (id, status, notes, reviewedBy) => {
  const { data, error } = await supabase
    .from('subscription_requests')
    .update({
      status,
      notes: notes ?? null,
      reviewed_at: new Date().toISOString(),
      reviewed_by: reviewedBy || 'superadmin@saferoute.com',
    })
    .eq('id', id)
    .select()
    .single();

  if (error || !data) {
    console.error('Update subscription request failed:', error);
    throw new Error(error?.message || 'Failed to update request status.');
  }
  return data;
};

/**
 * Approves a request: marks it approved and creates the subscription row
 * with an expiry computed from the billing cycle.
 */
export const approveSubscriptionRequest = async (request) => {
  const expiresAt = new Date();
  if (request.billing_cycle === 'yearly') {
    expiresAt.setFullYear(expiresAt.getFullYear() + 1);
  } else {
    expiresAt.setMonth(expiresAt.getMonth() + 1);
  }

  const updated = await updateSubscriptionRequestStatus(
    request.id,
    'approved',
    `Manually approved on ${new Date().toLocaleDateString()}`,
    'superadmin@saferoute.com'
  );

  const { data: subscription, error: subErr } = await supabase
    .from('subscriptions')
    .insert({
      school_id: request.school_id,
      request_id: request.id,
      plan: request.plan,
      billing_cycle: request.billing_cycle,
      amount: request.amount,
      currency: request.currency || 'USD',
      status: 'active',
      starts_at: new Date().toISOString(),
      expires_at: expiresAt.toISOString(),
    })
    .select()
    .single();

  if (subErr || !subscription) {
    console.error('Insert subscription failed:', subErr);
    throw new Error(subErr?.message || 'Request approved, but subscription creation failed.');
  }

  return { request: updated, subscription };
};

/**
 * Fetches all subscriptions (optionally only active) joined with school info.
 */
export const getActiveSubscriptions = async (onlyActive = true) => {
  let query = supabase
    .from('subscriptions')
    .select('*, schools(id, name, email, phone, address)')
    .order('created_at', { ascending: false });

  if (onlyActive) {
    query = query.eq('status', 'active');
  }

  const { data, error } = await query;

  if (error) {
    console.error('Fetch subscriptions failed:', error);
    throw new Error(error.message || 'Failed to load subscriptions.');
  }
  return data || [];
};

/**
 * Fetches every registered school and decorates it with subscription info.
 */
export const getRegisteredSchools = async () => {
  const [schoolsRes, subsRes, reqsRes] = await Promise.allSettled([
    supabase
      .from('schools')
      .select('id, name, email, phone, address, created_at')
      .order('created_at', { ascending: false }),
    supabase
      .from('subscriptions')
      .select('school_id, plan, billing_cycle, status, expires_at')
      .eq('status', 'active'),
    supabase
      .from('subscription_requests')
      .select('school_id, status, plan')
      .order('submitted_at', { ascending: false }),
  ]);

  const schools =
    schoolsRes.status === 'fulfilled' && !schoolsRes.value.error
      ? schoolsRes.value.data || []
      : [];

  if (schoolsRes.status === 'fulfilled' && schoolsRes.value.error) {
    console.error('Fetch schools failed:', schoolsRes.value.error);
    throw new Error(schoolsRes.value.error.message || 'Failed to load registered schools.');
  }

  const activeSubs =
    subsRes.status === 'fulfilled' && !subsRes.value.error ? subsRes.value.data || [] : [];
  const requests =
    reqsRes.status === 'fulfilled' && !reqsRes.value.error ? reqsRes.value.data || [] : [];

  const subBySchool = new Map(activeSubs.map((s) => [s.school_id, s]));
  const pendingBySchool = new Set(
    requests.filter((r) => r.status === 'pending').map((r) => r.school_id)
  );

  return schools.map((s) => {
    const sub = subBySchool.get(s.id);
    const hasPending = pendingBySchool.has(s.id);
    return {
      id: s.id,
      schoolName: s.name,
      email: s.email,
      phone: s.phone,
      address: s.address,
      city: (s.address || '').split(',')[0]?.trim() || '—',
      registeredOn: s.created_at ? new Date(s.created_at).toLocaleDateString() : '—',
      accountType: sub ? 'subscribed' : 'free_trial',
      subscriptionStatus: sub ? 'active' : 'trial',
      plan: sub?.plan || null,
      pendingRequest: hasPending,
    };
  });
};

/**
 * Dashboard aggregate stats via parallel count queries.
 */
export const getDashboardStats = async () => {
  const [schoolsRes, subsRes, pendingRes, txnRes, verifiedRes] = await Promise.allSettled([
    supabase.from('schools').select('*', { count: 'exact', head: true }),
    supabase.from('subscriptions').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabase
      .from('subscription_requests')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending'),
    supabase.from('subscription_requests').select('*', { count: 'exact', head: true }),
    supabase.from('subscription_requests').select('amount').eq('status', 'approved'),
  ]);

  const countOf = (res) =>
    res.status === 'fulfilled' && typeof res.value.count === 'number' ? res.value.count : 0;

  let verifiedAmount = 0;
  if (verifiedRes.status === 'fulfilled' && Array.isArray(verifiedRes.value.data)) {
    verifiedAmount = verifiedRes.value.data.reduce((sum, r) => sum + (r.amount || 0), 0);
  }

  return {
    totalSchools: countOf(schoolsRes),
    activeSubscriptions: countOf(subsRes),
    pendingRequests: countOf(pendingRes),
    totalTransactions: countOf(txnRes),
    verifiedAmount,
  };
};

/**
 * Builds the dashboard recent-activity feed from the latest requests.
 */
export const getRecentActivity = async (limit = 5) => {
  const { data, error } = await supabase
    .from('subscription_requests')
    .select('*')
    .order('submitted_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Fetch recent activity failed:', error);
    return [];
  }

  return (data || []).map((r) => {
    const planLabel = r.plan ? r.plan.charAt(0).toUpperCase() + r.plan.slice(1) : 'Plan';
    const cycle = r.billing_cycle === 'yearly' ? 'Yearly' : 'Monthly';
    const base = {
      id: r.id,
      schoolName: r.school_name,
      plan: r.plan,
      planLabel,
      billingCycle: cycle,
      amount: r.amount,
      time: r.submitted_at
        ? new Date(r.submitted_at).toLocaleString()
        : '',
    };
    const amountText = formatPlanPrice(r.amount, r.currency || 'USD');
    if (r.status === 'approved') {
      return { ...base, type: 'approved', color: 'emerald', message: `${r.school_name} subscription approved`, detail: `${planLabel} (${cycle}) activated — ${amountText}` };
    }
    if (r.status === 'declined') {
      return { ...base, type: 'declined', color: 'rose', message: `${r.school_name} request declined`, detail: r.notes || 'Declined after manual review' };
    }
    return { ...base, type: 'request', color: 'amber', message: `${r.school_name} submitted a subscription request`, detail: `${planLabel} (${cycle}) — ${amountText} — awaiting verification` };
  });
};
