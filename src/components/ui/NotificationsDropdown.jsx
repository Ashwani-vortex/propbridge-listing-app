import React from 'react';
import { XCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useOpsAlertsQuery } from '../../hooks/queries/useOpsQueries';

const NotificationsDropdown = () => {
  const { data: alertsRes, isLoading } = useOpsAlertsQuery(true);

  const getAlertVisuals = (severity) => {
    const level = String(severity || '').toLowerCase();
    if (level === 'critical' || level === 'error') {
      return { icon: XCircle, iconColor: 'text-red-500 dark:text-red-400' };
    }
    if (level === 'warning') {
      return { icon: AlertTriangle, iconColor: 'text-amber-500 dark:text-amber-400' };
    }
    return { icon: CheckCircle2, iconColor: 'text-emerald-500 dark:text-emerald-400' };
  };

  const alertsList = Array.isArray(alertsRes)
    ? alertsRes
    : Array.isArray(alertsRes?.data)
      ? alertsRes.data
      : [];

  const recentNotifications = [...alertsList]
    .sort((a, b) => {
      const aTime = new Date(a?.timestamp || a?.time || a?.created_at || 0).getTime();
      const bTime = new Date(b?.timestamp || b?.time || b?.created_at || 0).getTime();
      return bTime - aTime;
    })
    .slice(0, 4)
    .map((alert, index) => {
      const { icon, iconColor } = getAlertVisuals(alert?.severity);
      return {
        id: alert?.id || `alert-${index}`,
        title: alert?.message || alert?.title || 'System Alert',
        message: alert?.description || alert?.desc || 'No additional details available.',
        icon,
        iconColor,
      };
    });

  return (
    <div className="absolute top-[calc(100%+12px)] right-[-60px] w-[340px] bg-white dark:bg-[#1a1c29] border border-[#e5dfce] dark:border-gray-800 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] dark:shadow-2xl py-2 flex flex-col z-50 transition-colors">
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#e5dfce] dark:border-gray-800/80 transition-colors mb-2">
        <h3 className="text-[14px] font-bold text-[#111424] dark:text-white transition-colors">
          Notifications
        </h3>
        {/* <button
          type="button"
          disabled
          className="text-[12px] font-medium text-[#a38847] dark:text-[#ccab59] opacity-60 cursor-not-allowed transition-colors"
        >
          Mark all read
        </button> */}
      </div>
      
      <div className="flex flex-col">
        {isLoading && (
          <div className="px-4 py-6 text-[13px] text-gray-500 dark:text-gray-400">
            Loading alerts...
          </div>
        )}

        {!isLoading && recentNotifications.length === 0 && (
          <div className="px-4 py-6 text-[13px] text-gray-500 dark:text-gray-400">
            No recent alerts.
          </div>
        )}

        {!isLoading && recentNotifications.map((notif) => (
          <div key={notif.id} className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors cursor-pointer group relative">
            <notif.icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${notif.iconColor} transition-colors`} />
            <div className="flex flex-col flex-1 pr-4">
              <span className="text-[14px] font-bold text-[#111424] dark:text-gray-100 mb-0.5 transition-colors">
                {notif.title}
              </span>
              <span className="text-[13px] text-gray-500 dark:text-gray-400 leading-snug transition-colors">
                {notif.message}
              </span>
            </div>
            {/* Unread dot indicator */}
            <div className="absolute top-1/2 -translate-y-1/2 right-4 w-1.5 h-1.5 rounded-full bg-[#ccab59]"></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NotificationsDropdown;
