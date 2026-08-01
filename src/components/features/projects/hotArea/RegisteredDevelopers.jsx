import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const developerData = [
  { name: "ATRINIA DEVELOPMENTS L.L.C", license: "993828", expires: "2026-10-16", phone: "043933853" },
  { name: "EYAAN INFRA DEVELOPMENT L.L.C", license: "1584542", expires: "2027-01-04" },
  { name: "MAJAN AL GHURAIR REAL ESTATE DEVELOPMENT L.L.C S.O.C", license: "1565710", expires: "2027-01-01" },
  { name: "LUXURY UNHID REAL ESTATE DEVELOPMENT L.L.C", license: "1581064", expires: "2027-01-01" },
  { name: "EMIRATES REPORTAGE DEVELOPMENT & INVESTMENT L.L.C. - DUBAI BRANCH", license: "1433068", expires: "2026-10-29" },
  { name: "AL SAUD REAL ESTATE DEVELOPMENT L.L.C", license: "1437643", expires: "2026-12-16" },
  { name: "SMART S A C R REAL ESTATE BROKERS L.L.C", license: "985108", expires: "2026-10-09", phone: "91552101038" },
  { name: "ANANTA SHINE DEVELOPERS L.L.C", license: "1589478", expires: "2027-01-08" },
  { name: "NBCC OVERSEAS REAL ESTATE L.L.C", license: "1493703", expires: "2026-04-22" },
  { name: "ASSET HOMES GLOBAL REAL ESTATE CONSULTANCY L.L.C", license: "1156233", expires: "2026-03-14" },
  { name: "GRAND GULF REAL ESTATE DEVELOPMENT L.L.C", license: "1523315", expires: "2026-07-01" },
  { name: "HAYAT LUXURY", license: "1474249", expires: "2026-02-28" },
  { name: "ALPINE PRIME REAL ESTATE DEVELOPMENT L.L.C", license: "1587681", expires: "2027-01-12" },
  { name: "PRESTIGE GARDENS REAL ESTATE DEVELOPMENT L.L.C", license: "1591488", expires: "2027-01-14" },
  { name: "NEOTERRA DPC DEVELOPMENTS L.L.C", license: "1589338", expires: "2027-01-13" },
  { name: "URBANICA DEVELOPMENTS L.L.C", license: "1591756", expires: "2027-01-14" },
  { name: "GOLDFAIR REALTY L.L.C", license: "1591946", expires: "2027-01-14" },
  { name: "ALSAJRI REAL ESTATE DEVELOPMENT L.L.C S.O.C", license: "1591912", expires: "2027-01-15" },
  { name: "L M G Development International LLC", license: "1593149", expires: "2027-01-19" },
  { name: "AL THARAA INTERNATIONAL REAL ESTATE DEVELOPMENT L.L.C", license: "1591248", expires: "2027-01-21" },
];

const RegisteredDevelopers = ({ data }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 8;

  const developersList = data && data.length > 0 ? data : developerData;
  const totalPages = Math.ceil(developersList.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedData = developersList.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handlePrevPage = () => {
    setCurrentPage(prev => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage(prev => Math.min(prev + 1, totalPages));
  };

  return (
    <div className="bg-vw-card p-8 rounded-2xl shadow-sm border border-vw-border font-sans transition-colors duration-200">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-vw-text flex items-center gap-2 transition-colors">
            DLD Registered Developers <span className="text-vw-subtext font-normal transition-colors">({developersList.length})</span>
          </h2>
          <p className="text-sm text-vw-subtext mt-1 transition-colors">
            Recently registered developers with DLD — verify license status
          </p>
        </div>

        {/* 4-Column Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {paginatedData.map((dev, index) => (
            <div 
              key={index} 
              className="bg-vw-input border border-vw-border rounded-[8px] p-4 hover:border-brand-primary/50 transition-all group cursor-default h-full flex flex-col justify-center"
            >
              <h3 className="text-[13px] font-[700] text-vw-text leading-tight mb-2 group-hover:text-brand-primary transition-colors">
                {dev.name}
              </h3>
              
              <div className="text-[11px] text-vw-subtext space-y-0.5 transition-colors">
                <p>
                  License: <span className="text-vw-subtext">{dev.license}</span>
                </p>
                <p>
                  Expires: <span className="text-vw-subtext">{dev.expires}</span>
                  {dev.phone && <span className="ml-1">· {dev.phone}</span>}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-vw-border text-[13px] no-print">
            <div className="text-vw-subtext font-medium transition-colors">
              Showing <span className="font-bold text-vw-text">{startIndex + 1}</span> to{' '}
              <span className="font-bold text-vw-text">
                {Math.min(startIndex + ITEMS_PER_PAGE, developersList.length)}
              </span>{' '}
              of <span className="font-bold text-vw-text">{developersList.length}</span> developers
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

export default RegisteredDevelopers;