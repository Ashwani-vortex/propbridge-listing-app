import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const fullProjectData = [
  { id: 1, project: "Maybach Six", area: "BUSINESS PARK", sales: "475", price: "AED 1.7M", sqft: "AED 3,687", config: "Studio" },
  { id: 2, project: "Binghatti Vintage", area: "MAJAN", sales: "470", price: "AED 0.8M", sqft: "AED 1,694", config: "Studio" },
  { id: 3, project: "Hado By Beyond", area: "Palm Deira", sales: "386", price: "AED 3.7M", sqft: "AED 3,287", config: "1 B/R" },
  { id: 4, project: "Shahrukhz by Danube", area: "TECOM SITE A", sales: "351", price: "AED 3.0M", sqft: "AED 4,172", config: "NA" },
  { id: 5, project: "DAMAC ISLANDS 2 – BAHAMAS 2", area: "Al Yelayiss 1", sales: "311", price: "AED 3.2M", sqft: "AED 1,799", config: "4 B/R" },
  { id: 6, project: "DAMAC ISLANDS 2 – BAHAMAS 1", area: "Al Yelayiss 1", sales: "305", price: "AED 3.2M", sqft: "AED 1,765", config: "4 B/R" },
  { id: 7, project: "Binghatti Cullinan", area: "SAMA AL JADAF", sales: "263", price: "AED 1.2M", sqft: "AED 2,184", config: "Studio" },
  { id: 8, project: "WINDSOR HOUSE", area: "Madinat Al Mataar", sales: "253", price: "AED 1.5M", sqft: "AED 1,467", config: "1 B/R" },
  { id: 9, project: "DAMAC ISLANDS 2 - BERMUDA", area: "Al Yelayiss 1", sales: "248", price: "AED 3.3M", sqft: "AED 1,821", config: "4 B/R" },
  { id: 10, project: "DAMAC ISLANDS 2 - CUBA", area: "Al Yelayiss 1", sales: "236", price: "AED 3.4M", sqft: "AED 1,754", config: "4 B/R" },
  { id: 11, project: "DAMAC ISLANDS 2 - MAUI", area: "Al Yelayiss 1", sales: "224", price: "AED 3.5M", sqft: "AED 1,866", config: "4 B/R" },
  { id: 12, project: "Creek Haven", area: "Al Khairan First", sales: "212", price: "AED 2.7M", sqft: "AED 2,754", config: "1 B/R" },
  { id: 13, project: "Breez by Danube", area: "DUBAI MARITIME CITY", sales: "201", price: "AED 2.0M", sqft: "AED 3,509", config: "Studio" },
  { id: 14, project: "Creek Bay", area: "Al Khairan First", sales: "192", price: "AED 3.3M", sqft: "AED 2,831", config: "1 B/R" },
  { id: 15, project: "SIERRA BY IMAN", area: "MOTOR CITY", sales: "192", price: "AED 1.5M", sqft: "AED 1,576", config: "1 B/R" },
  { id: 16, project: "DAMAC ISLANDS 2 - BARBADOS 1", area: "Al Yelayiss 1", sales: "191", price: "AED 3.4M", sqft: "AED 1,861", config: "4 B/R" },
  { id: 17, project: "Samana Boulevard Heights", area: "DUBAI LAND RESIDENCE COMPLEX", sales: "184", price: "AED 0.9M", sqft: "AED 1,585", config: "Studio" },
  { id: 18, project: "Nourelle", area: "Um Suqaim Third", sales: "183", price: "AED 4.3M", sqft: "AED 2,860", config: "2 B/R" },
  { id: 19, project: "DAMAC ISLANDS 2 - BARBADOS 2", area: "Al Yelayiss 1", sales: "172", price: "AED 3.4M", sqft: "AED 1,827", config: "4 B/R" },
  { id: 20, project: "Kanyon By Beyond", area: "Madinat Dubai Almelaheyah", sales: "167", price: "AED 3.1M", sqft: "AED 2,960", config: "1 B/R" },
  { id: 21, project: "DAMAC RIVERSIDE VIEWS - AZURE 2", area: "Dubai Investment Park Second", sales: "167", price: "AED 1.1M", sqft: "AED 1,466", config: "1 B/R" },
  { id: 22, project: "Terra Gardens", area: "Madinat Al Mataar", sales: "162", price: "AED 2.1M", sqft: "AED 2,088", config: "2 B/R" },
  { id: 23, project: "DAMAC ISLANDS 2 - TAHITI 2", area: "Al Yelayiss 1", sales: "161", price: "AED 3.7M", sqft: "AED 1,802", config: "4 B/R" },
  { id: 24, project: "Palace Residences Hillside A", area: "Hadaeq Sheikh Mohammed Bin Rashid", sales: "153", price: "AED 2.6M", sqft: "AED 2,527", config: "2 B/R" },
  { id: 25, project: "DAMAC ISLANDS 2 - TAHITI 1", area: "Al Yelayiss 1", sales: "125", price: "AED 3.8M", sqft: "AED 1,824", config: "5 B/R" },
  { id: 26, project: "Palm Central Private Residences - Frond M", area: "Palm Jabal Ali", sales: "123", price: "AED 6.4M", sqft: "AED 3,467", config: "2 B/R" },
  { id: 27, project: "Avarra by Palace", area: "BUSINESS BAY", sales: "122", price: "AED 4.8M", sqft: "AED 3,398", config: "1 B/R" },
  { id: 28, project: "Lyvia by Palace", area: "Al Khairan First", sales: "119", price: "AED 2.8M", sqft: "AED 2,599", config: "1 B/R" },
  { id: 29, project: "City Walk Crestlane 4", area: "Al Wasl", sales: "110", price: "AED 4.4M", sqft: "AED 3,343", config: "2 B/R" },
  { id: 30, project: "Franck Muller Yachting", area: "DUBAI MARITIME CITY", sales: "104", price: "AED 2.0M", sqft: "AED 2,423", config: "Studio" },
];

const HottestProjectsTable = ({ data }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  const projectsList = data && data.length > 0 ? data : fullProjectData;
  const totalPages = Math.ceil(projectsList.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedData = projectsList.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handlePrevPage = () => {
    setCurrentPage(prev => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage(prev => Math.min(prev + 1, totalPages));
  };

  return (
    <div className="bg-vw-card border border-vw-border p-8 rounded-2xl shadow-sm font-sans transition-colors duration-200">
      <div className="mx-auto">
        <div className="mb-6 flex justify-between items-end">
          <div>
            <h2 className="text-xl font-bold text-vw-text transition-colors">Hottest Projects by Actual DLD Sales</h2>
            <p className="text-sm text-vw-subtext mt-1 transition-colors">
              Ranked by real transaction count — not listings, but actual registered sales
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-vw-border text-[13px] text-vw-subtext font-medium transition-colors">
                <th className="pb-4 font-normal w-12">#</th>
                <th className="pb-4 font-normal">Project</th>
                <th className="pb-4 font-normal">Area</th>
                <th className="pb-4 font-normal text-right px-4">DLD Sales</th>
                <th className="pb-4 font-normal text-right px-4">Avg Price</th>
                <th className="pb-4 font-normal text-right px-4">Price/sqft</th>
                <th className="pb-4 font-normal text-right">Top Config</th>
              </tr>
            </thead>
            <tbody className="text-[13px]">
              {paginatedData.map((item) => (
                <tr key={item.id} className="border-b border-vw-border/50 last:border-0 hover:bg-brand-primary/5 transition-colors">
                  <td className="py-4 text-brand-primary font-[800]">{item.id}</td>
                  <td className="py-4 font-bold text-vw-text transition-colors">{item.project}</td>
                  <td className="py-4 text-vw-subtext uppercase tracking-tight text-[11px] transition-colors">{item.area}</td>
                  <td className="py-4 text-right px-4">
                    <span className={`inline-block px-3 py-1 rounded-full font-bold text-[12px] 
                      ${item.id <= 3 
                        ? 'bg-brand-primary/10 text-brand-primary border border-brand-primary/20' 
                        : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'}`}>
                      {item.sales}
                    </span>
                  </td>
                  <td className="py-4 text-right px-4 font-medium text-brand-primary">{item.price}</td>
                  <td className="py-4 text-right px-4 text-vw-text font-medium transition-colors">{item.sqft}</td>
                  <td className="py-4 text-right text-vw-subtext font-medium transition-colors">{item.config}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-vw-border text-[13px] no-print">
            <div className="text-vw-subtext font-medium transition-colors">
              Showing <span className="font-bold text-vw-text">{startIndex + 1}</span> to{' '}
              <span className="font-bold text-vw-text">
                {Math.min(startIndex + ITEMS_PER_PAGE, projectsList.length)}
              </span>{' '}
              of <span className="font-bold text-vw-text">{projectsList.length}</span> projects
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

export default HottestProjectsTable;