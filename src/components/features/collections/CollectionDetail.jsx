import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Folder, Search, Share2, Trash2, Package, LayoutGrid, List, Trash, Loader2 } from 'lucide-react';
import { useProjects } from '../../../context/ProjectContext';
import { useCollectionProjectsQuery } from '../../../hooks/queries/useFavoritesCollectionsQueries';
import { transformProjectData } from '../../../hooks/useFetchProjects';
import ProjectCard from '../projects/ProjectCard';
import ProjectListRow from '../projects/ProjectListRow';

const CollectionDetail = ({ collection, onBack, onShare, onDelete, onRemoveProject }) => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  
  const { allProjects, favorites, toggleFavorite } = useProjects();
  const { data: projectsRes, isLoading: isLoadingProjects } = useCollectionProjectsQuery(collection.id);

  // Filter projects belonging to this collection
  const collectionProjects = useMemo(() => {
    const list = Array.isArray(projectsRes?.data) 
      ? projectsRes.data 
      : (Array.isArray(projectsRes) ? projectsRes : []);
      
    if (list.length > 0) {
      return list.map(transformProjectData);
    }
    // If the collection object already stores the full project objects, use them directly!
    if (Array.isArray(collection.projects) && collection.projects.length > 0) {
      return collection.projects.map(transformProjectData);
    }
    // Fall back to filtering allProjects from context for backward compatibility
    return allProjects
      .filter(p => collection.projectIds?.some(id => String(id) === String(p.i || p.id)))
      .map(transformProjectData);
  }, [allProjects, collection.projectIds, collection.projects, projectsRes]);

  // Apply search query filter
  const filteredProjects = useMemo(() => {
    return collectionProjects.filter(p => 
      p.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.developer?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.location?.community?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [collectionProjects, searchQuery]);

  return (
    <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-right-4 duration-500 font-sans text-[#4A4A4A]">
      {/* Header Section */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 pb-6 border-b border-slate-100 dark:border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2.5 bg-white dark:bg-[#1a1c2e] border border-slate-100 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-white/10 transition-all shadow-sm flex items-center gap-2 text-[13px] font-bold text-slate-600 dark:text-slate-400 w-fit"
          >
            <ArrowLeft size={16} />
            Back
          </button>
          
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#ccab59]/10 flex items-center justify-center">
              <Folder size={24} className="text-[#ccab59]" />
            </div>
            <div className="flex flex-col">
              <h2 className="text-[24px] font-serif font-bold text-slate-800 dark:text-white leading-tight">
                {collection.name}
              </h2>
              <div className="flex items-center gap-2 text-[12px] text-slate-400 font-medium">
                <span>{collectionProjects.length || collection.items_count || 0} projects</span>
                <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
                <span>Created {collection.createdAt || collection.created_at || '-'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Actions & Filters */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search bar */}
          <div className="relative min-w-[200px] flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search in collection..."
              className="pl-10 pr-4 py-2.5 bg-white dark:bg-[#1a1c2e] border border-slate-100 dark:border-slate-800 rounded-xl text-[13px] text-slate-700 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ccab59]/20 transition-all w-full"
            />
          </div>

          {/* Grid/List toggler */}
          {collectionProjects.length > 0 && (
            <div className="flex items-center p-1 bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-100 dark:border-slate-850">
              <button 
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-[#1a1c2e] text-[#ccab59] shadow-sm' : 'text-slate-400'}`}
              >
                <LayoutGrid size={16} />
              </button>
              <button 
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white dark:bg-[#1a1c2e] text-[#ccab59] shadow-sm' : 'text-slate-400'}`}
              >
                <List size={16} />
              </button>
            </div>
          )}
          
          <button 
            onClick={() => onShare(collection)}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#ccab59]/10 text-[#ccab59] rounded-xl text-[13px] font-bold hover:bg-[#ccab59]/15 transition-all"
          >
            <Share2 size={15} />
            Share
          </button>
          
          <button 
            onClick={() => onDelete(collection.id)}
            className="flex items-center gap-2 px-5 py-2.5 bg-red-50 dark:bg-red-500/10 text-red-500 rounded-xl text-[13px] font-bold hover:bg-red-100 dark:hover:bg-red-500/20 transition-all border border-red-100 dark:border-red-500/20"
          >
            <Trash2 size={15} />
            Delete
          </button>
        </div>
      </div>

      {/* Main Content Section */}
      {isLoadingProjects ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-10 h-10 animate-spin text-[#ccab59] mb-4" />
          <p className="text-slate-500 font-medium">Loading collection projects...</p>
        </div>
      ) : collectionProjects.length === 0 ? (
        <div className="bg-white/50 dark:bg-[#1a1c2e]/20 border border-slate-100 dark:border-slate-800 rounded-[32px] p-24 flex flex-col items-center justify-center text-center animate-in fade-in duration-700">
          <div className="w-16 h-16 bg-slate-100 dark:bg-white/5 rounded-2xl flex items-center justify-center mb-6">
            <Package size={32} className="text-slate-350 dark:text-slate-700" />
          </div>
          <p className="text-[15px] text-slate-500 dark:text-slate-400 font-medium max-w-[400px]">
            This collection is empty. Add projects from the Favorites or Projects page.
          </p>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="py-20 text-center text-slate-400 font-medium text-sm">
          No projects match your search query inside this collection.
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map(project => (
            <div key={project.i || project.id} className="relative group/col-card">
              <ProjectCard 
                project={project} 
                onProjectClick={() => navigate(`/projects/${project.i || project.id}`)}
                isFavorited={favorites.has(project.i || project.id)}
                onToggleFavorite={() => toggleFavorite(project)}
                showActions={false}
              />
              
              {/* Floating trash overlay to delete from collection */}
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveProject(project.i || project.id);
                }}
                className="absolute top-2 left-12 w-[30px] h-[30px] rounded-[8px] bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-lg transition-all opacity-0 group-hover/col-card:opacity-100 z-10 scale-90 group-hover/col-card:scale-100"
                title="Remove from Collection"
              >
                <Trash size={13} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filteredProjects.map(project => (
            <div key={project.i || project.id} className="relative group/col-list flex items-center w-full gap-2">
              <div className="flex-1 min-w-0">
                <ProjectListRow 
                  project={project} 
                  onProjectClick={() => navigate(`/projects/${project.i || project.id}`)}
                  isFavorited={favorites.has(project.i || project.id)}
                  onToggleFavorite={() => toggleFavorite(project)}
                />
              </div>
              
              {/* Collection Remove button */}
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveProject(project.i || project.id);
                }}
                className="w-10 h-10 bg-red-50 hover:bg-red-100 text-red-500 rounded-xl flex items-center justify-center transition-all border border-red-100/50 flex-shrink-0"
                title="Remove from Collection"
              >
                <Trash size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CollectionDetail;
