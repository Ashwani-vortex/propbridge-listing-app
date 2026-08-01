import React from 'react';

const DeveloperCard = ({ developer, onClick }) => {
  // Safe project list formatting
  const projectsList = developer.projects?.slice(0, 3).join(', ') || '';
  const moreCount = (developer.projectCount || 0) > 3 ? `+${(developer.projectCount || 0) - 3} more` : '';
  const subtitle = projectsList ? `${projectsList} ${moreCount}` : 'No projects listed';

  return (
    <div 
      onClick={onClick}
      className="bg-white dark:bg-[#1a1f35] border border-slate-200 dark:border-white/[0.08] rounded-xl p-[18px] cursor-pointer hover:border-slate-300 dark:hover:border-white/[0.15] transition-colors duration-200 shadow-sm dark:shadow-none"
    >
      <div className="flex items-center gap-[12px] mb-[12px]">
        <div className="relative overflow-hidden w-[44px] h-[44px] rounded-[10px] bg-slate-100 dark:bg-white/5 flex items-center justify-center flex-shrink-0">
          {developer.logo ? (
            <img 
              alt={developer.name} 
              src={developer.logo} 
              className="w-full h-full object-cover opacity-100 transition-opacity duration-400"
            />
          ) : (
             <span className="text-[16px] font-bold text-[#ccab59] opacity-40">
              {developer.name?.charAt(0)}
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[14px] font-[700] text-slate-800 dark:text-[#f0f0f0] truncate">
            {developer.name}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-[#8892a4]">
            {developer.projectCount || 0} projects
          </div>
        </div>
      </div>
      {/* <div className="text-[11px] text-slate-500 dark:text-[#8892a4] truncate">
        {subtitle}
      </div> */}
    </div>
  );
};

export default DeveloperCard;
