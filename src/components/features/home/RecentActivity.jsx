import React, { useMemo } from 'react';
import { ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useFetchProjects } from '../../../hooks/useFetchProjects';

const formatTimeAgo = (isoDate) => {
  if (!isoDate) return 'Recently';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Recently';

  const now = new Date();
  const diffMs = now - date;
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diffMs < minute) return 'Just now';
  if (diffMs < hour) return `${Math.floor(diffMs / minute)}m ago`;
  if (diffMs < day) return `${Math.floor(diffMs / hour)}h ago`;
  if (diffMs < 7 * day) return `${Math.floor(diffMs / day)}d ago`;

  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const toStatusLabel = (project) => {
  const completion = project?.status?.completionStatus || project?._raw?.status?.completion_status || '';
  const normalized = String(completion).toLowerCase();

  if (normalized.includes('completed') || normalized.includes('ready')) return 'Project completed';
  if (normalized.includes('under')) return 'Under construction';
  if (normalized.includes('launch')) return 'New launch';
  return 'Project updated';
};

const isPositiveStatus = (project) => {
  const completion = project?.status?.completionStatus || project?._raw?.status?.completion_status || '';
  const normalized = String(completion).toLowerCase();
  return !normalized.includes('delayed');
};

const RecentActivity = () => {
  const navigate = useNavigate();
  const { projects, loading } = useFetchProjects({
    per_page: 5,
    sort_by: 'updated_at',
    sort_order: 'desc',
  });

  const activities = useMemo(() => {
    const rows = Array.isArray(projects) ? projects.slice(0, 5) : [];

    return rows.map((project, idx) => {
      const raw = project?._raw || {};
      const projectId = project?.id || raw?.id;
      const projectName = project?.title || raw?.name || raw?.title || 'Unnamed Project';
      const developerName = project?.developer?.name || raw?.developer?.name || 'Developer';
      const locationName = project?.location?.community || project?.location?.city || 'Dubai';
      const statusLabel = toStatusLabel(project);
      const when = formatTimeAgo(raw?.updated_at || raw?.created_at || project?.status?.completionDate);

      return {
        id: projectId || `project-${idx}`,
        badge: idx + 1,
        title: projectName,
        subtitle: `${developerName} · ${locationName} · ${statusLabel}`,
        trend: when,
        isPositive: isPositiveStatus(project),
        canOpenProject: Boolean(projectId),
        projectId,
      };
    });
  }, [projects]);

  return (
    <div className="mb-[20px]">
      <div className="flex items-center gap-[10px] mb-[18px]">
        <div className="w-1 h-6 rounded-[2px] bg-[linear-gradient(rgb(239,68,68),rgb(245,158,11))]"></div>
        <h2 className="text-[22px] font-bold font-serif text-[#111424] dark:text-[#f0f0f0] m-0 transition-colors">Recent Activity</h2>
        <div className="w-2 h-2 rounded-full bg-[#10b981] ml-1.5 shadow-[0_0_8px_rgba(16,185,129,0.376)] animate-pulse"></div>
      </div>

      <div className="bg-white dark:bg-[#1a1f33] border border-slate-200/60 dark:border-white/5 rounded-[16px] overflow-hidden transition-colors">
        <div className="divide-y divide-slate-100 dark:divide-white/5">
          {loading ? (
            <div className="p-5 text-[13px] text-slate-500 dark:text-slate-400">Loading recent activity...</div>
          ) : activities.length === 0 ? (
            <div className="p-5 text-[13px] text-slate-500 dark:text-slate-400">No recent activity yet.</div>
          ) : (
            activities.map((item) => (
              <div
                key={item.id}
                className={`flex items-center p-[14px_20px] transition-all duration-150 gap-3.5 group ${item.canOpenProject ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-white/5' : 'cursor-default'}`}
                onClick={() => item.canOpenProject && navigate(`/projects/${item.projectId}`)}
              >
                <div className={`w-8 h-8 rounded-[8px] ${item.isPositive ? 'bg-[#10b98118] text-[#10b981]' : 'bg-[#ef444412] text-[#ef4444]'} flex items-center justify-center text-[13px] font-extrabold font-mono shrink-0 transition-transform group-hover:scale-110`}>
                  {item.badge}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="text-[14px] font-semibold text-[#111424] dark:text-[#f0f0f0] mb-0.5 truncate transition-colors">
                    {item.title}
                  </div>
                  <div className="text-[11px] text-slate-400 dark:text-[#8892a4] transition-colors truncate">
                    {item.subtitle}
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className={`flex items-center gap-4 px-2.5 py-1 rounded-[8px] ${item.isPositive ? 'bg-[#10b98112] text-[#10b981]' : 'bg-[#ef444412] text-[#ef4444]'} text-[12px] font-bold font-mono transition-colors`}>
                    {item.trend}
                  </div>
                  <div className="text-slate-300 dark:text-slate-600 opacity-40 group-hover:opacity-100 group-hover:text-[#c9a84c] transition-all">
                    <ExternalLink className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default RecentActivity;
