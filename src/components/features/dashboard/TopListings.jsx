import React from 'react';

const ListingItem = ({ image, title, id, location, views, leads }) => (
  <div className="flex items-center gap-[10px] py-2 border-b border-black/5 dark:border-white/5 last:border-0">
    <img src={image} alt={title} className="w-10 h-10 rounded-md object-cover" />
    <div className="flex-1">
      <div className="text-[12px] font-bold text-[#1a1a2e] dark:text-white truncate max-w-[200px]">{title}</div>
      <div className="text-[11px] text-gray-500 dark:text-gray-400">{id} · {location}</div>
    </div>
    <div className="text-right">
      <div className="text-[12px] font-bold text-[#c9a84c]">{views} views</div>
      <div className="text-[11px] text-gray-500 dark:text-gray-400">{leads} leads</div>
    </div>
  </div>
);

const TopListings = ({ data }) => {
  const list = data || [];

  return (
    <div className="bg-white dark:bg-[#1a1c2e] border border-black/5 dark:border-white/5 rounded-xl p-[18px]">
      <div className="text-[16px] font-bold text-[#1a1a2e] dark:text-white font-serif mb-[12px]">
        Top Performing Listings
      </div>
      <div>
        {list.length === 0 ? (
          <div className="text-center py-4 text-slate-500">No top listings to display</div>
        ) : (
          list.map((listing, index) => (
            <ListingItem key={index} {...listing} />
          ))
        )}
      </div>
    </div>
  );
};

export default TopListings;
