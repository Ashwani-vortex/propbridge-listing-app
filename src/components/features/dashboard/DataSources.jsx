import React from 'react';

const DataSourceCard = ({ title, status, statusColor, details, actionLabel, actionLink, isButton }) => (
  <div className="bg-white dark:bg-[#1a1c2e] border border-black/5 dark:border-white/5 rounded-xl p-4">
    <div className="flex items-center gap-2 mb-[10px]">
      <div className={`w-[10px] h-[10px] rounded-full ${statusColor}`}></div>
      <strong className="text-[14px] text-[#1a1a2e] dark:text-white">{title}</strong>
    </div>
    <div className="text-[12px] text-gray-500 dark:text-gray-400 leading-[1.8]">
      {details.map((detail, index) => (
        <div key={index}>
          {detail.label}: <span className={detail.important ? 'font-bold text-[#1a1a2e] dark:text-gray-200' : ''}>{detail.value}</span>
        </div>
      ))}
    </div>
    {/* {actionLabel && (
      isButton ? (
        <button className="mt-[10px] px-[14px] py-[6px] rounded-lg border border-[#c9a84c] dark:border-[#c9a84c]/50 bg-transparent text-[#c9a84c] text-[11px] font-bold cursor-pointer transition-colors hover:bg-[#c9a84c]/10">
          {actionLabel}
        </button>
      ) : (
        <a href={actionLink} target="_blank" rel="noopener noreferrer" className="inline-block mt-[10px] text-[11px] text-[#c9a84c] font-bold no-underline transition-colors hover:text-[#c9a84c]/80">
          {actionLabel}
        </a>
      )
    )} */}
  </div>
);

const DataSources = ({ data }) => {
  const sources = data || [];

  return (
    <div className="mt-[18px]">
      <div className="bg-white dark:bg-[#1a1c2e] border border-black/5 dark:border-white/5 rounded-xl p-5">
        <h3 className="text-[16px] font-extrabold font-serif text-[#1a1a2e] dark:text-white mb-4 flex items-center gap-2">
          📡 Data Sources
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[14px]">
          {sources.length === 0 ? (
            <div className="text-center py-4 text-slate-500 col-span-full">No data sources configured</div>
          ) : (
            sources.map((source, index) => (
              <DataSourceCard key={index} {...source} />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default DataSources;

