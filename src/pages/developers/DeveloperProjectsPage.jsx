import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Building2, LayoutGrid, List } from 'lucide-react';
import Loader from '../../components/ui/Loader';
import { useProjects } from '../../context/ProjectContext';
import { useDeveloperPortfolio } from '../../hooks/queries/useDeveloperQueries';
import ProjectCard from '../../components/features/developers/MinimalProjectCard';
import ProjectListRow from '../../components/features/developers/MinimalProjectListRow';

const DeveloperProjectsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toggleFavorite, favorites } = useProjects();
  const [viewMode, setViewMode] = React.useState('grid');

  const [currentPage, setCurrentPage] = React.useState(0);
  const projectsPerPage = 9;

  // Fetch live developer profile and associated portfolio projects
  const { data: portfolio, isLoading: loadingPortfolio } = useDeveloperPortfolio(id);

  const developer = portfolio?.developer;
  const developerProjects = portfolio?.projects || [];

  React.useEffect(() => {
    setCurrentPage(0);
  }, [id]);

  const totalCount = developerProjects.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / projectsPerPage));

  const currentProjects = React.useMemo(() => {
    const start = currentPage * projectsPerPage;
    return developerProjects.slice(start, start + projectsPerPage);
  }, [developerProjects, currentPage]);

  const goToPage = (page) => {
    if (page < 0 || page >= totalPages || page === currentPage) return;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loadingPortfolio && developerProjects.length === 0) {
    return <Loader variant="page" text="Loading Developer Portfolio…" />;
  }

  if (!developer && !loadingPortfolio) {
    return (
      <div className="text-center py-20 min-h-[400px] flex flex-col items-center justify-center">
        <Building2 size={48} className="text-slate-300 dark:text-slate-700 mb-4" />
        <h2 className="text-2xl font-serif font-bold text-slate-800 dark:text-white">Developer portfolio not found</h2>
        <p className="text-sm text-slate-400 dark:text-slate-500 mt-2">The requested developer or portfolio could not be retrieved from the server.</p>
        <button 
          onClick={() => navigate('/developers')}
          className="mt-6 px-4 py-2 bg-[#ccab59]/10 text-[#ccab59] hover:bg-[#ccab59]/20 font-bold text-xs uppercase tracking-wider rounded-lg transition-all"
        >
          Back to Developers
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 py-4 animate-in fade-in duration-700">
      {/* Header / Breadcrumb */}
      <div className="flex flex-col gap-4">
        <button 
          onClick={() => navigate('/developers')}
          className="flex items-center gap-2 text-slate-400 hover:text-slate-650 dark:hover:text-slate-200 transition-colors w-fit"
        >
          <ChevronLeft size={18} />
          <span className="text-[14px] font-medium">Back to Developers</span>
        </button>

        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-white dark:bg-white/5 border border-slate-100 dark:border-slate-850 flex items-center justify-center overflow-hidden shadow-sm p-2">
            {developer?.logo ? (
              <img src={developer.logo} alt={developer.name} className="w-full h-full object-contain" />
            ) : (
              <Building2 size={32} className="text-slate-200 dark:text-slate-750" />
            )}
          </div>
          <div>
            <h1 className="text-[32px] md:text-[40px] font-serif font-bold text-slate-800 dark:text-white leading-tight">
              {developer?.name || 'Developer Portfolio'}
            </h1>
            <p className="text-[14px] text-slate-400 dark:text-slate-500 font-medium">
              {developerProjects.length} Projects in UAE
            </p>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-850">
        <h2 className="text-[18px] font-bold text-slate-800 dark:text-white">
          Portfolio Projects
        </h2>
        
        <div className="flex items-center p-1 bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-100 dark:border-slate-850">
          <button 
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-[#1a1c2e] text-[#ccab59] shadow-sm' : 'text-slate-400'}`}
          >
            <LayoutGrid size={18} />
          </button>
          <button 
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white dark:bg-[#1a1c2e] text-[#ccab59] shadow-sm' : 'text-slate-400'}`}
          >
            <List size={18} />
          </button>
        </div>
      </div>

      {/* Projects Grid/List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentProjects.map(project => (
            <ProjectCard 
              key={project.i || project.id} 
              project={project} 
              onProjectClick={() => navigate(`/projects/${project.i || project.id}`)}
              isFavorited={favorites.has(project.i || project.id)}
              onToggleFavorite={() => toggleFavorite(project)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {currentProjects.map(project => (
            <ProjectListRow 
              key={project.i || project.id} 
              project={project} 
              onProjectClick={() => navigate(`/projects/${project.i || project.id}`)}
              isFavorited={favorites.has(project.i || project.id)}
              onToggleFavorite={() => toggleFavorite(project)}
            />
          ))}
        </div>
      )}

      {developerProjects.length === 0 && !loadingPortfolio && (
        <div className="py-20 text-center text-slate-400 dark:text-slate-600 font-medium text-sm">
          No projects found for this developer.
        </div>
      )}

      {/* Premium Pagination Controls */}
      {totalCount > projectsPerPage && (
        <div className="flex flex-col items-center gap-3 mt-12 animate-in fade-in duration-300">
          <p className="text-[12px] font-medium font-sans text-slate-500 dark:text-[#8892a4]">
            Page {currentPage + 1} of {totalPages} • {totalCount} total projects
          </p>
          <div className="flex items-center gap-1.5">
            {/* Prev */}
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 0}
              className="px-3.5 py-2 rounded-lg text-[12px] font-[600] font-sans transition-all
                         disabled:opacity-30 disabled:cursor-not-allowed
                         bg-white dark:bg-[#1a1f35] border border-slate-200 dark:border-white/[0.08]
                         hover:border-[#ccab59]/50 text-slate-700 dark:text-[#f0f0f0] cursor-pointer"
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
                        ? 'bg-[#ccab59] text-white shadow-sm shadow-[#ccab59]/30'
                        : 'bg-white dark:bg-[#1a1f33] border border-slate-200 dark:border-white/[0.08] hover:border-[#ccab59]/50 text-slate-700 dark:text-[#f0f0f0]'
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
                         hover:border-[#ccab59]/50 text-slate-700 dark:text-[#f0f0f0] cursor-pointer"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeveloperProjectsPage;
