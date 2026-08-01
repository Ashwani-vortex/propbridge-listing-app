import React from 'react';
import { Heart } from 'lucide-react';

const formatPrice = (p) => {
  if (!p || p === 0) return 'TBA';
  if (p >= 1_000_000) return `AED ${(p / 1_000_000).toFixed(1)}M`;
  return `AED ${p.toLocaleString()}`;
};

const uniqueBeds = (ur) => {
  if (!ur || !ur.length) return [];
  return [...new Set(ur)].sort((a, b) => a - b);
};

export default function MinimalProjectListRow({ project, onProjectClick, isFavorited, onToggleFavorite }) {
  const beds = uniqueBeds(project.rooms || project._raw?.rooms);

  const getStr = (val) => {
    if (!val) return '';
    if (typeof val === 'string') return val;
    if (typeof val === 'object') return val.name || val.en || val.ar || '';
    return String(val);
  };

  const commName = getStr(project.location?.community || project.community);

  return (
    <div
      onClick={() => onProjectClick(project)}
      className="group flex items-center gap-4 p-3 bg-white dark:bg-[#1a1f33] border border-slate-200/60 dark:border-white/5 rounded-xl cursor-pointer transition-all duration-300 hover:shadow-md dark:hover:shadow-none hover:border-slate-350 dark:hover:border-white/10"
    >
      {/* Image */}
      <div className="w-[100px] h-[70px] rounded-lg overflow-hidden flex-shrink-0 bg-slate-100 dark:bg-slate-900/50">
        {project.media?.coverImage ? (
          <img
            src={project.media.coverImage}
            alt={project.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=200'; }}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#c9a84c10] to-[#c9a84c20]" />
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-bold text-slate-800 dark:text-[#f0f0f0] mb-0.5 truncate transition-colors leading-tight">{project.title}</h3>
        <p className="text-xs text-slate-400 dark:text-[#8892a4] transition-colors truncate">
          {commName ? `${commName}, Dubai` : 'Dubai'}
        </p>
      </div>

      {/* Stats/Metrics (Minimal) */}
      <div className="hidden sm:flex items-center gap-2">
        <span className="px-2 py-[2px] rounded text-[10px] bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/[0.03] text-slate-500 dark:text-[#8892a4] font-bold uppercase transition-colors">
          {project.type?.sub || 'Apartments'}
        </span>
        {beds.length > 0 && (
          <span className="px-2 py-[2px] rounded text-[10px] bg-[#c9a84c0a] border border-[#c9a84c15] text-[#a38847] dark:text-[#c9a84c] font-bold transition-colors">
            {beds.join(', ')} BR
          </span>
        )}
      </div>

      {/* Price */}
      <div className="text-[15px] font-extrabold font-mono text-[#a38847] dark:text-[#c9a84c] text-right flex-shrink-0 pl-2">
        {formatPrice(project.price)}
      </div>

      {/* Actions */}
      <div className="flex items-center flex-shrink-0 pl-2">
        {/* <button
          onClick={(e) => { e.stopPropagation(); onToggleFavorite(project); }}
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
            isFavorited ? 'text-red-500 bg-red-500/10' : 'text-slate-400 hover:text-slate-650 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
        </button> */}
      </div>
    </div>
  );
}
