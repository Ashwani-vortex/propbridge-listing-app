import React, { useState, useEffect } from 'react';
import { X, RotateCw, AlertCircle } from 'lucide-react';
import { useRefreshPFListing } from '../../../../features/property-finder/api';
import { useToast } from '../../../../context/NotificationContext';

const RefreshListingModal = ({ isOpen, onClose, listingId, currentReference }) => {
  const [reference, setReference] = useState(currentReference || '');
  const { mutateAsync: refreshListing, isPending } = useRefreshPFListing();
  const { addToast } = useToast();

  useEffect(() => {
    if (isOpen) {
      setReference(currentReference || '');
    }
  }, [isOpen, currentReference]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reference.trim()) {
      addToast('Reference number is required', 'error');
      return;
    }
    
    try {
      await refreshListing({ id: listingId, reference: reference.trim() });
      onClose();
    } catch (error) {
      // Error handled by mutation
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in font-['DM_Sans',_sans-serif]">
      <div 
        className="bg-white dark:bg-[#12161F] w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-black/5 dark:border-white/5 animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-[#ece7d9] dark:border-[#1E2530] bg-[#FAFAF8] dark:bg-[#151a24]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
              <RotateCw size={20} />
            </div>
            <div>
              <h2 className="text-[17px] font-bold text-gray-900 dark:text-white leading-tight">Refresh Listing</h2>
              <p className="text-[13px] text-gray-500 dark:text-gray-400 mt-0.5 font-medium">
                Update the reference number
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5">
          <div className="space-y-4">
            <div>
              <label className="block text-[13px] font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                New Reference Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="Enter new reference number"
                required
                className="w-full px-3 py-2.5 bg-white dark:bg-[#1E2530] border border-[#ece7d9] dark:border-[#2A3441] rounded-xl text-[14px] text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all font-medium"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3 pt-5 border-t border-[#ece7d9] dark:border-[#1E2530]">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="px-5 py-2.5 rounded-xl border border-[#ece7d9] dark:border-[#1E2530] text-[13px] font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#1E2530] transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending || !reference.trim()}
              className="px-5 py-2.5 rounded-xl bg-brand-primary hover:opacity-90 text-black text-[13px] font-bold transition-all disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-brand-primary/20"
            >
              {isPending ? (
                <>
                  <RotateCw size={16} className="animate-spin" />
                  Refreshing...
                </>
              ) : (
                'Refresh Listing'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RefreshListingModal;
