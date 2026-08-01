import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const activeProjectsData = [
  { project: "Verdes by Haven 2", developer: "AURORA SPV 1 L.L.C", area: "Wadi Al Safa 5", units: "59", completed: 2.5, endDate: "2028-06-30", escrow: "VERIFIED" },
  { project: "INTERSTELLAR TOWER", developer: "BOUJEE REAL ESTATE DEVELOPMENT L.L.C", area: "Al Barsha South Fifth", units: "341", completed: 0.0, endDate: "2028-09-30", escrow: "VERIFIED" },
  { project: "Mayfair Nexus by Seven Mayfair", developer: "SEVEN MAYFAIR REAL ESTATE DEVELOPMENT L.L.C", area: "Wadi Al Safa 7", units: "473", completed: 0.0, endDate: "2028-12-31", escrow: "VERIFIED" },
  { project: "Symphony by Chaimaa", developer: "DEVAL REAL ESTATE DEVELOPMENT L.L.C", area: "Wadi Al Safa 3", units: "71", completed: 0.0, endDate: "2027-08-31", escrow: "VERIFIED" },
  { project: "Trump Tower", developer: "DAR GLOBAL LUXURY PROPERTY DEVELOPMENT L.L.C S.O.C", area: "Trade Center First", units: "574", completed: 0.0, endDate: "2031-12-31", escrow: "VERIFIED" },
  { project: "Olbia", developer: "NSHAMA PROPERTIES OWNED BY NSHMI DEVELOPMENT ONE PERSON COMPANY L.L.C", area: "Al Yelayiss 2", units: "156", completed: 0.0, endDate: "2028-05-31", escrow: "VERIFIED" },
  { project: "Hayat 2", developer: "DUBAI SOUTH PROPERTIES DWC LLC", area: "Madinat Al Mataar", units: "-", completed: 0.0, endDate: "2028-05-31", escrow: "VERIFIED" },
  { project: "Hayat 3", developer: "DUBAI SOUTH PROPERTIES DWC LLC", area: "Madinat Al Mataar", units: "-", completed: 0.0, endDate: "2028-05-31", escrow: "VERIFIED" },
  { project: "SERA 1", developer: "MINA RASHID PROPERTIES L.L.C", area: "Madinat Dubai Almelaheyah", units: "203", completed: 0.0, endDate: "2029-11-30", escrow: "VERIFIED" },
  { project: "SERA 2", developer: "MINA RASHID PROPERTIES L.L.C", area: "Madinat Dubai Almelaheyah", units: "183", completed: 0.0, endDate: "2029-11-30", escrow: "VERIFIED" },
];

const DLDActiveProjects = ({ data }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 5;

  const activeProjectsList = data && data.length > 0 ? data : activeProjectsData;
  const totalPages = Math.ceil(activeProjectsList.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedData = activeProjectsList.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handlePrevPage = () => {
    setCurrentPage(prev => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage(prev => Math.min(prev + 1, totalPages));
  };

  return (
    <div className="bg-vw-card border border-vw-border p-8 rounded-2xl shadow-sm font-sans overflow-x-auto transition-colors duration-200">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-vw-text transition-colors">
            DLD Active Projects <span className="text-vw-subtext font-normal transition-colors">({activeProjectsList.length})</span>
          </h2>
          <p className="text-sm text-vw-subtext mt-1 transition-colors">
            RERA-registered projects with official completion tracking & escrow accounts
          </p>
        </div>

        {/* Table */}
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-vw-border text-[13px] text-vw-subtext font-medium transition-colors">
              <th className="pb-4 font-normal">Project</th>
              <th className="pb-4 font-normal">Developer</th>
              <th className="pb-4 font-normal">Area</th>
              <th className="pb-4 font-normal text-right px-4">Units</th>
              <th className="pb-4 font-normal px-4">Completed %</th>
              <th className="pb-4 font-normal px-4">End Date</th>
              <th className="pb-4 font-normal text-right">Escrow</th>
            </tr>
          </thead>
          <tbody className="text-[13px]">
            {paginatedData.map((item, index) => (
              <tr 
                key={index} 
                className="border-b border-vw-border/50 last:border-0 hover:bg-brand-primary/5 transition-colors"
              >
                <td className="py-4 font-[600] text-vw-text transition-colors">{item.project}</td>
                <td className="py-4 text-[11px] text-vw-subtext pr-4 max-w-[200px] leading-tight uppercase font-medium transition-colors">
                  {item.developer}
                </td>
                <td className="py-4 text-vw-subtext transition-colors">{item.area}</td>
                <td className="py-4 text-right px-4 font-[600] text-blue-500">
                  {item.units}
                </td>
                <td className="py-4 px-4 min-w-[140px]">
                  <div className="flex items-center gap-2">
                    {/* Progress Bar Track */}
                    <div className="w-16 h-1.5 bg-vw-input border border-vw-border/50 rounded-full overflow-hidden transition-colors">
                      <div 
                        className="h-full bg-blue-500 rounded-full" 
                        style={{ width: `${item.completed}%` }}
                      />
                    </div>
                    <span className="font-[600] text-vw-text transition-colors">{item.completed}%</span>
                  </div>
                </td>
                <td className="py-4 px-4 text-vw-subtext text-[11px] transition-colors">{item.endDate}</td>
                <td className="py-4 text-right">
                  <span className="text-[10px] font-[600] text-vw-subtext tracking-wider transition-colors">
                    {item.escrow}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-vw-border text-[13px] no-print">
            <div className="text-vw-subtext font-medium transition-colors">
              Showing <span className="font-bold text-vw-text">{startIndex + 1}</span> to{' '}
              <span className="font-bold text-vw-text">
                {Math.min(startIndex + ITEMS_PER_PAGE, activeProjectsList.length)}
              </span>{' '}
              of <span className="font-bold text-vw-text">{activeProjectsList.length}</span> projects
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handlePrevPage}
                disabled={currentPage === 1}
                className="px-3 py-1.5 rounded-lg border border-vw-border bg-transparent text-vw-subtext hover:bg-brand-primary/5 hover:text-brand-primary disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-vw-subtext disabled:cursor-not-allowed transition-colors cursor-pointer flex items-center gap-1 font-semibold"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              <button
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 rounded-lg border border-vw-border bg-transparent text-vw-subtext hover:bg-brand-primary/5 hover:text-brand-primary disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-vw-subtext disabled:cursor-not-allowed transition-colors cursor-pointer flex items-center gap-1 font-semibold"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DLDActiveProjects;