import React, { useState, useEffect } from 'react';
import { X, Loader2, Eye, EyeOff, Save, ShieldCheck, Globe, Settings2, Image, Building } from 'lucide-react';

// VULN-09 fix: same URL validation used in AddCompanyForm
const validateLogoUrl = (url) => {
  if (!url || url.trim() === '') return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const inputBase =
  'w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#ccab59]/20 transition-all dark:text-white placeholder:text-slate-400';
const inputNormal = `${inputBase} border-slate-200 dark:border-white/10 focus:border-[#ccab59]/50`;
const inputError  = `${inputBase} border-red-400 focus:ring-red-400/10`;
const inputDisabled = `${inputBase} border-slate-100 dark:border-white/5 opacity-50 cursor-not-allowed`;

const SectionHeading = ({ icon: Icon, label }) => (
  <div className="flex items-center gap-2.5 mb-5">
    <div className="w-7 h-7 rounded-lg bg-[#ccab59]/10 flex items-center justify-center">
      <Icon className="w-3.5 h-3.5 text-[#ccab59]" />
    </div>
    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.18em]">{label}</span>
  </div>
);

const FieldError = ({ errors, field }) => {
  const arr = errors[field];
  if (!arr?.length) return null;
  return (
    <p className="text-red-500 text-[10px] font-bold mt-1.5 ml-1 animate-in fade-in slide-in-from-top-1 duration-200">
      {arr[0]}
    </p>
  );
};

const SelectWrapper = ({ children }) => (
  <div className="relative">
    {children}
  </div>
);

/**
 * EditCompanyModal
 *
 * @param {boolean}  isOpen
 * @param {function} onClose
 * @param {object}   company        – The full company object from the API
 * @param {function} onUpdate       – async (companyId, payload) => void
 * @param {boolean}  isUpdating     – mutation loading flag
 * @param {boolean}  isSuperAdmin   – when false, name/domain fields are locked
 */
const EditCompanyModal = ({
  isOpen,
  onClose,
  company,
  onUpdate,
  isUpdating,
  isSuperAdmin = true,
}) => {
  const [formData, setFormData] = useState({});
  const [errors, setErrors]     = useState({});
  const [showSecret, setShowSecret] = useState(false);

  // Re-seed form whenever modal opens or company changes
  useEffect(() => {
    if (company && isOpen) {
      setFormData({
        name:             company.name             || '',
        domain:           company.domain           || '',
        logo_url:         company.logo_url         || '',
        license_number:   company.license_number   || '',
        pf_enable:        company.pf_enable        ?? company.pf_enabled ?? false,
        pf_client_id:     company.pf_client_id     || '',
        // Show masked value for existing secret; blank = no change
        pf_client_secret: company.pf_client_secret ? '••••••••' : '',
        currency:         company.settings?.currency || 'AED',
        timezone:         company.settings?.timezone || 'Asia/Dubai',
      });
      setErrors({});
      setShowSecret(false);
    }
  }, [company, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, type, checked, value } = e.target;
    const val = type === 'checkbox' ? checked : value;
    setFormData((prev) => ({ ...prev, [name]: val }));
    if (errors[name]) {
      setErrors((prev) => { const n = { ...prev }; delete n[name]; return n; });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    // Client-side validations
    if (formData.logo_url && !validateLogoUrl(formData.logo_url)) {
      setErrors({ logo_url: ['Logo URL must be a valid HTTPS URL (e.g. https://assets.com/logo.png).'] });
      return;
    }
    if (formData.pf_enable && !formData.pf_client_id.trim()) {
      setErrors({ pf_client_id: ['Client ID is required when Property Finder Sync is enabled.'] });
      return;
    }

    const payload = {
      name:         formData.name,
      domain:       formData.domain,
      logo_url:     formData.logo_url,
      license_number: formData.license_number,
      pf_enable:    formData.pf_enable,
      pf_client_id: formData.pf_client_id,
      settings: {
        currency: formData.currency,
        timezone: formData.timezone,
      },
    };

    // Only send secret if the user has actually typed a new value (not the masked placeholder)
    const secret = formData.pf_client_secret;
    if (secret && secret !== '••••••••') {
      payload.pf_client_secret = secret;
    }

    try {
      await onUpdate(company.id, payload);
      onClose();
    } catch (err) {
      if (err?.status === 422 && err?.data?.errors) {
        setErrors(err.data.errors);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="edit-company-title">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Modal panel */}
      <div className="relative w-full max-w-3xl max-h-[92vh] flex flex-col bg-white dark:bg-[#0f1117] rounded-[2rem] border border-slate-200/60 dark:border-white/10 shadow-2xl shadow-black/50 animate-in fade-in zoom-in-95 duration-250 overflow-hidden">

        {/* ── Sticky Header ── */}
        <div className="flex-shrink-0 flex items-center justify-between px-8 py-5 border-b border-slate-100 dark:border-white/5 bg-white/95 dark:bg-[#0f1117]/95 backdrop-blur-xl">
          <div>
            <h2 id="edit-company-title" className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight">
              Edit Company Profile
            </h2>
            <p className="text-[11px] font-semibold text-slate-400 mt-0.5 truncate max-w-[28rem]">
              {company?.name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 transition-all"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ── Scrollable Form Body ── */}
        <form id="edit-company-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="p-8 space-y-10">

            {/* ── Section 1: Company Identity ── */}
            <div>
              <SectionHeading icon={Building} label="Company Identity" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Name */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-0.5">
                    Company Name
                  </label>
                  <input
                    name="name"
                    value={formData.name || ''}
                    onChange={handleChange}
                    type="text"
                    disabled={!isSuperAdmin}
                    className={!isSuperAdmin ? inputDisabled : errors.name ? inputError : inputNormal}
                  />
                  {!isSuperAdmin && (
                    <p className="text-[10px] text-slate-400 ml-0.5">Contact a super-admin to change the company name.</p>
                  )}
                  <FieldError errors={errors} field="name" />
                </div>

                {/* Domain */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-0.5">
                    Domain
                  </label>
                  <input
                    name="domain"
                    value={formData.domain || ''}
                    onChange={handleChange}
                    type="text"
                    autoComplete="off"
                    disabled={!isSuperAdmin}
                    className={!isSuperAdmin ? inputDisabled : errors.domain ? inputError : inputNormal}
                  />
                  <FieldError errors={errors} field="domain" />
                </div>

                {/* Company License Number */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-0.5">
                    Company License Number
                  </label>
                  <input
                    name="license_number"
                    value={formData.license_number || ''}
                    onChange={handleChange}
                    type="text"
                    className={errors.license_number ? inputError : inputNormal}
                  />
                  <FieldError errors={errors} field="license_number" />
                </div>

                {/* Logo URL – full width */}
                <div className="space-y-1.5 md:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-0.5">
                    Logo URL
                  </label>
                  <div className="flex gap-3 items-start">
                    <div className="flex-1 space-y-1.5">
                      <input
                        name="logo_url"
                        value={formData.logo_url || ''}
                        onChange={handleChange}
                        type="text"
                        className={errors.logo_url ? inputError : inputNormal}
                      />
                      <FieldError errors={errors} field="logo_url" />
                    </div>
                    {formData.logo_url && (
                      <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
                        <img
                          src={formData.logo_url}
                          alt="logo preview"
                          className="w-full h-full object-contain"
                          onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* ── Section 2: Property Finder Integration ── */}
            <div className="border-t border-slate-100 dark:border-white/5 pt-8">
              <div className="flex items-center justify-between mb-5">
                <SectionHeading icon={Globe} label="Property Finder Integration" />
                {/* Toggle switch */}
                <label className="flex items-center gap-3 cursor-pointer select-none -mt-5">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    {formData.pf_enable ? 'Enabled' : 'Disabled'}
                  </span>
                  <div className="relative">
                    <input
                      type="checkbox"
                      id="edit_pf_enable"
                      name="pf_enable"
                      checked={formData.pf_enable || false}
                      onChange={handleChange}
                      className="sr-only peer"
                    />
                    <div className="w-10 h-5 bg-slate-200 dark:bg-slate-700 peer-checked:bg-[#ccab59] rounded-full transition-colors duration-200" />
                    <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 peer-checked:translate-x-5" />
                  </div>
                </label>
              </div>

              <div className={`grid grid-cols-1 md:grid-cols-2 gap-5 transition-all duration-300 ${!formData.pf_enable ? 'opacity-40 pointer-events-none' : ''}`}>
                {/* PF Client ID */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-0.5">
                    PF Client ID
                  </label>
                  <input
                    name="pf_client_id"
                    value={formData.pf_client_id || ''}
                    onChange={handleChange}
                    type="text"
                    autoComplete="off"
                    className={errors.pf_client_id ? inputError : inputNormal}
                  />
                  <FieldError errors={errors} field="pf_client_id" />
                </div>

                {/* PF Client Secret */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-0.5">
                    PF Client Secret
                  </label>
                  <div className="relative">
                    <input
                      name="pf_client_secret"
                      value={formData.pf_client_secret || ''}
                      onChange={handleChange}
                      type={showSecret ? 'text' : 'password'}
                      autoComplete="new-password"
                      className={`${errors.pf_client_secret ? inputError : inputNormal} pr-11`}
                      onFocus={(e) => {
                        // Clear the masked placeholder on first focus so user can type new secret
                        if (e.target.value === '••••••••') {
                          setFormData((prev) => ({ ...prev, pf_client_secret: '' }));
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret((p) => !p)}
                      tabIndex={-1}
                      aria-label={showSecret ? 'Hide secret' : 'Show secret'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    >
                      {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <FieldError errors={errors} field="pf_client_secret" />
                </div>
              </div>
            </div>

            {/* ── Section 3: Regional Settings ── */}
            <div className="border-t border-slate-100 dark:border-white/5 pt-8">
              <SectionHeading icon={Settings2} label="Regional Settings" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Currency */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-0.5">
                    Currency
                  </label>
                  <SelectWrapper>
                    <select
                      name="currency"
                      value={formData.currency || 'AED'}
                      onChange={handleChange}
                      className="w-full appearance-none px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-white/10 focus:border-[#ccab59]/50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#ccab59]/20 transition-all dark:text-white"
                    >
                      <option value="AED">AED – UAE Dirham</option>
                      {/* <option value="USD">USD – US Dollar</option>
                      <option value="GBP">GBP – British Pound</option>
                      <option value="EUR">EUR – Euro</option> */}
                    </select>
                  </SelectWrapper>
                </div>

                {/* Timezone */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-0.5">
                    Timezone
                  </label>
                  <SelectWrapper>
                    <select
                      name="timezone"
                      value={formData.timezone || 'Asia/Dubai'}
                      onChange={handleChange}
                      className="w-full appearance-none px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-white/10 focus:border-[#ccab59]/50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#ccab59]/20 transition-all dark:text-white"
                    >
                      <option value="Asia/Dubai">(GMT+04:00) Dubai</option>
                      {/* <option value="UTC">UTC / GMT</option>
                      <option value="Europe/London">(GMT+00:00) London</option>
                      <option value="America/New_York">(GMT-05:00) New York</option> */}
                    </select>
                  </SelectWrapper>
                </div>
              </div>
            </div>
          </div>
        </form>

        {/* ── Sticky Footer ── */}
        <div className="flex-shrink-0 flex items-center justify-end gap-3 px-8 py-5 border-t border-slate-100 dark:border-white/5 bg-white/95 dark:bg-[#0f1117]/95 backdrop-blur-xl">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 text-[11px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors rounded-xl hover:bg-slate-100 dark:hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="edit-company-form"
            disabled={isUpdating}
            className="flex items-center gap-2 px-8 py-2.5 bg-[#ccab59] hover:bg-[#b0944d] disabled:bg-slate-200 dark:disabled:bg-slate-800 text-white disabled:text-slate-400 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-[#ccab59]/25 disabled:shadow-none disabled:scale-100"
          >
            {isUpdating ? (
              <><Loader2 className="w-3.5 h-3.5 animate-spin" />Saving…</>
            ) : (
              <><Save className="w-3.5 h-3.5" />Save Changes</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditCompanyModal;
