import React, { useState, useEffect, useCallback } from 'react';
import { getDevelopers } from '../services/developersApi';

export const transformDeveloperData = (raw) => {
  if (!raw) return null;

  return {
    id: raw.id || raw.uuid,
    uuid: raw.uuid,
    name: raw.name || 'Unnamed Developer',
    logo: raw.logo_url || '',
    projectCount: raw.project_count || 0,
    projects: Array.isArray(raw.projects) 
      ? raw.projects.map(p => typeof p === 'object' ? p.name : p) 
      : [],
    _raw: raw
  };
};

export const useFetchDevelopers = (initialParams = {}) => {
  const [developers, setDevelopers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [perPage, setPerPage] = useState(30); // Default to 30 as requested

  const paramsRef = React.useRef(initialParams);
  useEffect(() => {
    paramsRef.current = initialParams;
  }, [initialParams]);

  const fetchDevelopers = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const requestedPage = params.page !== undefined ? params.page : 0;
      const { page: ignoredPage, ...otherParams } = params;

      const fetchParams = {
        per_page: perPage,
        ...paramsRef.current,
        ...otherParams,
        page: requestedPage + 1 // backend expects 1-indexed page
      };

      const data = await getDevelopers(fetchParams);
      
      const results = data.data || [];
      const transformed = results.map(transformDeveloperData);

      setDevelopers(transformed);
      setTotalCount(data.meta?.total || 0);
      setPerPage(data.meta?.per_page || perPage);

      if (data.meta?.current_page !== undefined) {
        setCurrentPage(data.meta.current_page - 1);
      } else if (params.page !== undefined) {
        setCurrentPage(params.page);
      }

      return transformed;
    } catch (err) {
      console.error('[useFetchDevelopers] Error:', err);
      setError(err.message || 'Failed to fetch developers');
      return [];
    } finally {
      setLoading(false);
    }
  }, [perPage]);

  useEffect(() => {
    fetchDevelopers();
  }, []);

  return {
    developers,
    loading,
    error,
    totalCount,
    currentPage,
    setCurrentPage,
    perPage,
    refetch: useCallback((newParams) => {
      if (typeof newParams === 'number') {
        return fetchDevelopers({ page: newParams });
      }
      return fetchDevelopers(newParams);
    }, [fetchDevelopers])
  };
};
