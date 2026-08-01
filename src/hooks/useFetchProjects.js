import React,{ useState, useEffect, useCallback } from 'react';
import { searchProjects } from '../services/projectsApi';


export const transformProjectData = (raw) => {
  if (!raw) return null;

  return {
    id: raw.id,
    is_favorite: Boolean(raw.is_favorite),
    title: raw.name || raw.title || 'Unnamed Project',
    price: raw.price?.min ? parseFloat(raw.price.min) : (typeof raw.price === 'number' ? raw.price : 0),
    priceMax: raw.price?.max ? parseFloat(raw.price.max) : null,
    
    type: {
      main: raw.category?.main || raw.type?.main || 'Residential',
      sub: raw.category?.sub || raw.type?.sub || '',
    },

    area: {
      builtUp: (raw.area?.built_up || raw.area?.min) ? parseFloat(raw.area.built_up || raw.area.min) : null,
      unit: raw.area?.unit || 'sqft',
    },

    rooms: (Array.isArray(raw.rooms) && raw.rooms.length > 0)
      ? raw.rooms.map(Number)
      : (raw.bedrooms ? [Number(raw.bedrooms)] : []),
    unitsCount: raw.units_count !== undefined ? Number(raw.units_count) : null,

    location: {
      community: raw.location?.community?.name || raw.location?.sub_community?.name || '',
      city: raw.location?.city?.name || '',
      coordinates: (() => {
        const rawCoords = raw.location?.coordinates || raw.coordinates;
        if (!rawCoords) return null;
        if (Array.isArray(rawCoords) && rawCoords.length === 2) {
          return [parseFloat(rawCoords[0]), parseFloat(rawCoords[1])];
        }
        if (typeof rawCoords === 'object' && rawCoords.latitude !== undefined && rawCoords.longitude !== undefined) {
          return [parseFloat(rawCoords.latitude), parseFloat(rawCoords.longitude)];
        }
        return null;
      })(),
    },

    developer: {
      id: raw.developer?.id || null,
      name: raw.developer?.name || '',
      logo: raw.developer?.logo_url || '',
    },

    media: {
      coverImage: raw.media?.cover_photo || 
                  (Array.isArray(raw.media?.photos) ? raw.media.photos[0] : null) || '',
      photos: Array.isArray(raw.media?.photos) ? raw.media.photos : [],
    },

    status: {
      completionStatus: raw.status?.completion_status || raw.completion_status || 'under-construction',
      completionDate: raw.status?.completion_date || raw.completion_date || null,
    },

    paymentPlan: Array.isArray(raw.payment_plan) 
      ? raw.payment_plan.map(plan => ({
          downPayment: plan.down_payment_percent ?? '-',
          preHandover: plan.pre_handover_percent ?? '-',
          handover: plan.handover_percent ?? '-',
          postHandover: plan.post_handover_percent ?? '-',
        }))
      : (raw.payment_plan ? [{
          downPayment: raw.payment_plan.down_payment_percent ?? '-',
          preHandover: raw.payment_plan.pre_handover_percent ?? '-',
          handover: raw.payment_plan.handover_percent ?? '-',
          postHandover: raw.payment_plan.post_handover_percent ?? '-',
        }] : []),

    amenities: raw.amenities || [],
    analytics: {
      dldAvgPriceSqft: raw.analytics?.dldAvgPriceSqft || null,
      dldTransactionsCount: raw.analytics?.dldTransactionsCount || null,
      estimatedYield: raw.analytics?.estimatedYield || null,
    },
    score: raw.investment_score || raw.analytics?.score || null,
    _raw: raw
  };
};

export const useFetchProjects = (initialParams = {}) => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [perPage, setPerPage] = useState(20);
  const [filterOptions, setFilterOptions] = useState({});
  const [appliedFilters, setAppliedFilters] = useState({});
  const setProjectFavoriteState = useCallback((projectId, isFavorite) => {
    setProjects((prev) =>
      prev.map((project) =>
        String(project.id) === String(projectId)
          ? { ...project, is_favorite: Boolean(isFavorite) }
          : project
      )
    );
  }, []);

  const paramsRef = React.useRef(initialParams);

  const fetchProjects = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const requestedPage = params.page !== undefined ? params.page : 0; 
      const { page: ignoredPage, ...otherParams } = params;

      const fetchParams = { 
        ...paramsRef.current, 
        ...otherParams,
        page: requestedPage + 1 // backend expects 1-indexed page
      };
      
      const data = await searchProjects(fetchParams);
      
      // Persist these filters/sort options across page changes
      const nextParams = { ...paramsRef.current, ...otherParams };
      Object.keys(nextParams).forEach((key) => {
        if (nextParams[key] === undefined) {
          delete nextParams[key];
        }
      });
      paramsRef.current = nextParams;

      const results = data.data || data.results || [];
      
      const transformed = results.map(transformProjectData);
      
      setProjects(transformed);
      setTotalCount(data.meta?.total || data.count || 0);
      setPerPage(data.meta?.per_page || 20);
      setFilterOptions(data.filter_options || {});
      setAppliedFilters(data.applied_filters || {});
      
      if (data.meta?.current_page !== undefined) {
        setCurrentPage(data.meta.current_page - 1);
      } else if (params.page !== undefined) {
        setCurrentPage(params.page);
      }
      
      return transformed;
    } catch (err) {
      console.error('[useFetchProjects] Error:', err);
      setError(err.message || 'Failed to fetch projects');
      return [];
    } finally {
      setLoading(false);
    }
  }, []); // Fully stable function

  useEffect(() => {
    fetchProjects();
  }, []);

  return {
    projects,
    loading,
    error,
    totalCount,
    currentPage,
    setCurrentPage,
    perPage,
    filterOptions,
    appliedFilters,
    setProjectFavoriteState,
    refetch: useCallback((newParams) => {
      // If it's just a number, treat as page
      if (typeof newParams === 'number') {
        return fetchProjects({ page: newParams });
      }
      return fetchProjects(newParams);
    }, [fetchProjects])
  };
};
