import React from 'react';
import HottestProjectsTable from './HottestProjectsTable';
import DLDActiveProjects from './DLDActiveProjects';
import CommunityDeepDive from './CommunityDeepDive';
import RegisteredDevelopers from './RegisteredDevelopers';
import { useHotAreasAndDealsQuery } from '../../../../hooks/queries/useHotAreasQueries';

// --- Resilient Property Mappers ---
const mapHottestProjects = (data) => {
  if (!Array.isArray(data)) return null;
  return data.map((item, index) => ({
    id: item.id || item.rank || (index + 1),
    project: item.project || item.project_name || item.name || '',
    area: item.area || item.community || '',
    sales: String(item.sales || item.sales_count || item.transactions || '0'),
    price: item.price || item.avg_price || item.avgPrice || 'AED 0M',
    sqft: item.sqft || item.avg_price_sqft || item.avgPriceSqft || item.avgSqft || 'AED 0',
    config: item.config || item.top_config || item.topConfig || item.configuration || 'NA'
  }));
};

const mapCommunities = (data) => {
  if (!Array.isArray(data)) return null;
  return data.map((item, index) => {
    const getRankSuffix = (idx) => {
      if (idx === 0) return '1st';
      if (idx === 1) return '2nd';
      if (idx === 2) return '3rd';
      return '';
    };

    let breakdown = [];
    if (Array.isArray(item.breakdown)) {
      breakdown = item.breakdown;
    } else if (item.breakdown && typeof item.breakdown === 'object') {
      breakdown = Object.entries(item.breakdown).map(([k, v]) => `${k}: ${v}`);
    } else if (item.type_breakdown && typeof item.type_breakdown === 'object') {
      breakdown = Object.entries(item.type_breakdown).map(([k, v]) => `${k}: ${v}`);
    }

    let ranges = item.ranges || '';
    if (!ranges && (item.min_price || item.max_price || item.median_price)) {
      const min = item.min_price || item.minPrice || '0.0M';
      const max = item.max_price || item.maxPrice || '0.0M';
      const median = item.median_price || item.medianPrice || '0.0M';
      ranges = `Min: AED ${min} · Max: AED ${max} · Median: AED ${median}`;
    }

    let projects = [];
    const rawProjs = item.projects || item.top_projects || [];
    if (Array.isArray(rawProjs)) {
      projects = rawProjs.map(p => {
        if (typeof p === 'string') return p;
        if (p && typeof p === 'object') {
          const name = p.name || p.project_name || p.project || '';
          const txns = p.txns || p.transactions || p.sales || '';
          return txns ? `${name} (${txns} txns)` : name;
        }
        return '';
      }).filter(Boolean);
    }

    return {
      name: item.name || item.community || item.area || '',
      rank: item.rank || getRankSuffix(index),
      sales: String(item.sales || item.sales_count || item.transactions || '0'),
      sqft: String(item.sqft || item.avg_price_sqft || item.avgSqft || '0'),
      mortgage: typeof item.mortgage === 'number' 
        ? `${item.mortgage}%` 
        : item.mortgage || item.mortgage_pct || item.mortgagePct || '0%',
      breakdown,
      ranges,
      locations: Array.isArray(item.locations) 
        ? item.locations.join(' · ') 
        : item.locations || item.location_tags || '',
      projects
    };
  });
};

const mapActiveProjects = (data) => {
  if (!Array.isArray(data)) return null;
  return data.map(item => ({
    project: item.project || item.project_name || item.name || '',
    developer: item.developer || item.developer_name || '',
    area: item.area || item.community || '',
    units: String(item.units || item.unit_count || '-'),
    completed: typeof item.completed === 'number' 
      ? item.completed 
      : parseFloat(item.completed || item.completion_percentage || item.completionPct || '0'),
    endDate: item.endDate || item.end_date || item.expected_completion || '',
    escrow: item.escrow || item.escrow_status || 'VERIFIED'
  }));
};

const mapDevelopers = (data) => {
  if (!Array.isArray(data)) return null;
  return data.map(item => ({
    name: item.name || item.developer_name || item.developer || '',
    license: item.license || item.license_number || '',
    expires: item.expires || item.expiry_date || item.expires_at || '',
    phone: item.phone || item.phone_number || item.contact || ''
  }));
};

const HotAreasAndDeals = () => {
  const { data: queryData, isLoading, error } = useHotAreasAndDealsQuery();

  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-4 text-brand-primary min-h-screen">
        <svg className="animate-spin h-10 w-10 text-brand-primary" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <span className="text-xs font-bold uppercase tracking-wider text-vw-subtext animate-pulse">
          Fetching Live Hot Areas & Deals...
        </span>
      </div>
    );
  }

  // Handle payload structures resiliently
  const payload = queryData?.data || queryData || {};

  const rawHottestProjects = payload.hottestProjects || payload.hottest_projects || payload.hottestProjectsData || payload.hottest_projects_data;
  const rawCommunities = payload.topCommunities || payload.top_communities || payload.communities || payload.hotAreas || payload.hot_areas;
  const rawActiveProjects = payload.activeProjects || payload.active_projects || payload.dldActiveProjects || payload.dld_active_projects;
  const rawDevelopers = payload.registeredDevelopers || payload.registered_developers || payload.developers || payload.dldRegisteredDevelopers;

  const hottestProjects = mapHottestProjects(rawHottestProjects);
  const communities = mapCommunities(rawCommunities);
  const activeProjects = mapActiveProjects(rawActiveProjects);
  const developers = mapDevelopers(rawDevelopers);

  return (
    <div className="min-h-screen py-6 px-1 md:px-5">
      <div className="mx-auto flex flex-col gap-5">
        
        {/* Section 1: Hottest Projects (Sales Ranking) */}
        <section>
          <div className="rounded-3xl overflow-hidden">
             <HottestProjectsTable data={hottestProjects} />
          </div>
        </section>

        {/* Section 2: Area Deep Dive (Detailed Stats) */}
        <section>
          <div className="rounded-3xl overflow-hidden">
            <CommunityDeepDive data={communities} />
          </div>
        </section>
        
        {/* Section 3: Registered Developers (License Status) */}
        <section>
          <div className="rounded-3xl overflow-hidden">
            <RegisteredDevelopers data={developers} />
          </div>
        </section>

        {/* Section 4: DLD Active Projects (Construction Tracking) */}
        <section>
          <div className="rounded-3xl overflow-hidden">
            <DLDActiveProjects data={activeProjects} />
          </div>
        </section>

      </div>
    </div>
  );
};

export default HotAreasAndDeals;