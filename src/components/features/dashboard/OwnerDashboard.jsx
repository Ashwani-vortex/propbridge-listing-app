import React from 'react';
import { useAuth } from '../../../context/AuthContext';

const StatCard = ({ icon: Icon, value, label, subValue, subColor }) => (
  <div className="bg-white dark:bg-[#1a1c2e] border border-black/5 dark:border-white/5 rounded-xl p-[18px] transition-all hover:shadow-lg">
    <div className="flex items-center gap-[10px] mb-[10px]">
      <div className="w-[38px] h-[38px] rounded-[9px] flex items-center justify-center bg-[#c9a84c]/10 dark:bg-[#c9a84c]/20 text-[#c9a84c]">
        <Icon size={18} />
      </div>
    </div>
    <div className="text-[26px] font-extrabold text-[#1a1a2e] dark:text-white font-serif">
      {value}
    </div>
    <div className="text-[12px] text-gray-500 dark:text-gray-400 mt-[2px]">
      {label}
    </div>
    {subValue && (
      <div className={`text-[11px] mt-[4px] ${subColor || 'text-red-500'}`}>
        {subValue}
      </div>
    )}
  </div>
);

const OwnerDashboard = ({ stats }) => {
  const { user } = useAuth();
  
  return (
    <div className="flex flex-col gap-[14px] mb-[18px]">
      {/* Welcome Banner */}
      <div className="bg-[#c9a84c]/5 dark:bg-[#c9a84c]/10 border border-[#c9a84c]/20 dark:border-[#c9a84c]/30 rounded-xl px-5 py-[14px] flex items-center gap-3">
        <div className="w-11 h-11 rounded-full bg-[#c9a84c]/15 dark:bg-[#c9a84c]/20 flex items-center justify-center">
          <svg viewBox="0 0 24 24" fill="none" stroke="#c9a84c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[22px] h-[22px]">
            <rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect>
            <path d="M9 22v-4h6v4"></path>
            <path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"></path>
          </svg>
        </div>
        <div>
          <div className="text-[18px] font-extrabold text-[#1a1a2e] dark:text-white font-serif">
            Owner Dashboard
          </div>
          <div className="text-[13px] text-gray-500 dark:text-gray-400">
            Welcome back, <span className="text-[#1a1a2e] dark:text-gray-200 font-semibold">{user?.name || 'User'}</span> • {stats?.totalListings || 0} properties managed
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-[14px]">
        <StatCard 
          icon={() => (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px]">
              <rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect>
              <path d="M9 22v-4h6v4"></path>
              <path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"></path>
            </svg>
          )}
          value={stats?.totalListings?.toString() || '—'}
          label="My Listings"
          subValue={`${stats?.liveOnPortals || 0} published`}
        />
        <StatCard 
          icon={() => (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px]">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="2" y1="12" x2="22" y2="12"></line>
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
            </svg>
          )}
          value={stats?.liveOnPortals?.toString() || '—'}
          label="Published on Portals"
          subValue={`${stats?.pendingApproval || 0} pending`}
        />
        <StatCard 
          icon={() => (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px]">
              <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
              <polyline points="2 17 12 22 22 17"></polyline>
              <polyline points="2 12 12 17 22 12"></polyline>
            </svg>
          )}
          value={stats?.offPlanProjects?.toString() || '—'}
          label="Off-Plan Projects"
          subValue="Bayut Published"
        />
        <StatCard 
          icon={() => (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px]">
              <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
              <line x1="1" y1="10" x2="23" y2="10"></line>
            </svg>
          )}
          value={stats?.pendingApproval?.toString() || '—'}
          label="Pending Approval"
          subValue=""
        />
        <StatCard 
          icon={() => (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px]">
              <circle cx="12" cy="12" r="8"></circle>
              <line x1="12" y1="8" x2="12" y2="16"></line>
              <line x1="8" y1="12" x2="16" y2="12"></line>
            </svg>
          )}
          value={stats?.pfCredits ? stats.pfCredits.remaining.toString() : '—'}
          label="PF Credit Balance"
          subValue={stats?.pfCredits ? `Used: ${stats.pfCredits.used} / Total: ${stats.pfCredits.total}` : "Not configured"}
          subColor={stats?.pfCredits ? "text-[#10b981]" : "text-amber-500"}
        />
      </div>
    </div>
  );
};

export default OwnerDashboard;

