import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useFetchProjects } from '../../../hooks/useFetchProjects';
import ProjectCard from '../projects/ProjectCard';
import { useProjects } from '../../../context/ProjectContext';

const FeaturedProjects = () => {
  const navigate = useNavigate();
  const { addToRecentlyViewed } = useProjects();

  const { projects: rawProjects, loading } = useFetchProjects({ per_page: 8 });

  const projects = (rawProjects || []).slice(0, 8);

  const handleProjectClick = (project) => {
    addToRecentlyViewed(project);
    navigate(`/projects/${project.id}`);
  };

  return (
    <div className="mb-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-[18px]">
        <div className="flex items-center gap-[10px]">
          <div className="w-1 h-6 rounded-[2px] bg-[linear-gradient(rgb(201,168,76),rgb(245,158,11))]"></div>
          <h2 className="text-[22px] font-bold font-serif text-[#111424] dark:text-[#f0f0f0] m-0 transition-colors">Featured Projects</h2>
        </div>
        <button
          onClick={() => navigate('/projects')}
          className="px-4 py-2 rounded-[10px] border border-[#c9a84c2e] bg-transparent text-[#a38847] dark:text-[#c9a84c] text-[12px] font-semibold cursor-pointer transition-all hover:bg-[#c9a84c10] hover:border-[#c9a84c50]"
        >
          View All
        </button>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-[#1a1f33] border border-slate-200/60 dark:border-white/5 rounded-[16px] overflow-hidden p-4 animate-pulse"
            >
              <div className="h-[170px] bg-slate-200 dark:bg-white/5 rounded-[12px] mb-4" />
              <div className="h-4 bg-slate-200 dark:bg-white/5 rounded w-3/4 mb-2" />
              <div className="h-3 bg-slate-200 dark:bg-white/5 rounded w-1/2 mb-4" />
              <div className="h-4 bg-slate-200 dark:bg-white/5 rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-white dark:bg-[#1a1f33] border border-slate-200/60 dark:border-white/5 rounded-[16px] p-8 text-center text-slate-500 dark:text-slate-400">
          No featured projects available.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onProjectClick={handleProjectClick}
              showActions={false}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FeaturedProjects;