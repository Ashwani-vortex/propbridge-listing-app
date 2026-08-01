import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import RecentlyViewedBar from '../../components/features/projects/RecentlyViewedBar';
import ProjectsHeader from '../../components/features/projects/ProjectsHeader';
import SearchAndFilters from '../../components/features/projects/SearchAndFilters';
import SortAndViewBar from '../../components/features/projects/SortAndViewBar';
import ProjectCard from '../../components/features/projects/ProjectCard';
import ProjectListRow from '../../components/features/projects/ProjectListRow';
import MapView from '../../components/features/projects/MapView';
import DLDAnalytics from '../../components/features/projects/DLDAnalytics';
import InvestmentTools from '../../components/features/projects/investementTool/InvestmentTools';
import HotAreasAndDeals from '../../components/features/projects/hotArea/HotAreasAndDeals';
import { useFetchProjects } from '../../hooks/useFetchProjects';
import { useProjectFiltersQuery } from '../../hooks/queries/useFilterQueries';
import { useDldAnalyticsQuery } from '../../hooks/queries/useHotAreasQueries';
import CompareBar from '../../components/features/projects/CompareBar';
import CompareModal from '../../components/features/projects/CompareModal';
import GenerateBrochureModal from '../../components/features/listings/modals/GenerateBrochureModal';
import { useProjects } from '../../context/ProjectContext';
import Loader from '../../components/ui/Loader';
import { useToggleFavoriteProjectMutation } from '../../hooks/queries/useFavoritesCollectionsQueries';
import { useToast } from '../../context/ToastContext';

const ProjectsPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    recentlyViewed,
    addToRecentlyViewed,
    clearRecentlyViewed,
    compareList,
  } = useProjects();
  const { addToast } = useToast();
  const toggleFavoriteMutation = useToggleFavoriteProjectMutation();

  const {
    projects: allProjects,
    loading,
    error,
    totalCount,
    currentPage,
    setCurrentPage,
    perPage,
    filterOptions: searchFilterOptions,
    setProjectFavoriteState,
    refetch: refreshProjects,
  } = useFetchProjects();
 
  // Load dynamic project filters from dedicated API endpoint
  const { data: projectFilterOptions } = useProjectFiltersQuery();

  // Load dynamic DLD analytics total transaction count
  const { data: dldAnalyticsData } = useDldAnalyticsQuery({
    start_date: '2026-04-20',
    end_date: '2026-05-20',
  });
  const dldCount = dldAnalyticsData?.stats?.totalTransactions || 21744;

  const [activeTab, setActiveTab] = useState('projects');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('query') || '');
  const [filters, setFilters] = useState({
    type: searchParams.get('type') || '',
    status: searchParams.get('status') || '',
    beds: searchParams.get('beds') || '',
    developer: searchParams.get('developer') || '',
    area: searchParams.get('area') || '',
  });
  const [activeSort, setActiveSort] = useState(searchParams.get('sort') || 'default');
  const [viewMode, setViewMode] = useState('grid');
  const [isBrochureModalOpen, setIsBrochureModalOpen] = useState(false);
  const [selectedProjectForBrochureId, setSelectedProjectForBrochureId] = useState(null);
  const [selectedProjectForBrochureData, setSelectedProjectForBrochureData] = useState(null);
  const [jumpPage, setJumpPage] = useState('');

  const filterOptionsRef = React.useRef(projectFilterOptions);
  React.useEffect(() => {
    filterOptionsRef.current = projectFilterOptions;
  }, [projectFilterOptions]);

  React.useEffect(() => {
    const timeoutId = setTimeout(() => {
      // Find the developer in filterOptions by comparing both ID and Name
      const foundDev = (filterOptionsRef.current?.developers || []).find(d => 
        String(d.id || d.developer_id || '') === String(filters.developer) || 
        String(d.name || '') === String(filters.developer)
      );

      const rawDeveloperId = foundDev ? (foundDev.id || foundDev.developer_id) : undefined;
      const developerId = rawDeveloperId && !isNaN(Number(rawDeveloperId)) ? Number(rawDeveloperId) : undefined;
      const developerIds = developerId !== undefined ? [developerId] : [];
 
      // Build advanced parameters if active
      const adv = filters.advanced || {};
      const advParams = {};
      if (adv.priceMin) {
        advParams.price_min = Number(adv.priceMin);
        advParams.min_price = Number(adv.priceMin);
      }
      if (adv.priceMax) {
        advParams.price_max = Number(adv.priceMax);
        advParams.max_price = Number(adv.priceMax);
      }
      if (adv.areaMin) {
        advParams.area_min = Number(adv.areaMin);
        advParams.min_area = Number(adv.areaMin);
        advParams.size_min = Number(adv.areaMin);
        advParams.min_size = Number(adv.areaMin);
      }
      if (adv.areaMax) {
        advParams.area_max = Number(adv.areaMax);
        advParams.max_area = Number(adv.areaMax);
        advParams.size_max = Number(adv.areaMax);
        advParams.max_size = Number(adv.areaMax);
      }
      if (adv.beds && adv.beds.length > 0) {
        const mappedBeds = adv.beds.map(b => b === 'Studio' ? 0 : Number(b)).filter(Number.isFinite);
        advParams.bedrooms = mappedBeds;
        advParams.rooms = mappedBeds;
      }
      if (adv.propTypes && adv.propTypes.length > 0) {
        const normalizedTypes = adv.propTypes.map(t => t.toLowerCase().replace(/s$/, ''));
        advParams.project_types = normalizedTypes;
        advParams.project_type = normalizedTypes;
      }
      if (adv.status && adv.status !== 'All') {
        const mappedStatus = adv.status === 'Completed' ? 'completed' : 'under-construction';
        advParams.completion_statuses = [mappedStatus];
        advParams.completion_status = [mappedStatus];
      }
      if (adv.developer) {
        const foundAdvDev = (filterOptionsRef.current?.developers || []).find(d => d.name === adv.developer);
        const advDevId = foundAdvDev ? (foundAdvDev.id || foundAdvDev.developer_id) : undefined;
        const numericAdvDevId = advDevId && !isNaN(Number(advDevId)) ? Number(advDevId) : undefined;
        
        if (numericAdvDevId !== undefined) {
          advParams.developer_ids = [numericAdvDevId];
          advParams.developer_id = numericAdvDevId;
        } else {
          advParams.developer_name = adv.developer;
          advParams.developer = adv.developer;
        }
      }
      if (adv.location) {
        advParams.communities = [adv.location];
        advParams.community = adv.location;
      }
 
      refreshProjects({
        page: 0,
        query: searchQuery || undefined,
        sort_by: activeSort !== 'default' ? activeSort : undefined,
        
        // Project Type (Quick Filter)
        project_type: filters.type ? [filters.type] : undefined,
        project_types: filters.type ? [filters.type] : undefined,
        type: filters.type || undefined,
        
        // Completion Status (Quick Filter)
        completion_status: filters.status ? [filters.status] : undefined,
        completion_statuses: filters.status ? [filters.status] : undefined,
        status: filters.status || undefined,
        
        // Bedrooms (Quick Filter)
        bedrooms_min: filters.beds ? Number(String(filters.beds).replace('+', '')) || undefined : undefined,
        bedrooms: filters.beds ? [Number(String(filters.beds).replace('+', ''))] : undefined,
        beds: filters.beds ? Number(String(filters.beds).replace('+', '')) || undefined : undefined,
        
        // Developers (Quick Filter)
        developer_id: developerId,
        developer_ids: developerIds.length ? developerIds : undefined,
        developer: !developerId ? (filters.developer || undefined) : undefined,
        developer_name: !developerId ? (filters.developer || undefined) : undefined,
        
        // Communities (Quick Filter)
        communities: filters.area ? [filters.area] : undefined,
        community: filters.area || undefined,
        area: filters.area || undefined,
 
        // Merge Advanced Filters drawer parameters
        ...advParams,
      });
      setCurrentPage(0);
 
      const next = new URLSearchParams();
      if (searchQuery) next.set('query', searchQuery);
      if (filters.type) next.set('type', filters.type);
      if (filters.status) next.set('status', filters.status);
      if (filters.beds) next.set('beds', filters.beds);
      if (filters.developer) next.set('developer', String(filters.developer));
      if (filters.area) next.set('area', filters.area);
      if (activeSort && activeSort !== 'default') next.set('sort', activeSort);
      setSearchParams(next, { replace: true });
    }, 300);
 
    return () => clearTimeout(timeoutId);
  }, [searchQuery, filters, activeSort, refreshProjects, setCurrentPage, setSearchParams]);

  React.useEffect(() => {
    const compareParam = searchParams.get('compare');
    if (compareParam) {
      navigate(`/projects/compare?compare=${compareParam}`, { replace: true });
    }
  }, [searchParams, navigate]);

  const filtered = allProjects;

  const totalPages = Math.max(1, Math.ceil(totalCount / perPage));
  const goToPage = (page) => {
    if (page < 0 || page >= totalPages || page === currentPage) return;
    refreshProjects({ page });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProjectClick = (project) => {
    addToRecentlyViewed(project);
    navigate(`/projects/${project.id}`);
  };
  const handleToggleFavorite = async (projectOrId) => {
    const id = projectOrId?.id || projectOrId;
    const current = filtered.find((p) => String(p.id) === String(id));
    const isFavorite = Boolean(current?.is_favorite);
    try {
      await toggleFavoriteMutation.mutateAsync({ projectId: id, isFavorite });
      setProjectFavoriteState(id, !isFavorite);
      addToast(isFavorite ? 'Removed from favorites' : 'Added to favorites', isFavorite ? 'info' : 'success');
    } catch (error) {
      addToast(error?.message || 'Unable to update favorite.', 'error');
    }
  };
  const handleGenerateBrochure = (e, project) => {
    e.stopPropagation();
    setSelectedProjectForBrochureId(project.id);
    setSelectedProjectForBrochureData({
      id: project.id,
      title: project.title,
      developer: project.developer?.name,
      developerLogo: project.developer?.logo || project.developer?.logoUrl,
      image: project.media?.coverImage,
      photos: project.media?.photos || [],
      images: project.media?.photos || [],
      community: project.location?.community,
      city: project.location?.city,
      location: project.location,
      price: project.price,
      type: project.type?.main || project.type?.sub,
      bedrooms: project.rooms ? [...new Set(project.rooms)].sort((a, b) => a - b).join(', ') : '',
      rooms: project.rooms || [],
      size: project.area?.builtUp,
      area: project.area,
      sizeUnit: project.area?.unit || 'sqft',
      completionDate: project.status?.completionDate,
      completionStatus: project.status?.completionStatus,
      status: project.status,
      paymentPlan: project.paymentPlan || [],
    });
    setIsBrochureModalOpen(true);
  };

  return (
    <main className="flex-1 min-h-screen relative transition-all duration-500 bg-[#fcfbfa] dark:bg-[#0b0e14] dark:bg-[radial-gradient(circle_at_10%_20%,rgba(212,175,55,0.05)_0%,transparent_40%),radial-gradient(circle_at_90%_80%,rgba(22,27,38,0.8)_0%,transparent_50%)] py-6 md:py-10 overflow-hidden">
      {/* Premium Decorative Gold Glow Spheres */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] rounded-full bg-[#d4af37]/5 blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] rounded-full bg-[#d4af37]/3 blur-[150px] pointer-events-none -z-10" />

      <div className="vw-container max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6 md:space-y-8 relative">
        <RecentlyViewedBar items={recentlyViewed} onClear={clearRecentlyViewed} onProjectClick={handleProjectClick} />
        <ProjectsHeader activeTab={activeTab} setActiveTab={setActiveTab} totalProjects={totalCount} dldCount={dldCount} onRefresh={() => refreshProjects({ page: 0 })} />

        <div className="text-vw-text transition-colors duration-300">
          {activeTab === 'dld' && <div className="pt-4"><DLDAnalytics /></div>}
          {activeTab === 'investment' && <div className="pt-4"><InvestmentTools /></div>}
          {activeTab === 'hotareas' && <div className="pt-4"><HotAreasAndDeals /></div>}
        </div>

        {activeTab === 'projects' && (
          <>
            <div className="bg-white/40 dark:bg-[#161b26]/50 backdrop-blur-md rounded-2xl border border-slate-200/50 dark:border-white/[0.05] p-5">
              <SearchAndFilters
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                filters={filters}
                setFilters={setFilters}
                filterOptions={projectFilterOptions}
              />
            </div>
            
            <SortAndViewBar activeSort={activeSort} setActiveSort={setActiveSort} viewMode={viewMode} setViewMode={setViewMode} totalShowing={filtered.length} />
            
            {loading && <Loader text="Searching for amazing luxury projects..." />}

            {!loading && !error && viewMode === 'grid' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[25px] transition-all duration-300">
                {filtered.map((project) => (
                  <ProjectCard key={project.id} project={project} onProjectClick={handleProjectClick} isFavorited={Boolean(project.is_favorite)} onToggleFavorite={handleToggleFavorite} onGenerateBrochure={(e) => handleGenerateBrochure(e, project)} />
                ))}
              </div>
            )}

            {!loading && !error && viewMode === 'list' && (
              <div className="flex flex-col gap-4">
                {filtered.map((project) => (
                  <ProjectListRow key={project.id} project={project} onProjectClick={handleProjectClick} isFavorited={Boolean(project.is_favorite)} onToggleFavorite={handleToggleFavorite} onGenerateBrochure={(e) => handleGenerateBrochure(e, project)} />
                ))}
              </div>
            )}

            {!loading && !error && viewMode === 'map' && <MapView projects={filtered} onProjectClick={handleProjectClick} />}

            {!loading && !error && filtered.length === 0 && (
              <div className="text-center py-24 bg-white/40 dark:bg-[#161b26]/30 backdrop-blur-xl rounded-3xl border border-slate-200/50 dark:border-white/[0.06] shadow-lg text-vw-subtext">
                <svg viewBox="0 0 24 24" className="w-16 h-16 fill-[#d4af37]/80 mx-auto mb-4 opacity-90 filter drop-shadow-[0_0_8px_rgba(212,175,55,0.2)]"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v2z"/></svg>
                <h3 className="font-outfit text-xl font-bold text-slate-800 dark:text-[#f8fafc] mb-2">No Premium Projects Found</h3>
                <p className="text-sm max-w-sm mx-auto text-slate-500 dark:text-slate-400">Adjust your search terms or filters to explore the real estate catalog.</p>
              </div>
            )}

            {!loading && !error && totalCount > perPage && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 mt-12 border-t border-slate-200 dark:border-white/[0.06]">
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Page {currentPage + 1} of {totalPages} <span className="text-slate-300 dark:text-slate-600 mx-1.5">•</span> {totalCount} total projects</p>
                <div className="flex flex-wrap items-center gap-2">
                  <button onClick={() => goToPage(0)} disabled={currentPage === 0} className="px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed bg-white dark:bg-[#161b26]/60 border border-slate-200 dark:border-white/[0.08] hover:border-[#d4af37] dark:hover:border-[#d4af37] text-slate-700 dark:text-slate-300 hover:shadow-md hover:scale-[1.03] active:scale-95 cursor-pointer">First</button>
                  <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 0} className="px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed bg-white dark:bg-[#161b26]/60 border border-slate-200 dark:border-white/[0.08] hover:border-[#d4af37] dark:hover:border-[#d4af37] text-slate-700 dark:text-slate-300 hover:shadow-md hover:scale-[1.03] active:scale-95 cursor-pointer">Prev</button>
                  <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage >= totalPages - 1} className="px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed bg-white dark:bg-[#161b26]/60 border border-slate-200 dark:border-white/[0.08] hover:border-[#d4af37] dark:hover:border-[#d4af37] text-slate-700 dark:text-slate-300 hover:shadow-md hover:scale-[1.03] active:scale-95 cursor-pointer">Next</button>
                  <button onClick={() => goToPage(totalPages - 1)} disabled={currentPage >= totalPages - 1} className="px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed bg-white dark:bg-[#161b26]/60 border border-slate-200 dark:border-white/[0.08] hover:border-[#d4af37] dark:hover:border-[#d4af37] text-slate-700 dark:text-slate-300 hover:shadow-md hover:scale-[1.03] active:scale-95 cursor-pointer">Last</button>
                  
                  <div className="flex items-center gap-1.5 ml-2 pl-3 border-l border-slate-200 dark:border-white/[0.06]">
                    <input type="number" min={1} max={totalPages} placeholder="Page" value={jumpPage} onChange={(e) => setJumpPage(e.target.value)} className="w-14 px-3 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0b0e14]/65 text-slate-800 dark:text-[#f8fafc] focus:outline-none focus:border-[#d4af37] focus:ring-1 focus:ring-[#d4af37]/20 text-center font-medium shadow-sm transition-all" />
                    <button onClick={() => { const p = Number(jumpPage); if (p >= 1 && p <= totalPages) goToPage(p - 1); setJumpPage(''); }} className="px-4 py-2 rounded-xl text-xs font-bold bg-[#d4af37]/10 text-[#d4af37] dark:text-[#f3e5ab] border border-[#d4af37]/20 hover:bg-[#d4af37]/20 hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-sm">Go</button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        <CompareBar 
          onCompareNow={() => {
            const ids = compareList.map(p => p.id || p.i).join(',');
            navigate(`/projects/compare?compare=${ids}`);
          }} 
        />

        <GenerateBrochureModal
          isOpen={isBrochureModalOpen}
          onClose={() => {
            setIsBrochureModalOpen(false);
            setSelectedProjectForBrochureId(null);
            setSelectedProjectForBrochureData(null);
          }}
          data={selectedProjectForBrochureData || {}}
          projectId={selectedProjectForBrochureId}
        />
      </div>
    </main>
  );
};

export default ProjectsPage;



