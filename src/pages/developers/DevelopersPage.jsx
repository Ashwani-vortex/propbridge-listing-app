import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import DeveloperCard from '../../components/features/developers/DeveloperCard';
import { useFetchDevelopers } from '../../hooks/useFetchDevelopers';
import { Filter, Loader2 } from 'lucide-react';

const DevelopersPage = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('projects'); // 'projects' or 'name'

  const apiSortBy = sortBy === 'projects' ? 'project_count' : 'name';

  const {
    developers,
    loading,
    error,
    totalCount,
    currentPage,
    perPage,
    refetch: refreshDevelopers
  } = useFetchDevelopers({
    search: searchQuery,
    sort_by: apiSortBy
  });

  // Debounce search query to prevent backend spamming
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      refreshDevelopers({
        search: searchQuery,
        sort_by: apiSortBy,
        page: 0
      });
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery, apiSortBy, refreshDevelopers]);

  // snapy client-side sorting as robust fallback
  const sortedDevelopers = useMemo(() => {
    const list = [...developers];
    if (sortBy === 'projects') {
      return list.sort((a, b) => (b.projectCount || 0) - (a.projectCount || 0));
    }
    if (sortBy === 'name') {
      return list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }
    return list;
  }, [developers, sortBy]);

  // Server-side pagination
  const totalPages = Math.max(1, Math.ceil(totalCount / perPage));

  const goToPage = (page) => {
    if (page < 0 || page >= totalPages || page === currentPage) return;
    refreshDevelopers({ page });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="page-transition p-6 lg:p-8 min-h-[calc(100vh-64px)] bg-[#f3efe6] dark:bg-[#0a0d18]">
      <div className="flex justify-between items-center mb-1.5 flex-wrap gap-2">
        <h2 className="text-[26px] font-[800] font-serif text-slate-800 dark:text-[#f0f0f0]">
          Developers
        </h2>
        {loading && (
          <div className="flex items-center gap-2 text-[12px] font-sans font-medium text-[#c9a84c]">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading developers...
          </div>
        )}
      </div>
      <p className="text-[14px] text-slate-600 dark:text-[#8892a4] mb-5 font-sans">
        {totalCount} {totalCount === 1 ? 'developer' : 'developers'} listed
      </p>

      <div className="flex gap-[10px] mb-5 flex-wrap">
        <input 
          placeholder="Search developers..." 
          type="text" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="px-[14px] py-[8px] rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1a1f35] text-[13px] text-slate-800 dark:text-[#f0f0f0] font-sans flex-1 min-w-[200px] focus:outline-none focus:border-[#c9a84c]/50 placeholder:text-slate-400 dark:placeholder:text-[#8892a4]" 
        />
        <div className="flex gap-[2px] bg-slate-100 dark:bg-[#1e2440] rounded-lg p-[2px]">
          <button 
            onClick={() => setSortBy('projects')}
            className={`px-[14px] py-[6px] rounded-md text-[11px] font-[600] font-sans transition-colors ${
              sortBy === 'projects'
                ? 'bg-white shadow-sm dark:bg-[#c9a84c]/[0.07] text-[#c9a84c] dark:shadow-none'
                : 'bg-transparent text-slate-500 dark:text-[#8892a4] hover:text-slate-700 dark:hover:text-[#f0f0f0]'
            }`}
          >
            By Projects
          </button>
          <button 
            onClick={() => setSortBy('name')}
            className={`px-[14px] py-[6px] rounded-md text-[11px] font-[600] font-sans transition-colors ${
              sortBy === 'name'
                ? 'bg-white shadow-sm dark:bg-[#c9a84c]/[0.07] text-[#c9a84c] dark:shadow-none'
                : 'bg-transparent text-slate-500 dark:text-[#8892a4] hover:text-slate-700 dark:hover:text-[#f0f0f0]'
            }`}
          >
            By Name
          </button>
        </div>
      </div>

      {error && sortedDevelopers.length === 0 && (
        <div className="text-center py-20 text-red-500 font-sans">
          <p className="text-lg font-semibold">{error}</p>
          <button 
            onClick={() => refreshDevelopers()}
            className="mt-4 px-4 py-2 bg-[#c9a84c] text-white rounded-lg hover:bg-[#b08f3a] transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Grid */}
      {!loading && sortedDevelopers.length > 0 && (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-[14px]">
          {sortedDevelopers.map((dev) => (
            <DeveloperCard 
              key={dev.id || dev.name} 
              developer={dev} 
              onClick={() => navigate(`/developers/${dev.id}`)}
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && sortedDevelopers.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in zoom-in duration-500">
          <div className="w-16 h-16 bg-slate-50 dark:bg-white/5 rounded-2xl flex items-center justify-center mb-4">
            <Filter size={32} className="text-slate-200 dark:text-slate-700" />
          </div>
          <h3 className="text-[18px] font-serif font-bold text-slate-800 dark:text-white mb-2">
            No developers found
          </h3>
          <p className="text-[14px] text-slate-400 font-medium font-sans">
            Try adjusting your search criteria
          </p>
        </div>
      )}

      {/* Premium Pagination Controls */}
      {!loading && !error && totalCount > perPage && (
        <div className="flex flex-col items-center gap-3 mt-12 animate-in fade-in duration-300">
          <p className="text-[12px] font-medium font-sans text-slate-500 dark:text-[#8892a4]">
            Page {currentPage + 1} of {totalPages} • {totalCount} total developers
          </p>
          <div className="flex items-center gap-1.5">
            {/* Prev */}
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 0}
              className="px-3.5 py-2 rounded-lg text-[12px] font-[600] font-sans transition-all
                         disabled:opacity-30 disabled:cursor-not-allowed
                         bg-white dark:bg-[#1a1f35] border border-slate-200 dark:border-white/[0.08]
                         hover:border-[#c9a84c]/50 text-slate-700 dark:text-[#f0f0f0] cursor-pointer"
            >
              ← Prev
            </button>

            {/* Page Numbers */}
            {(() => {
              const pages = [];
              const maxVisible = 5;
              let start = Math.max(0, currentPage - Math.floor(maxVisible / 2));
              let end = Math.min(totalPages, start + maxVisible);
              if (end - start < maxVisible) start = Math.max(0, end - maxVisible);

              for (let i = start; i < end; i++) {
                pages.push(
                  <button 
                    key={i} 
                    onClick={() => goToPage(i)}
                    className={`w-9 h-9 rounded-lg text-[12px] font-[700] font-sans transition-all cursor-pointer
                      ${i === currentPage
                        ? 'bg-[#c9a84c] text-white shadow-sm shadow-[#c9a84c]/30'
                        : 'bg-white dark:bg-[#1a1f35] border border-slate-200 dark:border-white/[0.08] hover:border-[#c9a84c]/50 text-slate-700 dark:text-[#f0f0f0]'
                      }`}
                  >
                    {i + 1}
                  </button>
                );
              }
              return pages;
            })()}

            {/* Next */}
            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage >= totalPages - 1}
              className="px-3.5 py-2 rounded-lg text-[12px] font-[600] font-sans transition-all
                         disabled:opacity-30 disabled:cursor-not-allowed
                         bg-white dark:bg-[#1a1f35] border border-slate-200 dark:border-white/[0.08]
                         hover:border-[#c9a84c]/50 text-slate-700 dark:text-[#f0f0f0] cursor-pointer"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DevelopersPage;
