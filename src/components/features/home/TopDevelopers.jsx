import React from 'react';
import { useFetchDevelopers } from '../../../hooks/useFetchDevelopers';

const TopDevelopers = () => {
  const { developers: fetchedDevelopers, loading } = useFetchDevelopers({ per_page: 12, sort_by: 'project_count' });

  const colorsList = [
    { color: 'text-yellow-600', bgColor: 'bg-yellow-50' },
    { color: 'text-blue-600', bgColor: 'bg-blue-50' },
    { color: 'text-purple-500', bgColor: 'bg-purple-50' },
    { color: 'text-emerald-500', bgColor: 'bg-emerald-50' },
    { color: 'text-orange-500', bgColor: 'bg-orange-50' },
    { color: 'text-red-500', bgColor: 'bg-red-50' },
    { color: 'text-yellow-700', bgColor: 'bg-stone-100' },
    { color: 'text-blue-500', bgColor: 'bg-blue-50' },
    { color: 'text-purple-500', bgColor: 'bg-purple-50' },
    { color: 'text-emerald-500', bgColor: 'bg-emerald-50' },
    { color: 'text-orange-500', bgColor: 'bg-orange-50' }
  ];

  const developers = [...(fetchedDevelopers || [])]
    .sort((a, b) => (b.projectCount || 0) - (a.projectCount || 0))
    .slice(0, 12)
    .map((dev, idx) => {
      const colorObj = colorsList[idx % colorsList.length];
      return {
        name: dev.name,
        projects: dev.projectCount || 0,
        initial: dev.name ? dev.name.charAt(0).toUpperCase() : 'D',
        color: colorObj.color,
        bgColor: colorObj.bgColor,
        logo: dev.logo
      };
    });

  return (
    <section className="mb-12">
      {/* Header with Gold Accent */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-[3px] h-6 bg-[#b89146]"></div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white font-serif">
          Top Developers
        </h2>
      </div>

      {/* Main Scroll Container with Native Scrollbar */}
      {loading ? (
        <div className="flex gap-4 overflow-x-auto pb-6">
          {[...Array(6)].map((_, idx) => (
            <div key={idx} className="min-w-[200px] bg-white dark:bg-[#111827] p-8 rounded-2xl border border-[#ece7d9] dark:border-slate-800 flex flex-col items-center justify-center text-center animate-pulse">
              <div className="w-14 h-14 rounded-full bg-slate-200 dark:bg-white/5 mb-4" />
              <div className="h-4 bg-slate-200 dark:bg-white/5 rounded w-3/4 mb-2" />
              <div className="h-3 bg-slate-200 dark:bg-white/5 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : developers.length === 0 ? (
        <div className="bg-white dark:bg-[#111827] border border-[#ece7d9] dark:border-slate-800 rounded-2xl p-8 text-center text-slate-500 dark:text-slate-400">
          No developers available.
        </div>
      ) : (
        <div 
          className="flex gap-4 overflow-x-auto pb-6 snap-x custom-default-scrollbar"
        >
          {developers.map((dev, idx) => (
            <div 
              key={idx} 
              className="min-w-[200px] bg-white dark:bg-[#111827] p-8 rounded-2xl border border-[#ece7d9] dark:border-slate-800 flex flex-col items-center justify-center text-center transition-all shadow-sm snap-start mb-2"
            >
              {/* Logo / Initial Badge */}
              <div className="relative overflow-hidden w-14 h-14 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200/60 dark:border-white/5 flex items-center justify-center mb-4 flex-shrink-0">
                {dev.logo ? (
                  <img 
                    alt={dev.name} 
                    src={dev.logo} 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      const fallback = e.target.nextElementSibling;
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div 
                  className={`absolute inset-0 flex items-center justify-center ${dev.bgColor} dark:bg-opacity-20`}
                  style={{ display: dev.logo ? 'none' : 'flex' }}
                >
                  <span className={`text-2xl font-serif font-bold ${dev.color}`}>
                    {dev.initial}
                  </span>
                </div>
              </div>

              {/* Developer Name */}
              <h4 className="text-[15px] font-bold text-slate-800 dark:text-white mb-1 truncate w-full">
                {dev.name}
              </h4>

              {/* Project Count */}
              <p className={`text-[13px] font-medium ${dev.color}`}>
                {dev.projects} projects
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Scoped CSS for the default scrollbar appearance */}
      <style jsx>{`
        .custom-default-scrollbar {
          /* Firefox */
          scrollbar-width: thin;
          scrollbar-color: #cbd5e1 #f1f5f9;
        }

        /* Chrome, Edge, and Safari */
        .custom-default-scrollbar::-webkit-scrollbar {
          height: 6px;
        }

        .custom-default-scrollbar::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 10px;
        }

        .custom-default-scrollbar::-webkit-scrollbar-thumb {
          background-color: #cbd5e1;
          border-radius: 10px;
          border: 1px solid #f1f5f9;
        }

        .dark .custom-default-scrollbar {
          scrollbar-color: #475569 #1e293b;
        }

        .dark .custom-default-scrollbar::-webkit-scrollbar-track {
          background: #1e293b;
        }

        .dark .custom-default-scrollbar::-webkit-scrollbar-thumb {
          background-color: #475569;
          border: 1px solid #1e293b;
        }
      `}</style>
    </section>
  );
};

export default TopDevelopers;