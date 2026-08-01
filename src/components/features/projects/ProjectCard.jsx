import React, { useState } from 'react';
import { Heart, Scale, FolderPlus } from 'lucide-react';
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

const ProjectCard = ({ 
  project, 
  onProjectClick, 
  isFavorited, 
  onToggleFavorite, 
  showActions = true,
  showFavorite = true,
  showCompare = true,
  showCollection = true
}) => {
  const { toggleCompare, isInCompare } = useProjects();
  const { collections = [], addToCollection, removeFromCollection, createCollection } = useCollections();
  const { addToast } = useToast();
  
  const [showDropdown, setShowDropdown] = useState(false);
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

  const handleFavoriteClick = (e) => {
    e.stopPropagation();
    if (onToggleFavorite) {
      onToggleFavorite(project);
    }
  };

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
      className="luxury-card group"
      onClick={() => onProjectClick(project)}
    >
      {/* Image Section */}
      <div className="card-image-container">
        <div className="absolute inset-0 w-full h-full transition-transform duration-500 group-hover:scale-108 scale-[1.01] will-change-transform">
          {project.media?.coverImage ? (
            <img
              src={project.media.coverImage}
              alt={project.title}
              className="w-full h-full object-cover"
              onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=800'; }}
            />
          ) : (
            <div className="luxury-fallback">
              <span className="luxury-fallback-icon">✦</span>
              <span className="luxury-fallback-text">{devName}</span>
            </div>
          )}
          
          {/* Overlay gradient mask inside the scaling wrapper */}
          <div className="card-overlay" />
        </div>

        {/* Dynamic Status Badge */}
        <span className="card-badge-top-left">
          {badgeText}
        </span>

        {/* Action Buttons overlay */}
        {showActions && (
          <div className="absolute top-[15px] right-[15px] flex items-center gap-1.5 z-[5]" onClick={(e) => e.stopPropagation()}>
            {/* Favorite Button */}
            {showFavorite && (
              <button 
                onClick={handleFavoriteClick}
                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer ${
                  isFavorited 
                    ? 'bg-[#ef4444] border-[#ef4444] text-white shadow-[0_0_10px_rgba(239,68,68,0.4)]' 
                    : 'bg-[#0b0e14]/60 border-white/10 text-slate-300 hover:bg-[#d4af37] hover:border-[#d4af37] hover:text-black hover:shadow-[0_0_10px_rgba(212,175,55,0.3)] backdrop-blur-[6px]'
                }`}
                title={isFavorited ? "Remove from favorites" : "Add to favorites"}
              >
                <Heart className={`w-3.5 h-3.5 ${isFavorited ? 'fill-current' : ''}`} />
              </button>
            )}

            {/* Compare Button */}
            {showCompare && (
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
            )}

            {/* Collection/Save Button */}
            {showCollection && (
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

                {/* Collection Dropdown */}
                {showDropdown && (
                  <div 
                    className="absolute top-[38px] right-0 w-[200px] bg-[#161b26]/95 backdrop-blur-xl border border-white/[0.08] rounded-xl shadow-[0_10px_30px_rgba(0,0,0,0.5),0_0_15px_rgba(212,175,55,0.1)] z-[10] p-2 animate-in fade-in slide-in-from-top-2 duration-200"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="text-[9px] font-bold text-[#d4af37] uppercase tracking-wider px-2 py-1.5 border-b border-white/[0.05] mb-1.5 text-left">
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
            )}
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="card-content">
        <div className="flex items-center justify-between mb-1.5">
          <span className="font-outfit text-[#d4af37] text-[0.8rem] font-bold uppercase tracking-[0.1em] leading-tight">
            {devName}
          </span>
          <span className="font-outfit text-[0.7rem] uppercase tracking-wider font-semibold text-slate-400 dark:text-slate-500 leading-tight">
            {projectType}
          </span>
        </div>
        
        <h3 className="card-title group-hover:text-[#d4af37] transition-colors duration-300">
          {project.title && project.title.length > 30
            ? `${project.title.substring(0, 30)}...`
            : project.title}
        </h3>
        
        <div className="card-location">
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-slate-400 dark:fill-[#94a3b8] shrink-0"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
          <span className="truncate">{locationText}</span>
        </div>

        {/* Footer section */}
        <div className="card-footer">
          <div className="card-price-container">
            <span className="price-label">Investment Starts</span>
            <span className="card-price">
              {formatPrice(project.price, project.priceMax)}
            </span>
          </div>
          <button className="card-action-btn text-[#d4af37] group-hover:text-black transition-all duration-300">
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
