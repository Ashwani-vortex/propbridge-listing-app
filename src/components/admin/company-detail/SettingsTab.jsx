import React from 'react';
import { Shield, Globe, Settings, CheckCircle2, Pencil, Key, Clock, DollarSign } from 'lucide-react';

const IntegrationBadge = ({ active }) =>
  active ? (
    <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-lg">
      <CheckCircle2 className="w-3.5 h-3.5" /> Connected
    </span>
  ) : (
    <span className="text-[9px] font-black uppercase text-slate-400 px-2.5 py-1 bg-slate-100 dark:bg-white/5 rounded-lg">
      Not Linked
    </span>
  );

const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-center gap-4">
    <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200/50 dark:border-white/5 flex items-center justify-center flex-shrink-0">
      <Icon className="w-4 h-4 text-[#ccab59]" />
    </div>
    <div>
      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
        {label}
      </p>
      <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{value || '—'}</p>
    </div>
  </div>
);

const SettingsTab = ({ company, onEdit }) => {
  const currency = company.settings?.currency || 'AED';
  const timezone = company.settings?.timezone || 'Asia/Dubai';

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">

      {/* ── Integrations Card ── */}
      <div className="bg-white dark:bg-slate-900/60 rounded-[2rem] p-8 border border-slate-200/60 dark:border-white/10">
        <div className="flex items-start justify-between mb-8">
          <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-3">
            <Shield className="w-5 h-5 text-[#ccab59]" /> Core Integrations
          </h3>
          {onEdit && (
            <button
              onClick={onEdit}
              className="flex items-center gap-2 px-5 py-2 bg-[#ccab59] hover:bg-[#b0944d] text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all hover:scale-[1.02] active:scale-[0.98] shadow-md shadow-[#ccab59]/20"
            >
              <Pencil className="w-3.5 h-3.5" /> Edit Company Profile
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Property Finder */}
          <div className="flex items-center justify-between p-5 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/5 transition-all hover:border-slate-200 dark:hover:border-white/10">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center shadow-sm border border-slate-100 dark:border-white/10">
                <Globe className="w-5 h-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-sm font-black text-slate-900 dark:text-white">Property Finder</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Portal Syncing</p>
                {(company.pf_enable || company.pf_enabled) && company.pf_client_id && (
                  <p className="text-[10px] text-slate-400 font-mono mt-1 tracking-tight">
                    ID: {company.pf_client_id.slice(0, 8)}…
                  </p>
                )}
              </div>
            </div>
            <IntegrationBadge active={company.pf_enable || company.pf_enabled || company.integrations?.has_property_finder} />
          </div>

          {/* Bitrix CRM */}
          <div className="flex items-center justify-between p-5 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/5 transition-all hover:border-slate-200 dark:hover:border-white/10">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center shadow-sm border border-slate-100 dark:border-white/10">
                <Settings className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="text-sm font-black text-slate-900 dark:text-white">Bitrix CRM</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Lead Automation</p>
              </div>
            </div>
            <IntegrationBadge active={company.integrations?.has_bitrix} />
          </div>
        </div>
      </div>

      {/* ── Regional Settings Card ── */}
      <div className="bg-white dark:bg-slate-900/60 rounded-[2rem] p-8 border border-slate-200/60 dark:border-white/10">
        <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-3 mb-8">
          <Settings className="w-5 h-5 text-[#ccab59]" /> Regional Configuration
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <InfoRow icon={DollarSign} label="Currency"  value={currency} />
          <InfoRow icon={Clock}       label="Timezone"  value={timezone} />
          <InfoRow icon={Shield}      label="Company License (ORN)" value={company.license_number} />
          <InfoRow icon={Key}         label="PF Client ID" value={
            (company.pf_enable || company.pf_enabled) && company.pf_client_id
              ? `${company.pf_client_id.slice(0, 10)}…`
              : 'Not configured'
          } />
          <InfoRow icon={Shield} label="PF Sync Status" value={
            (company.pf_enable || company.pf_enabled) ? 'Enabled' : 'Disabled'
          } />
        </div>

        {onEdit && (
          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-white/5">
            <button
              onClick={onEdit}
              className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#ccab59] hover:text-[#b0944d] transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" /> Update PF Keys & Settings →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsTab;
