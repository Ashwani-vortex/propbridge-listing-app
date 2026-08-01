import React, { useState } from 'react';
import { Heart, Scale, FolderPlus, Download } from 'lucide-react';
import { useProjects } from '../../../context/ProjectContext';
import { useCollections } from '../../../context/CollectionContext';
import { useToast } from '../../../context/ToastContext';

const formatPrice = (p, pMax) => {
  if (!p || p === 0) return 'TBA';
  
  const formatSingle = (val) => {
    if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
    return val.toLocaleString();
  };

  if (pMax && pMax > p) {
    return `AED ${formatSingle(p)} - ${formatSingle(pMax)}`;
  }
  return `AED ${formatSingle(p)}`;
};

const uniqueBeds = (ur) => {
  if (!ur || !ur.length) return [];
  return [...new Set(ur)].sort((a, b) => a - b);
};

const ProjectListRow = ({ project, onProjectClick, isFavorited, onToggleFavorite, onGenerateBrochure }) => {
  const { toggleCompare, isInCompare } = useProjects();
  const { collections = [], addToCollection, removeFromCollection, createCollection } = useCollections();
  const { addToast } = useToast();
  
  const [showDropdown, setShowDropdown] = useState(false);
  
  const beds = uniqueBeds(project.rooms);
  const inCompare = isInCompare(project.id);

  const getStr = (val) => {
    if (!val) return '';
    if (typeof val === 'string') return val;
    if (typeof val === 'object') return val.name || val.en || val.ar || '';
    return String(val);
  };

  const devName = typeof project.developer === 'object' && project.developer !== null
    ? (project.developer.name || project.developer.en || '-')
    : (project.developer || '-');

  const commName = getStr(project.location?.community || project.community);
  const cityName = getStr(project.location?.city || project.emirate || 'Dubai');
  const locationText = commName ? `${commName} · ${cityName}` : cityName;

  const completionStatus = project.status?.completionStatus || project.completion_status;
  const badgeText = completionStatus === 'completed' || completionStatus === 'ready' 
    ? 'Handover Ready' 
    : 'Off-Plan';

  const projectType = typeof project.type === 'object' && project.type !== null
    ? (project.type.sub || project.type.main || '-')
    : (project.type || '-');

  const handleCompareClick = (e) => {
    e.stopPropagation();
    toggleCompare(project);
  };

  const handleCollectionClick = (e) => {
    e.stopPropagation();
    setShowDropdown(!showDropdown);
  };

  return (
    <div
      className="group flex flex-col sm:flex-row items-stretch sm:items-center gap-4 p-4 bg-white dark:bg-[#161b26]/60 border border-slate-200/50 dark:border-white/[0.08] rounded-2xl cursor-pointer transition-all duration-300 shadow-sm hover:shadow-[0_10px_30px_rgba(0,0,0,0.3),0_0_15px_rgba(212,175,55,0.08)] hover:border-[#d4af37]/35 relative"
      onClick={() => onProjectClick(project)}
    >
      {/* Image Container */}
      <div className="w-full sm:w-[130px] h-[160px] sm:h-[90px] rounded-xl overflow-hidden flex-shrink-0 bg-slate-100 dark:bg-[#111520] relative">
        <img
          src={project.media?.coverImage}
          alt={project.title}
          className="w-full h-full object-cover transition-transform duration-550 group-hover:scale-108"
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=200'; }}
        />
        <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#0b0e14]/75 border border-white/5 text-white text-[9px] font-bold uppercase tracking-wider block sm:hidden">
          {badgeText}
        </div>
      </div>

      {/* Info Column */}
      <div className="flex-1 min-w-0 flex flex-col justify-center">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="font-outfit text-[#d4af37] text-[9px] font-bold uppercase tracking-[0.1em] leading-tight">
            {devName}
          </span>
          <span className="text-slate-350 dark:text-slate-700 text-[9px]">•</span>
          <span className="font-outfit text-slate-400 dark:text-slate-500 text-[9px] font-bold uppercase tracking-wide">
            {projectType}
          </span>
        </div>
        
        <h3 className="font-outfit text-[16px] font-semibold text-slate-800 dark:text-slate-100 mb-0.5 truncate transition-colors group-hover:text-[#d4af37]">
          {project.title}
        </h3>
        
        <p className="text-xs text-slate-500 dark:text-[#94a3b8] mb-2.5 flex items-center gap-1">
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-slate-400 dark:fill-[#94a3b8] shrink-0"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
          <span className="truncate">{locationText}</span>
        </p>
        
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-outfit text-[15px] font-bold text-slate-800 dark:text-[#f8fafc] group-hover:text-[#d4af37] transition-colors leading-tight">
            {formatPrice(project.price, project.priceMax)}
          </span>
          
          <div className="flex gap-1.5 items-center">
            <span className="px-2 py-0.5 rounded-md text-[9px] bg-[#d4af37]/10 text-[#d4af37] font-bold tracking-wide">
              {badgeText}
            </span>
            {beds.length > 0 && (
              <span className="px-2 py-0.5 rounded-md text-[9px] bg-violet-500/10 text-violet-500 dark:text-violet-400 font-bold tracking-wide">
                {beds.join(', ')} BR
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Action buttons section */}
      <div className="flex sm:flex-col items-center justify-end gap-2 flex-shrink-0 pt-4 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-white/[0.05]" onClick={(e) => e.stopPropagation()}>
        <div className="flex gap-1.5">
          {/* Favorite button */}
          <button
            onClick={(e) => { e.stopPropagation(); onToggleFavorite(project); }}
            className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer ${
              isFavorited 
                ? 'bg-[#ef4444] border-[#ef4444] text-white shadow-[0_0_10px_rgba(239,68,68,0.4)]' 
                : 'bg-[#0b0e14]/60 border-white/10 text-slate-300 hover:bg-[#d4af37] hover:border-[#d4af37] hover:text-black hover:shadow-[0_0_10px_rgba(212,175,55,0.3)] backdrop-blur-[6px]'
            }`}
            title={isFavorited ? "Remove from favorites" : "Add to favorites"}
          >
            <Heart className={`w-3.5 h-3.5 ${isFavorited ? 'fill-current' : ''}`} />
          </button>
          
          {/* Brochure button */}
          <button
            onClick={(e) => { e.stopPropagation(); onGenerateBrochure(e, project); }}
            className="w-8 h-8 rounded-full border border-white/10 bg-[#0b0e14]/60 text-slate-300 hover:bg-[#d4af37] hover:border-[#d4af37] hover:text-black hover:shadow-[0_0_10px_rgba(212,175,55,0.3)] backdrop-blur-[6px] flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer"
            title="Generate Brochure"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          
          {/* Compare button */}
          <button
            onClick={handleCompareClick}
            className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer ${
              inCompare 
                ? 'bg-[#d4af37] border-[#d4af37] text-black shadow-[0_0_10px_rgba(212,175,55,0.4)]' 
                : 'bg-[#0b0e14]/60 border-white/10 text-slate-300 hover:bg-[#d4af37] hover:border-[#d4af37] hover:text-black hover:shadow-[0_0_10px_rgba(212,175,55,0.3)] backdrop-blur-[6px]'
            }`}
            title={inCompare ? "Remove from comparison" : "Add to comparison"}
          >
            <Scale className="w-3.5 h-3.5" />
          </button>

          {/* Collection dropdown button */}
          <div className="relative">
            <button
              onClick={handleCollectionClick}
              className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer ${
                showDropdown 
                  ? 'bg-[#d4af37] border-[#d4af37] text-black shadow-[0_0_10px_rgba(212,175,55,0.4)]' 
                  : 'bg-[#0b0e14]/60 border-white/10 text-slate-300 hover:bg-[#d4af37] hover:border-[#d4af37] hover:text-black hover:shadow-[0_0_10px_rgba(212,175,55,0.3)] backdrop-blur-[6px]'
              }`}
              title="Save to collection"
            >
              <FolderPlus className="w-3.5 h-3.5" />
            </button>

            {/* Collections Dropdown */}
            {showDropdown && (
              <div 
                className="absolute bottom-[38px] right-0 w-[200px] bg-[#161b26]/95 backdrop-blur-xl border border-white/[0.08] rounded-xl shadow-[0_-10px_30px_rgba(0,0,0,0.5),0_0_15px_rgba(212,175,55,0.1)] z-[10] p-2 animate-in fade-in slide-in-from-bottom-2 duration-200"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="text-[9px] font-bold text-[#d4af37] uppercase tracking-wider px-2 py-1.5 border-b border-white/[0.05] mb-1 text-left">
                  Save to Collection
                </div>
                
                <div className="max-h-[120px] overflow-y-auto space-y-0.5 no-scrollbar">
                  {collections.map(c => {
                    const inCollection = c.projectIds?.includes(String(project.i || project.id));
                    return (
                      <button
                        key={c.id}
                        onClick={async () => {
                          try {
                            if (inCollection) {
                              await removeFromCollection(c.id, String(project.i || project.id));
                              addToast?.(`Removed from ${c.name}`, 'info');
                            } else {
                              await addToCollection(c.id, project);
                              addToast?.(`Added to ${c.name}`, 'success');
                            }
                          } catch (error) {
                            addToast?.(error?.message || 'Unable to update collection.', 'error');
                          }
                        }}
                        className="w-full text-left px-2 py-1.5 rounded-lg text-[10px] font-semibold hover:bg-white/[0.04] flex items-center justify-between text-slate-350 hover:text-white transition-colors border-0 bg-transparent cursor-pointer"
                      >
                        <span className="truncate pr-1">{c.name}</span>
                        {inCollection ? <span className="text-[#d4af37]">✓</span> : ''}
                      </button>
                    );
                  })}
                  {collections.length === 0 && (
                    <div className="text-[10px] text-slate-500 text-center py-2 italic">
                      No collections yet.
                    </div>
                  )}
                </div>

                <button
                  onClick={async () => {
                    const name = prompt('Enter new collection name:');
                    if (name && name.trim()) {
                      try {
                        const newCol = await createCollection(name.trim());
                        if (newCol?.id) {
                          await addToCollection(newCol.id, project);
                        }
                        addToast?.(`Created ${name} & added project!`, 'success');
                      } catch (error) {
                        addToast?.(error?.message || 'Unable to create collection.', 'error');
                      }
                    }
                  }}
                  className="w-full text-center mt-1.5 pt-1.5 border-t border-white/[0.05] text-[10px] font-bold text-[#d4af37] hover:underline flex items-center justify-center gap-1 border-b-0 bg-transparent cursor-pointer"
                >
                  + Create New
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectListRow;
