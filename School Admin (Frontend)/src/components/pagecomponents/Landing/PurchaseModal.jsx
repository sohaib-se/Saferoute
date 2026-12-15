import { useEffect, useMemo, useState } from 'react';
import {
  MdClose,
  MdErrorOutline,
  MdCheckCircle,
  MdImage,
  MdUploadFile,
  MdArrowForward,
} from 'react-icons/md';
import {
  getPlanById,
  getPlanAmount,
} from '../../../data/pricingPlans';
import {
  uploadPaymentScreenshot,
  submitSubscriptionRequest,
} from '../../../services/subscriptionService';
import { getCurrentSchoolId, getCurrentUser } from '../../../lib/session';

const PAYMENT_METHODS = ['JazzCash', 'Easypaisa', 'Bank Transfer'];

const PurchaseModal = ({ planId, billingCycle, onClose }) => {
  const plan = getPlanById(planId);
  const amount = getPlanAmount(planId, billingCycle);

  const [form, setForm] = useState({
    admin_name: '',
    email: '',
    phone: '',
    payment_method: 'JazzCash',
    reference_note: '',
  });
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const schoolId = useMemo(() => getCurrentSchoolId(), []);
  const schoolName = useMemo(() => {
    try {
      const cached = JSON.parse(localStorage.getItem('schoolProfile') || '{}');
      return cached.schoolName || getCurrentUser()?.schoolName || getCurrentUser()?.name || '';
    } catch {
      return '';
    }
  }, []);

  useEffect(() => {
    const user = getCurrentUser() || {};
    setForm((f) => ({
      ...f,
      admin_name: f.admin_name || user.name || '',
      email: f.email || user.email || '',
      phone: f.phone || user.phone || '',
    }));
  }, []);

  if (!plan) return null;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleFile = (e) => {
    const f = e.target.files?.[0] || null;
    setFile(f);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(f ? URL.createObjectURL(f) : null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!file) {
      setError('Please attach the payment screenshot of your transaction.');
      return;
    }

    setLoading(true);
    try {
      const screenshotUrl = await uploadPaymentScreenshot(file, schoolId);
      await submitSubscriptionRequest({
        school_id: schoolId,
        school_name: schoolName,
        admin_name: form.admin_name,
        email: form.email,
        phone: form.phone,
        plan: plan.id,
        billing_cycle: billingCycle,
        amount,
        payment_method: form.payment_method,
        reference_note: form.reference_note,
        screenshot_url: screenshotUrl,
        screenshot_name: file.name,
      });
      setDone(true);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to submit your request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-[540px] my-8 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
              Subscribe — {plan.name} Plan
            </p>
            <p className="text-lg font-bold text-slate-900 mt-0.5">
              PKR {amount.toLocaleString()}{' '}
              <span className="text-xs font-semibold text-slate-400">
                / {billingCycle === 'yearly' ? 'year' : 'month'}
              </span>
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {schoolName ? `${schoolName} — ` : ''}Manually verified within 24 hours
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-rose-100 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <MdClose size={16} />
          </button>
        </div>

        {done ? (
          /* Success state */
          <div className="px-6 py-10 text-center">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4 border border-emerald-100">
              <MdCheckCircle size={30} />
            </div>
            <h3 className="text-base font-bold text-slate-900">Request Submitted!</h3>
            <p className="text-xs text-slate-500 mt-1.5 max-w-xs mx-auto leading-relaxed">
              Our team will verify your payment screenshot and activate your{' '}
              <span className="font-semibold">{plan.name}</span> subscription within 24 hours.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          /* Form state */
          <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium">
                <MdErrorOutline className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name *
                </label>
                <input
                  name="admin_name"
                  type="text"
                  required
                  value={form.admin_name}
                  onChange={handleChange}
                  placeholder="e.g. Tariq Mehmood"
                  className="w-full px-3.5 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email *
                </label>
                <input
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="admin@school.edu.pk"
                  className="w-full px-3.5 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Phone Number *
                </label>
                <input
                  name="phone"
                  type="text"
                  required
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+92 300 1234567"
                  className="w-full px-3.5 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Payment Method *
                </label>
                <select
                  name="payment_method"
                  value={form.payment_method}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Transaction Reference / Note
              </label>
              <input
                name="reference_note"
                type="text"
                value={form.reference_note}
                onChange={handleChange}
                placeholder="e.g. JazzCash TXN 884421 sent 07-Jun-2025"
                className="w-full px-3.5 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
              />
            </div>

            {/* Screenshot upload */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Payment Screenshot *
              </label>
              {previewUrl ? (
                <div className="relative rounded-xl border border-slate-200 bg-slate-50 p-2">
                  <img
                    src={previewUrl}
                    alt="Payment screenshot preview"
                    className="w-full max-h-44 object-contain rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setFile(null);
                      URL.revokeObjectURL(previewUrl);
                      setPreviewUrl(null);
                    }}
                    className="absolute top-3 right-3 w-7 h-7 rounded-lg bg-white/90 hover:bg-rose-100 hover:text-rose-600 border border-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <MdClose size={14} />
                  </button>
                  <p className="text-[10px] text-slate-400 mt-1.5 px-1 truncate">
                    {file?.name}
                  </p>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center gap-2 px-4 py-6 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/60 hover:border-blue-300 hover:bg-blue-50/40 transition-colors cursor-pointer text-center">
                  <MdUploadFile size={22} className="text-slate-400" />
                  <span className="text-xs font-semibold text-slate-700">
                    Upload transaction screenshot
                  </span>
                  <span className="text-[10px] text-slate-400">
                    PNG, JPG, WEBP or GIF — max 5MB
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleFile}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white text-xs font-bold rounded-xl shadow-xs shadow-blue-500/20 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              <span>{loading ? 'Submitting Request...' : 'Submit for Verification'}</span>
              {!loading && <MdArrowForward className="w-4 h-4" />}
            </button>

            <p className="text-[10px] text-slate-400 text-center flex items-center justify-center gap-1">
              <MdImage size={12} />
              Your screenshot is stored securely and reviewed by our verification team.
            </p>
          </form>
        )}
      </div>
    </div>
  );
};

export default PurchaseModal;
