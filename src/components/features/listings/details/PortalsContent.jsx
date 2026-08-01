import { ExternalLink, Globe } from 'lucide-react';

const PortalsContent = ({ listing }) => {
  const toBool = (value) => {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'number') return value === 1;
    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();
      return normalized === '1' || normalized === 'true' || normalized === 'yes';
    }
    return false;
  };

  const isPfActive = toBool(listing?.portal_pf) || toBool(listing?.portals?.pf);
  const isBayutActive = toBool(listing?.portal_bayut) || toBool(listing?.portals?.bayut);
  const isDubizzleActive = toBool(listing?.portal_dubizzle) || toBool(listing?.portals?.dubizzle);
  const isWebsiteActive = toBool(listing?.portal_website) || toBool(listing?.portals?.website);

  const portals = [
    { 
      name: 'Property Finder', 
      statusInfo: isPfActive
        ? { label: 'Active', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' }
        : { label: 'Inactive', color: 'bg-slate-500/10 text-slate-500 border-slate-500/20' },
      url: listing.pf_listing_url,
      active: isPfActive
    },
    { 
      name: 'Bayut', 
      statusInfo: isBayutActive
        ? { label: 'Active', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' }
        : { label: 'Inactive', color: 'bg-slate-500/10 text-slate-500 border-slate-500/20' },
      url: listing.bayut_listing_url || null,
      active: isBayutActive
    },
    { 
      name: 'Dubizzle', 
      statusInfo: isDubizzleActive
        ? { label: 'Active', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' }
        : { label: 'Inactive', color: 'bg-slate-500/10 text-slate-500 border-slate-500/20' },
      url: listing.dubizzle_listing_url || null,
      active: isDubizzleActive
    },
    { 
      name: 'Website', 
      statusInfo: isWebsiteActive
        ? { label: 'Active', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' }
        : { label: 'Inactive', color: 'bg-slate-500/10 text-slate-500 border-slate-500/20' },
      url: listing.website_listing_url || null,
      active: isWebsiteActive
    },
  ];

  return (
    <div className="space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-500">
      {portals.map((portal, i) => (
        <div key={i} className="bg-white dark:bg-[#1a1f35] border border-black/5 dark:border-white/10 rounded-xl p-4 flex items-center justify-between shadow-sm transition-colors">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${portal.active ? 'bg-[#c9a84c12] text-[#c9a84c]' : 'bg-slate-100 dark:bg-white/5 text-slate-400'}`}>
              <Globe size={16} />
            </div>
            <span className="text-[13px] font-extrabold text-slate-800 dark:text-[#f0f0f0] uppercase tracking-wide font-['DM_Sans',_sans-serif]">
              {portal.name}
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${portal.statusInfo.color}`}>
              {portal.statusInfo.label}
            </span>
            
            {portal.url && (
              <a 
                href={portal.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#c9a84c] text-[#0a0e1a] rounded-lg font-bold text-[11px] hover:opacity-90 transition-all uppercase tracking-tight"
              >
                <ExternalLink size={12} /> View Published
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default PortalsContent;
