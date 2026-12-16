// ─────────────────────────────────────────────
// Pricing plans + purchase-session helpers
// ─────────────────────────────────────────────

export const BILLING_CYCLES = {
  monthly: 'monthly',
  yearly: 'yearly',
};

export const PLANS = [
  {
    id: 'basic',
    name: 'Basic',
    tagline: 'Essential safety for small fleets',
    monthly: 20,
    yearly: 192,
    studentLimit: 'Up to 50 students',
    busLimit: 'Up to 3 buses',
    popular: false,
    features: [
      'Real-time GPS vehicle tracking',
      'Automated parent SMS alerts',
      'Basic driver SOS panic link',
      'Daily trip history (30 days)',
      'Email support',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    tagline: 'Complete fleet visibility',
    monthly: 50,
    yearly: 480,
    studentLimit: 'Up to 200 students',
    busLimit: 'Up to 10 buses',
    popular: true,
    features: [
      'Everything in Basic',
      'Route optimization & dispatch',
      'Verified student manifests',
      'Smart geofence safe zones',
      'Priority chat support',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    tagline: 'Enterprise-grade multi-campus',
    monthly: 100,
    yearly: 960,
    studentLimit: 'Unlimited students',
    busLimit: 'Unlimited buses',
    popular: false,
    features: [
      'Everything in Premium',
      'Multi-campus dashboards',
      'Custom exportable reports',
      'Dedicated dispatch liaison',
      '24/7 phone support',
    ],
  },
];

export const formatPlanPrice = (amount, currency = 'USD') => {
  const numeric = Number(amount || 0);
  if (currency === 'PKR') {
    return `PKR ${numeric.toLocaleString()}`;
  }
  return `$${numeric.toLocaleString()}`;
};

export const getPlanById = (id) => PLANS.find((p) => p.id === id) || null;

export const getPlanAmount = (planId, billingCycle) => {
  const plan = getPlanById(planId);
  if (!plan) return 0;
  return billingCycle === 'yearly' ? plan.yearly : plan.monthly;
};

// ── Pending purchase session (landing → login → back to landing) ──
const PENDING_PURCHASE_KEY = 'pendingPurchasePlan';

export const setPendingPurchase = (planId, billingCycle) => {
  try {
    sessionStorage.setItem(PENDING_PURCHASE_KEY, JSON.stringify({ planId, billingCycle }));
  } catch {}
};

export const getPendingPurchase = () => {
  try {
    const raw = sessionStorage.getItem(PENDING_PURCHASE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const clearPendingPurchase = () => {
  try {
    sessionStorage.removeItem(PENDING_PURCHASE_KEY);
  } catch {}
};
