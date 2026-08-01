import React, { useState } from 'react';
import { Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAreaComparisonQuery } from '../../../../hooks/queries/useInvestmentQueries';
 
const AreaComparisonTable = () => {
  const { data: areaData = [], isLoading } = useAreaComparisonQuery();
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;
 
  const totalPages = Math.ceil(areaData.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedData = areaData.slice(startIndex, startIndex + ITEMS_PER_PAGE);
 
  const handlePrevPage = () => {
    setCurrentPage(prev => Math.max(prev - 1, 1));
  };
 
  const handleNextPage = () => {
    setCurrentPage(prev => Math.min(prev + 1, totalPages));
  };
 
  return (
    <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm font-sans text-[#4A4A4A] overflow-x-auto transition-colors duration-200 min-h-[250px] relative border border-slate-100 dark:border-white/5">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            Area Comparison — <span className="text-slate-800 dark:text-blue-400">Investment Metrics</span>
          </h2>
          <p className="text-sm text-gray-400 dark:text-slate-500 mt-1">
            Compare DLD sales, pricing, and estimated rental yields across top Dubai areas
          </p>
        </div>
 
        {/* Loader Screen */}
        {isLoading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3 text-[#ccab59]">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="text-xs font-bold uppercase tracking-wider">Loading DLD Area Metrics...</span>
          </div>
        ) : areaData.length === 0 ? (
          <div className="py-16 text-center text-slate-400 dark:text-slate-550 text-sm font-medium">
            No investment metrics records loaded.
          </div>
        ) : (
          /* Table and Pagination */
          <>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 dark:border-slate-800 text-[13px] text-gray-400 dark:text-slate-500 font-medium">
                  <th className="pb-4 font-normal px-2">#</th>
                  <th className="pb-4 font-normal">Area</th>
                  <th className="pb-4 font-normal text-right px-4">Sales</th>
                  <th className="pb-4 font-normal text-right px-4">Off-Plan</th>
                  <th className="pb-4 font-normal text-right px-4">Avg Price</th>
                  <th className="pb-4 font-normal text-right px-4">AED/sqft</th>
                  <th className="pb-4 font-normal text-right px-4">Mortgage%</th>
                  <th className="pb-4 font-normal text-right px-4">Top Room</th>
                  <th className="pb-4 font-normal text-right">Est. Yield</th>
                </tr>
              </thead>
              <tbody className="text-[13px]">
                {paginatedData.map((item, idx) => (
                  <tr key={item.id || idx} className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors border-b border-gray-50/50 dark:border-slate-800/30 last:border-0">
                    <td className="py-4 text-gray-300 dark:text-slate-700">{startIndex + idx + 1}</td>
                    <td className="py-4 font-bold text-slate-700 dark:text-slate-200">{item.area}</td>
                    <td className="py-4 text-right px-4 font-medium text-blue-500 dark:text-blue-400">{item.sales}</td>
                    <td className="py-4 text-right px-4 font-medium text-emerald-500 dark:text-emerald-400">{item.offPlan}</td>
                    <td className="py-4 text-right px-4 font-medium text-amber-500 dark:text-amber-400">{item.price}</td>
                    <td className="py-4 text-right px-4 text-slate-600 dark:text-slate-400">{item.sqft}</td>
                    <td className="py-4 text-right px-4 font-medium text-purple-400 dark:text-purple-300">{item.mortgage}</td>
                    <td className="py-4 text-right px-4 text-gray-500 dark:text-slate-500">{item.room}</td>
                    <td className={`py-4 text-right font-bold ${item.yield === '—' || !item.yield ? 'text-gray-300 dark:text-slate-700' : 'text-emerald-500 dark:text-emerald-400'}`}>
                      {item.yield || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
 
            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-gray-100 dark:border-slate-800/80 text-[13px] no-print">
                <div className="text-gray-400 dark:text-slate-500 font-medium">
                  Showing <span className="font-bold text-slate-700 dark:text-slate-350">{startIndex + 1}</span> to{' '}
                  <span className="font-bold text-slate-700 dark:text-slate-350">
                    {Math.min(startIndex + ITEMS_PER_PAGE, areaData.length)}
                  </span>{' '}
                  of <span className="font-bold text-slate-700 dark:text-slate-350">{areaData.length}</span> areas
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
                              ? 'bg-[#ccab59] text-white shadow-sm'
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
 
export default AreaComparisonTable;