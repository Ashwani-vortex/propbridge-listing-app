import React, { useEffect, useMemo, useState } from 'react';
import { Copy, X } from 'lucide-react';
import { useDuplicatePFListing } from '../../../../features/property-finder/api';

const isDubaiOrAbuDhabi = (listing) => {
  const id = Number(listing?.emirate_id || listing?.emirate?.id);
  if (id === 1 || id === 2) return true;

  const emirateText = String(listing?.emirate || listing?.uae_emirate || '').toLowerCase();
  return emirateText.includes('dubai') || emirateText.includes('abu');
};

const toDateInputValue = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

const getTodayDate = () => new Date().toISOString().slice(0, 10);

const getPortalValue = (listing, key) => {
  if (typeof listing?.[key] === 'boolean') return listing[key];
  if (typeof listing?.portals?.[key] === 'boolean') return listing.portals[key];
  return false;
};

const DuplicateListingModal = ({ isOpen, onClose, listingId, listing }) => {
  const { mutateAsync: duplicateListing, isPending } = useDuplicatePFListing();
  const [referenceNo, setReferenceNo] = useState('');
  const [permitNumber, setPermitNumber] = useState('');
  const [permitIssueDate, setPermitIssueDate] = useState('');
  const [portals, setPortals] = useState({
    portal_pf: false,
    portal_bayut: false,
    portal_dubizzle: false,
    portal_website: false,
  });

  const isSpecialPermitRule = useMemo(() => isDubaiOrAbuDhabi(listing), [listing]);
  const isSubmitDisabled = isPending;

  useEffect(() => {
    if (!isOpen) return;

    const defaultReference = listing?.reference || listing?.reference_no || '';
    const defaultPermitNumber = isSpecialPermitRule
      ? '000000000'
      : (listing?.permit_number || listing?.permitNumber || '');
    const defaultPermitIssueDate = isSpecialPermitRule
      ? getTodayDate()
      : toDateInputValue(listing?.permit_issue_date || listing?.permitIssueDate);

    setReferenceNo(defaultReference);
    setPermitNumber(defaultPermitNumber);
    setPermitIssueDate(defaultPermitIssueDate);
    setPortals({
      portal_pf: getPortalValue(listing, 'portal_pf'),
      portal_bayut: getPortalValue(listing, 'portal_bayut'),
      portal_dubizzle: getPortalValue(listing, 'portal_dubizzle'),
      portal_website: getPortalValue(listing, 'portal_website'),
    });
  }, [isOpen, isSpecialPermitRule, listing]);

  const handleTogglePortal = (key) => {
    setPortals((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleClose = () => {
    if (isPending) return;
    setReferenceNo('');
    setPermitNumber('');
    setPermitIssueDate('');
    setPortals({
      portal_pf: false,
      portal_bayut: false,
      portal_dubizzle: false,
      portal_website: false,
    });
    onClose();
  };

  const handleDuplicate = async () => {
    const payload = {
      ...portals,
      reference: referenceNo.trim() || undefined,
      reference_no: referenceNo.trim() || undefined,
      permit_number: permitNumber.trim() || undefined,
      permit_issue_date: permitIssueDate || undefined,
    };

    await duplicateListing({ id: listingId, data: payload });
    handleClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div
        className="bg-white dark:bg-[#12161F] w-full max-w-[520px] rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-black/5 dark:border-white/10 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[20px] font-black text-slate-900 dark:text-white leading-tight">Duplicate Listing</h2>
            <p className="text-[12px] font-semibold text-slate-500 dark:text-slate-400 mt-1">
              Configure portals and permit details for the duplicated listing.
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors text-slate-400"
            disabled={isPending}
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label className="block text-[12px] font-black text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">
              Reference No.
            </label>
            <input
              value={referenceNo}
              onChange={(e) => setReferenceNo(e.target.value)}
              placeholder="Enter custom reference (optional)"
              className="w-full p-3 rounded-xl border-2 border-[#ece7d9] dark:border-slate-800 bg-white dark:bg-[#0a0d18] text-[13px] font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:border-[#ccab59] focus:ring-4 focus:ring-[#ccab59]/10 transition-all outline-none"
            />
          </div>

          <div>
            <p className="text-[12px] font-black text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">Portals</p>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { key: 'portal_pf', label: 'Property Finder' },
                { key: 'portal_bayut', label: 'Bayut' },
                { key: 'portal_dubizzle', label: 'Dubizzle' },
                { key: 'portal_website', label: 'Website' },
              ].map((portal) => (
                <label
                  key={portal.key}
                  className="flex items-center gap-2.5 p-3 rounded-xl border border-[#ece7d9] dark:border-slate-800 bg-white dark:bg-[#0a0d18]"
                >
                  <input
                    type="checkbox"
                    checked={portals[portal.key]}
                    onChange={() => handleTogglePortal(portal.key)}
                    className="w-4 h-4 accent-[#c9a84c]"
                  />
                  <span className="text-[13px] font-bold text-slate-700 dark:text-slate-200">{portal.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-black text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">
              Permit Number
            </label>
            <input
              value={permitNumber}
              onChange={(e) => setPermitNumber(e.target.value)}
              placeholder={isSpecialPermitRule ? 'Defaults to 000000000 (editable)' : 'Enter permit number'}
              className="w-full p-3 rounded-xl border-2 border-[#ece7d9] dark:border-slate-800 bg-white dark:bg-[#0a0d18] text-[13px] font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:border-[#ccab59] focus:ring-4 focus:ring-[#ccab59]/10 transition-all outline-none disabled:opacity-60"
            />
            {isSpecialPermitRule ? (
              <p className="mt-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Default permit for Dubai and Abu Dhabi is <span className="font-black">000000000</span>. You can still edit it.
              </p>
            ) : null}
          </div>

          <div>
            <label className="block text-[12px] font-black text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">
              Permit Issue Date
            </label>
            <input
              type="date"
              value={permitIssueDate}
              onChange={(e) => setPermitIssueDate(e.target.value)}
              className="w-full p-3 rounded-xl border-2 border-[#ece7d9] dark:border-slate-800 bg-white dark:bg-[#0a0d18] text-[13px] font-bold text-slate-900 dark:text-white focus:border-[#ccab59] focus:ring-4 focus:ring-[#ccab59]/10 transition-all outline-none"
            />
          </div>
        </div>

        <div className="px-6 pb-6 pt-1 flex items-center justify-center gap-3">
          <button
            onClick={handleClose}
            disabled={isPending}
            className="flex-1 py-3 px-4 rounded-xl border border-[#ece7d9] dark:border-slate-800 text-[#ccab59] font-black text-[13px] hover:bg-[#faf8f2] dark:hover:bg-slate-800/50 transition-all disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            onClick={handleDuplicate}
            disabled={isSubmitDisabled}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-black text-[13px] transition-all ${
              isSubmitDisabled
                ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                : 'bg-[#ccab59] text-white shadow-lg shadow-[#ccab59]/20 hover:bg-[#b89a4f]'
            }`}
          >
            <Copy size={16} strokeWidth={2.5} />
            {isPending ? 'Duplicating...' : 'Duplicate Listing'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DuplicateListingModal;
