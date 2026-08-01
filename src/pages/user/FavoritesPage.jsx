import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import RecentlyViewedBar from '../../components/features/projects/RecentlyViewedBar';
import { useProjects }   from '../../context/ProjectContext';
import { Heart, Search, FileDown, FileText } from 'lucide-react';
import Loader from '../../components/ui/Loader';
import { useFavoriteProjectsQuery, useToggleFavoriteProjectMutation } from '../../hooks/queries/useFavoritesCollectionsQueries';
import { useToast } from '../../context/ToastContext';
import ProjectCard from '../../components/features/projects/ProjectCard';

const FavoritesPage = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { 
    recentlyViewed, 
    addToRecentlyViewed, 
    clearRecentlyViewed, 
  } = useProjects();

  const [searchQuery, setSearchQuery] = useState('');
  const { data: favoritesRes, isLoading } = useFavoriteProjectsQuery({ per_page: 50, page: 1 }, true);
  const toggleFavoriteMutation = useToggleFavoriteProjectMutation();

  const favoriteProjects = useMemo(() => {
    const rows = Array.isArray(favoritesRes?.data) ? favoritesRes.data : (Array.isArray(favoritesRes) ? favoritesRes : []);
    
    const resolveString = (val) => {
      if (!val) return '';
      if (typeof val === 'string') return val;
      if (typeof val === 'object' && val !== null) {
        return val.name || val.en || val.ar || '';
      }
      return String(val);
    };

    return rows.map((project) => {
      let devName = '-';
      if (project.developer) {
        devName = typeof project.developer === 'object' 
          ? (project.developer.name || project.developer.en || '-') 
          : project.developer;
      } else if (project.company) {
        devName = project.company.name || '-';
      }

      let commName = '-';
      if (project.location) {
        if (typeof project.location === 'object') {
          commName = resolveString(project.location.community || project.location.city || '-');
        } else {
          commName = resolveString(project.location);
        }
      } else {
        commName = resolveString(project.community || project.emirate || '-');
      }

      return {
        id: project.id,
        title: typeof project.title === 'string' ? project.title : (project.title?.en || project.title?.ar || 'Untitled Project'),
        developer: { name: devName },
        location: { community: commName },
        price: typeof project.price === 'number' ? project.price : (project.price?.value || 0),
        rooms: project.rooms || (project.bedrooms !== undefined ? [project.bedrooms] : []),
        media: {
          coverImage: project.media?.cover_photo || project.images?.[0] || project.image || null,
        },
      };
    });
  }, [favoritesRes]);

  const filteredFavorites = useMemo(() => {
    if (!searchQuery.trim()) return favoriteProjects;
    const q = searchQuery.toLowerCase();
    return favoriteProjects.filter(p => 
      p.title.toLowerCase().includes(q) || 
      p.developer?.name.toLowerCase().includes(q) ||
      (p.location?.community && p.location.community.toLowerCase().includes(q))
    );
  }, [favoriteProjects, searchQuery]);

  const handleProjectClick = (project) => {
    addToRecentlyViewed(project);
    navigate(`/projects/${project.id}`);
  };

  const handleToggleFavorite = async (projectOrId) => {
    const id = projectOrId?.id || projectOrId;
    try {
      await toggleFavoriteMutation.mutateAsync({ projectId: id, isFavorite: true });
      addToast('Removed from favorites', 'info');
    } catch (error) {
      addToast(error?.message || 'Unable to update favorite.', 'error');
    }
  };

  const renderProjectCard = (project) => (
    <ProjectCard
      key={project.id}
      project={project}
      onProjectClick={handleProjectClick}
      isFavorited={true}
      onToggleFavorite={handleToggleFavorite}
      showCompare={false}
      showCollection={false}
    />
  );

  return (
    <div className="w-full">
      {/* Recently Viewed */}
      <RecentlyViewedBar
        items={recentlyViewed}
        onClear={clearRecentlyViewed}
        onProjectClick={handleProjectClick}
      />

      {/* Header Area matching screenshot */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <h1 className="text-[32px] font-serif font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <span className="text-red-500">❤️</span> Favorites
          </h1>
          <p className="text-[13px] text-slate-400 font-medium">
            {favoriteProjects.length} saved {favoriteProjects.length === 1 ? 'project' : 'projects'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
            <input 
              type="text"
              placeholder="Search favorites..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg text-[13px] focus:outline-none focus:ring-1 focus:ring-[#ccab59] w-[200px]"
            />
          </div>
          {/* <button className="flex items-center gap-2 px-4 py-2 bg-[#fdf8e9] border border-[#f3e8c1] text-[#a38847] rounded-lg text-[13px] font-bold hover:bg-[#f9f1d0] transition-colors">
            <FileDown className="w-4 h-4" /> Export CSV
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-100 text-slate-500 rounded-lg text-[13px] font-bold hover:bg-slate-100 transition-colors">
            <FileText className="w-4 h-4 text-purple-400" /> Portfolio PDF
          </button> */}
        </div>
      </div>

      {isLoading && favoriteProjects.length === 0 ? (
        <Loader variant="section" text="Loading favorites…" />
      ) : favoriteProjects.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredFavorites.map(project => renderProjectCard(project))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400 dark:text-slate-500 bg-white/50 dark:bg-slate-800/20 rounded-3xl border border-dashed border-slate-200">
          <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800/50 rounded-full flex items-center justify-center mb-4">
            <Heart className="w-8 h-8 opacity-20" />
          </div>
          <p className="text-lg font-semibold mb-2">No favorites yet</p>
          <button onClick={() => navigate('/projects')} className="text-[#ccab59] font-bold hover:underline">Browse Projects</button>
        </div>
      )}
    </div>
  );
};

export default FavoritesPage;
