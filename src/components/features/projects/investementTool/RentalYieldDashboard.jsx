import React, { useState } from 'react';
import { Loader2, TrendingUp, ChevronLeft, ChevronRight } from 'lucide-react';
import { useRentalYieldsQuery } from '../../../../hooks/queries/useInvestmentQueries';

const RentalYieldDashboard = () => {
  const { data: yieldData = [], isLoading } = useRentalYieldsQuery();
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 8;

  const totalPages = Math.ceil(yieldData.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedData = yieldData.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handlePrevPage = () => {
    setCurrentPage(prev => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage(prev => Math.min(prev + 1, totalPages));
  };

  return (
    <div className="bg-[#FCFCFA] dark:bg-slate-900/50 p-8 font-sans text-[#4A4A4A] border border-slate-100 dark:border-white/5 rounded-2xl transition-all duration-250">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              Top Rental Yield Areas
            </h2>
            <p className="text-sm text-gray-400 dark:text-slate-500 mt-1">
              Ranked by estimated gross yield — min 50 DLD sales
            </p>
          </div>
          <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-500">
            <TrendingUp size={16} />
          </div>
        </div>

        {/* Dynamic Card Grids */}
        {isLoading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3 text-emerald-500">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="text-xs font-bold uppercase tracking-wider">Syncing Ejari Yields...</span>
          </div>
        ) : yieldData.length === 0 ? (
          <div className="py-16 text-center text-slate-400 dark:text-slate-650 text-sm font-medium">
            No yield records loaded.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {paginatedData.map((item, index) => (
                <div 
                  key={item.id || index} 
                  className="bg-white dark:bg-slate-900 border border-[#E8EEE9] dark:border-white/5 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-emerald-500/20 dark:hover:shadow-emerald-900/5 transition-all group"
                >
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-[13px] font-bold text-slate-800 dark:text-slate-200 leading-tight pr-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                      {item.area}
                    </h3>
                    <span className="text-[#2DBF7C] dark:text-emerald-450 font-black text-lg">
                      {item.yield}
                    </span>
                  </div>
                  
                  <div className="space-y-1.5 pt-3 border-t border-slate-50 dark:border-white/5">
                    <p className="text-[12px] text-gray-400 dark:text-slate-500 font-semibold">
                      Rent: <span className="text-gray-600 dark:text-slate-350">AED {item.rent}/yr</span> • Price: <span className="text-gray-600 dark:text-slate-350">AED {item.price}</span>
                    </p>
                    <p className="text-[11px] text-gray-400 dark:text-slate-550 italic font-semibold">
                      {item.sales} DLD sales • {item.contracts} contracts
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 text-[13px] no-print">
                <div className="text-gray-400 dark:text-slate-500 font-medium">
                  Showing <span className="font-bold text-slate-700 dark:text-slate-350">{startIndex + 1}</span> to{' '}
                  <span className="font-bold text-slate-700 dark:text-slate-350">
                    {Math.min(startIndex + ITEMS_PER_PAGE, yieldData.length)}
                  </span>{' '}
                  of <span className="font-bold text-slate-700 dark:text-slate-350">{yieldData.length}</span> areas
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrevPage}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent dark:disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }).map((_, i) => {
                      const pageNum = i + 1;
                      const isActive = currentPage === pageNum;
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            isActive
                              ? 'bg-[#2DBF7C] text-white shadow-sm'
                              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages}
                    className="p-1.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent dark:disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default RentalYieldDashboard;