import React, { useState, useMemo } from 'react';
import { ArrowLeft } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

const ALL_COMMUNITIES = [
  { value: "JUMEIRAH VILLAGE CIRCLE", label: "Jumeirah Village Circle", txns: 2246 },
  { value: "AL YELAYISS 1", label: "Al Yelayiss 1", txns: 2020 },
  { value: "MADINAT AL MATAAR", label: "Madinat Al Mataar", txns: 1612 },
  { value: "DUBAI LAND RESIDENCE COMPLEX", label: "Dubai Land Residence Complex", txns: 1463 },
  { value: "MAJAN", label: "Majan", txns: 1095 },
  { value: "JUMEIRAH VILLAGE TRIANGLE", label: "Jumeirah Village Triangle", txns: 768 },
  { value: "DUBAI PRODUCTION CITY", label: "Dubai Production City", txns: 736 },
  { value: "ARJAN", label: "Arjan", txns: 721 },
  { value: "BUSINESS PARK", label: "Business Park", txns: 688 },
  { value: "AL KHAIRAN FIRST", label: "Al Khairan First", txns: 685 },
  { value: "DUBAI SPORTS CITY", label: "Dubai Sports City", txns: 684 },
  { value: "MOTOR CITY", label: "Motor City", txns: 623 },
  { value: "BURJ KHALIFA", label: "Burj Khalifa", txns: 547 },
  { value: "JUMEIRAH LAKES TOWERS", label: "Jumeirah Lakes Towers", txns: 532 },
  { value: "HADAEQ SHEIKH MOHAMMED BIN RASHID", label: "Hadaeq Sheikh Mohammed Bin Rashid", txns: 496 },
  { value: "JABAL ALI FIRST", label: "Jabal Ali First", txns: 471 },
  { value: "ME'AISEM SECOND", label: "Me'aisem Second", txns: 455 },
  { value: "DUBAI MARITIME CITY", label: "Dubai Maritime City", txns: 424 },
  { value: "DUBAI MARINA", label: "Dubai Marina", txns: 410 },
  { value: "SILICON OASIS", label: "Silicon Oasis", txns: 407 },
  { value: "AL FURJAN", label: "Al Furjan", txns: 400 },
  { value: "TECOM SITE A", label: "Tecom Site A", txns: 392 },
  { value: "INTERNATIONAL CITY PH 1", label: "International City Ph 1", txns: 389 },
  { value: "MADINAT DUBAI ALMELAHEYAH", label: "Madinat Dubai Almelaheyah", txns: 370 },
  { value: "DUBAI STUDIO CITY", label: "Dubai Studio City", txns: 363 },
  { value: "DUBAI SCIENCE PARK", label: "Dubai Science Park", txns: 359 },
  { value: "AL YELAYISS 2", label: "Al Yelayiss 2", txns: 353 },
  { value: "DUBAI CREEK HARBOUR", label: "Dubai Creek Harbour", txns: 348 },
  { value: "AL WASL", label: "Al Wasl", txns: 336 },
  { value: "AL SATWA", label: "Al Satwa", txns: 304 },
  { value: "DUBAI HILLS", label: "Dubai Hills", txns: 302 },
  { value: "DUBAI SOUTH", label: "Dubai South", txns: 300 },
  { value: "BUSINESS BAY", label: "Business Bay", txns: 124 },
  { value: "TOWN SQUARE", label: "Town Square", txns: 125 },
  { value: "DAMAC HILLS", label: "Damac Hills", txns: 257 },
  { value: "DISCOVERY GARDENS", label: "Discovery Gardens", txns: 260 },
  { value: "SOBHA HEARTLAND", label: "Sobha Heartland", txns: 269 },
  { value: "LIWAN", label: "Liwan", txns: 200 }
];

// Deterministic random number generator based on string
const getHash = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return hash;
};

const generateMockData = (communityValue) => {
  if (!communityValue) return null;
  
  const community = ALL_COMMUNITIES.find(c => c.value === communityValue) || { label: communityValue, txns: 100 };
  const seed = getHash(communityValue);
  
  // Deterministic random between 0 and 1
  const rand = (offset) => Math.abs(Math.sin(seed + offset));
  
  const totalSales = community.txns;
  const offPlanRatio = 0.3 + (rand(1) * 0.6); // 30% to 90%
  const offPlan = Math.round(totalSales * offPlanRatio);
  const ready = totalSales - offPlan;
  
  const avgPrice = 500000 + Math.round(rand(2) * 3500000);
  const priceSqft = 800 + Math.round(rand(3) * 2000);
  const median = Math.round(avgPrice * (0.8 + (rand(4) * 0.15)));
  
  const yieldEst = (4.0 + (rand(5) * 5.0)).toFixed(1);
  const avgRent = Math.round((avgPrice * (yieldEst / 100)));
  
  return {
    name: community.label,
    totalSales,
    offPlan,
    ready,
    avgPrice,
    priceSqft,
    median,
    mortgage: Math.round(10 + rand(6) * 50),
    freehold: 100,
    yield: parseFloat(yieldEst),
    avgRent,
    topBedrooms: rand(7) > 0.5 ? "1 B/R, 2 B/R, Studio" : "Studio, 1 B/R, 2 B/R",
    mix: { 
      studio: Math.round(10 + rand(8) * 30), 
      oneBed: Math.round(30 + rand(9) * 20), 
      twoBed: Math.round(15 + rand(10) * 20), 
      threeBed: Math.round(5 + rand(11) * 15) 
    },
    topProjects: [
      { name: "Signature Residences", txns: Math.round(totalSales * 0.15) },
      { name: "The Heights", txns: Math.round(totalSales * 0.08) },
      { name: "Oasis Views", txns: Math.round(totalSales * 0.05) }
    ]
  };
};

const COLORS = ['#c9a84c', '#3b82f6', '#10b981'];

const AreaComparison = ({ onBack }) => {
  const [selections, setSelections] = useState(["", "", ""]);

  const handleSelect = (index, value) => {
    const newSelections = [...selections];
    newSelections[index] = value;
    setSelections(newSelections);
  };

  const selectedData = selections.map(id => generateMockData(id));

  // Generate Chart Data
  const chartsData = useMemo(() => {
    const validData = selectedData.filter(Boolean);
    
    return {
      volume: validData.map((d, i) => ({
        name: d.name,
        OffPlan: d.offPlan,
        Ready: d.ready,
        color: COLORS[i]
      })),
      priceSqft: validData.map((d, i) => ({
        name: d.name,
        Price: d.priceSqft,
        color: COLORS[i]
      })),
      yieldData: validData.map((d, i) => ({
        name: d.name,
        Yield: d.yield,
        color: COLORS[i]
      })),
      mixData: validData.map((d, i) => ({
        name: d.name,
        Studio: d.mix.studio,
        '1 Bed': d.mix.oneBed,
        '2 Bed': d.mix.twoBed,
        '3+ Bed': d.mix.threeBed,
      }))
    };
  }, [selectedData]);

  const formatCurrency = (val) => val.toLocaleString();

  return (
    <div className="page-transition">
      <button 
        onClick={onBack}
        className="px-4 py-2 rounded-[10px] border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-gray-900 text-slate-600 dark:text-[#8892a4] text-[13px] font-semibold flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-gray-800 transition-colors mb-5"
      >
        <ArrowLeft size={14} className="text-slate-400 dark:text-[#8892a4]" />
        All Tools
      </button>

      <div className="mb-6">
        <h2 className="text-[28px] font-[800] font-serif text-slate-800 dark:text-[#f0f0f0] m-0 mb-1.5">
          Area Comparison
        </h2>
        <p className="text-[13px] text-slate-600 dark:text-[#8892a4] mb-0">
          Compare Dubai communities with DLD transaction data
        </p>
      </div>

      <div className="flex gap-3 mb-6 flex-wrap">
        {[0, 1, 2].map((index) => (
          <select 
            key={index}
            value={selections[index]}
            onChange={(e) => handleSelect(index, e.target.value)}
            className="flex-1 min-w-[220px] px-4 py-3 rounded-[10px] border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1a1f35] text-[14px] text-slate-800 dark:text-[#f0f0f0] transition-colors focus:outline-none"
            style={{ borderLeft: `3px solid ${COLORS[index]}` }}
          >
            <option value="">Select Community {index + 1}</option>
            {ALL_COMMUNITIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label} ({c.txns} txns)
              </option>
            ))}
          </select>
        ))}
      </div>

      {/* Stats Grid */}
      {selectedData.some(Boolean) && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
          {selectedData.map((data, index) => {
            if (!data) {
              return null;
            }

            const cColor = COLORS[index];
            
            return (
              <div 
                key={index} 
                className="bg-white dark:bg-[#1a1f35] rounded-[16px] p-6 shadow-sm dark:shadow-[0_2px_12px_rgba(0,0,0,0.08)]"
                style={{ border: `2px solid ${cColor}40` }}
              >
                <div 
                  className="text-[16px] font-extrabold font-serif mb-3.5 pb-2.5"
                  style={{ color: cColor, borderBottom: `2px solid ${cColor}20` }}
                >
                  {data.name}
                </div>
                
                <div className="space-y-1.5">
                  {[
                    { label: 'Total Sales', value: formatCurrency(data.totalSales) },
                    { label: 'Off-Plan', value: formatCurrency(data.offPlan) },
                    { label: 'Ready/Resale', value: formatCurrency(data.ready) },
                    { label: 'Avg Price', value: `AED ${formatCurrency(data.avgPrice)}` },
                    { label: 'Price/Sqft', value: `AED ${formatCurrency(data.priceSqft)}`, highlight: true },
                    { label: 'Median', value: `AED ${formatCurrency(data.median)}` },
                    { label: 'Mortgage %', value: `${data.mortgage}%` },
                    { label: 'Est. Yield', value: `${data.yield}%`, highlight2: true },
                    { label: 'Avg Rent', value: `AED ${formatCurrency(data.avgRent)}` },
                    { label: 'Top Bedrooms', value: data.topBedrooms },
                  ].map((row, i) => (
                    <div key={i} className="flex justify-between text-[12px] py-0.5">
                      <span className="text-slate-500 dark:text-[#4d5a78]">{row.label}</span>
                      <span 
                        className="font-bold"
                        style={{ 
                          color: row.highlight ? cColor : row.highlight2 ? '#10b981' : undefined,
                          color: (!row.highlight && !row.highlight2) ? 'inherit' : undefined 
                        }}
                      >
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-white/[0.08]">
                  <div className="text-[10px] font-bold text-slate-500 dark:text-[#4d5a78] uppercase mb-1.5">
                    Top Projects
                  </div>
                  <div className="space-y-1">
                    {data.topProjects.map((proj, i) => (
                      <div key={i} className="flex justify-between text-[11px] text-slate-600 dark:text-[#8892a4]">
                        <span className="truncate max-w-[70%]">{proj.name}</span>
                        <span className="font-semibold" style={{ color: cColor }}>{proj.txns} txns</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Charts Grid */}
      {selectedData.some(Boolean) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          
          {/* Transaction Volume */}
          <div className="bg-white dark:bg-[#1a1f35] border border-slate-200 dark:border-white/[0.08] rounded-[16px] p-6 shadow-sm dark:shadow-[0_2px_12px_rgba(0,0,0,0.08)]">
            <div className="text-[14px] font-bold text-slate-800 dark:text-[#f0f0f0] mb-4">Transaction Volume</div>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartsData.volume} margin={{ top: 20, right: 30, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#8892a4' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#8892a4' }} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                    contentStyle={{ backgroundColor: '#111827', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '12px' }}
                    itemStyle={{ color: '#fff', fontSize: '12px' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="OffPlan" name="Off-Plan" stackId="a" fill="#c9a84c" radius={[0,0,4,4]} />
                  <Bar dataKey="Ready" name="Ready" stackId="a" fill="#3b82f6" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Price Comparison */}
          <div className="bg-white dark:bg-[#1a1f35] border border-slate-200 dark:border-white/[0.08] rounded-[16px] p-6 shadow-sm dark:shadow-[0_2px_12px_rgba(0,0,0,0.08)]">
            <div className="text-[14px] font-bold text-slate-800 dark:text-[#f0f0f0] mb-4">Price Comparison (AED/sqft)</div>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartsData.priceSqft} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#8892a4' }} />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#8892a4' }} width={80} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                    contentStyle={{ backgroundColor: '#111827', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '12px' }}
                  />
                  <Bar dataKey="Price" radius={[0,4,4,0]}>
                    {chartsData.priceSqft.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Estimated Yield */}
          <div className="bg-white dark:bg-[#1a1f35] border border-slate-200 dark:border-white/[0.08] rounded-[16px] p-6 shadow-sm dark:shadow-[0_2px_12px_rgba(0,0,0,0.08)]">
            <div className="text-[14px] font-bold text-slate-800 dark:text-[#f0f0f0] mb-4">Estimated Yield (%)</div>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartsData.yieldData} margin={{ top: 20, right: 30, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#8892a4' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#8892a4' }} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                    contentStyle={{ backgroundColor: '#111827', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '12px' }}
                  />
                  <Bar dataKey="Yield" radius={[4,4,0,0]}>
                    {chartsData.yieldData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bedroom Mix */}
          <div className="bg-white dark:bg-[#1a1f35] border border-slate-200 dark:border-white/[0.08] rounded-[16px] p-6 shadow-sm dark:shadow-[0_2px_12px_rgba(0,0,0,0.08)]">
            <div className="text-[14px] font-bold text-slate-800 dark:text-[#f0f0f0] mb-4">Bedroom Mix (%)</div>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartsData.mixData} margin={{ top: 20, right: 30, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#8892a4' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#8892a4' }} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                    contentStyle={{ backgroundColor: '#111827', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '12px' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="Studio" stackId="a" fill="#8b5cf6" />
                  <Bar dataKey="1 Bed" stackId="a" fill="#3b82f6" />
                  <Bar dataKey="2 Bed" stackId="a" fill="#10b981" />
                  <Bar dataKey="3+ Bed" stackId="a" fill="#f59e0b" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default AreaComparison;
