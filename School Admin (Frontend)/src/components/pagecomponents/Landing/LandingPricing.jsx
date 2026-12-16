import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdCheck, MdArrowForward, MdVerified } from 'react-icons/md';
import { PLANS, formatPlanPrice, setPendingPurchase, getPendingPurchase, clearPendingPurchase } from '../../../data/pricingPlans';
import PurchaseModal from './PurchaseModal';

const LandingPricing = () => {
  const navigate = useNavigate();
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => localStorage.getItem('isLoggedIn') === 'true'
  );

  // Re-open the purchase modal automatically after a login round-trip
  useEffect(() => {
    const pending = getPendingPurchase();
    if (pending && localStorage.getItem('isLoggedIn') === 'true') {
      clearPendingPurchase();
      setSelectedPlan(pending.planId);
      setBillingCycle(pending.billingCycle || 'monthly');
    }
    setIsLoggedIn(localStorage.getItem('isLoggedIn') === 'true');
  }, []);

  const handleChoosePlan = (planId) => {
    if (localStorage.getItem('isLoggedIn') !== 'true') {
      setPendingPurchase(planId, billingCycle);
      navigate('/login');
      return;
    }
    setSelectedPlan(planId);
  };

  return (
    <section id="pricing" className="py-20 px-6 sm:px-10 lg:px-12 bg-white border-b border-slate-200/80 relative z-10">
      <div className="max-w-[1440px] mx-auto">
        {/* Section header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-600 border border-blue-100 text-[11px] font-bold uppercase tracking-wider mb-3">
            Simple Transparent Pricing
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            One Platform. Three Plans.
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
            Pay via JazzCash, Easypaisa or bank transfer and submit your receipt — our team verifies
            every payment manually within 24 hours.
          </p>
        </div>

        {/* Billing cycle toggle */}
        <div className="flex items-center justify-center gap-3 mb-12">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl">
            {[
              { key: 'monthly', label: 'Monthly' },
              { key: 'yearly', label: 'Yearly' },
            ].map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setBillingCycle(c.key)}
                className={`px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  billingCycle === c.key
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
          {billingCycle === 'yearly' && (
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
              Save 20%
            </span>
          )}
        </div>

        {/* Plan cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {PLANS.map((plan) => {
            const price = billingCycle === 'yearly' ? plan.yearly : plan.monthly;
            const isPopular = plan.popular;

            return (
              <div
                key={plan.id}
                className={`relative bg-white rounded-3xl p-7 flex flex-col justify-between transition-all duration-200 border ${
                  isPopular
                    ? 'border-blue-300 shadow-xl shadow-blue-500/10 md:-translate-y-3'
                    : 'border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.03)] hover:shadow-md hover:border-blue-200'
                }`}
              >
                {isPopular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-blue-600 text-white text-[10px] font-bold shadow-md whitespace-nowrap inline-flex items-center gap-1">
                    <MdVerified size={12} /> Most Popular
                  </span>
                )}

                <div>
                  <h3 className="text-lg font-bold text-slate-900 tracking-tight">{plan.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{plan.tagline}</p>

                  <div className="mt-5 flex items-end gap-1.5">
                    <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
                      {formatPlanPrice(price)}
                    </span>
                    <span className="text-xs font-semibold text-slate-400 pb-1.5">
                      /{billingCycle === 'yearly' ? 'year' : 'month'}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 mt-4">
                    <span className="px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-[10px] font-semibold text-slate-600">
                      {plan.studentLimit}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-[10px] font-semibold text-slate-600">
                      {plan.busLimit}
                    </span>
                  </div>

                  <ul className="mt-5 space-y-2.5">
                    {plan.features.map((f, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-600 font-medium">
                        <span className="w-[18px] h-[18px] rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100 mt-0.5">
                          <MdCheck className="w-3 h-3" />
                        </span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleChoosePlan(plan.id)}
                  className={`mt-7 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isPopular
                      ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/25'
                      : 'bg-slate-900 hover:bg-slate-800 text-white shadow-xs'
                  }`}
                >
                  <span>Choose {plan.name}</span>
                  <MdArrowForward className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>

        <p className="text-center text-[11px] text-slate-400 mt-8">
          {isLoggedIn
            ? 'Your request will be linked to your registered school account.'
            : 'You must be signed in with a registered school account to purchase a plan.'}
        </p>
      </div>

      {selectedPlan && (
        <PurchaseModal
          planId={selectedPlan}
          billingCycle={billingCycle}
          onClose={() => setSelectedPlan(null)}
        />
      )}
    </section>
  );
};

export default LandingPricing;
