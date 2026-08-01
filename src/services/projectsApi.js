import api from './apiClient';

/**
 * Fetches dynamic filter dropdown options (developers + areas).
 * GET /api/v1/projects/filter-options
 */
export const getFilterOptions = async () => {
  try {
    const response = await api.get('/v1/projects/filter-options');
    return response;
  } catch (error) {
    console.error('[ProjectsAPI] getFilterOptions Error:', error);
    throw error;
  }
};

/**
 * Advanced search with filters, sorting, and pagination.
 * POST /api/v1/projects/search
 * @param {Object} params - Filter payload (query, developer_id, area, price_min, price_max, sort_by, page, per_page)
 */
export const searchProjects = async (params = {}) => {
  try {
    const response = await api.post('/v1/projects/search', params);
    return response;
  } catch (error) {
    console.error('[ProjectsAPI] searchProjects Error:', error);
    throw error;
  }
};

/**
 * Fetch a single project by its UUID.
 * GET /api/v1/projects/:id
 */
export const getProjectById = async (id) => {
  try {
    const response = await api.get(`/v1/projects/${id}`);
    return response;
  } catch (error) {
    console.error('[ProjectsAPI] getProjectById Error:', error);
    throw error;
  }
};

/**
 * Fetch private agent/user notes for a specific off-plan project.
 * GET /api/v1/projects/:id/notes
 */
export const getProjectNotes = async (id) => {
  try {
    const response = await api.get(`/v1/projects/${id}/notes`);
    return response;
  } catch (error) {
    console.error('[ProjectsAPI] getProjectNotes Error:', error);
    throw error;
  }
};

/**
 * Save private agent/user notes for a specific off-plan project.
 * POST /api/v1/projects/:id/notes
 */
export const saveProjectNotes = async (id, content) => {
  try {
    const response = await api.post(`/v1/projects/${id}/notes`, { content });
    return response;
  } catch (error) {
    console.error('[ProjectsAPI] saveProjectNotes Error:', error);
    throw error;
  }
};

/**
 * Retrieve DLD certified escrow tracking details for a project.
 * GET /api/v1/projects/:id/escrow-tracking
 */
export const getEscrowTracking = async (id) => {
  try {
    const response = await api.get(`/v1/projects/${id}/escrow-tracking`);
    return response;
  } catch (error) {
    console.error('[ProjectsAPI] getEscrowTracking Error:', error);
    throw error;
  }
};

/**
 * Retrieve dynamic community coordinates centroids from the backend database.
 * GET /api/v1/communities/coordinates
 */
export const getCommunityCoordinates = async () => {
  try {
    const response = await api.get('/v1/communities/coordinates');
    return response;
  } catch (error) {
    console.error('[ProjectsAPI] getCommunityCoordinates Error:', error);
    throw error;
  }
};

const projectsApi = {
  getFilterOptions,
  searchProjects,
  getProjectById,
  getProjectNotes,
  saveProjectNotes,
  getEscrowTracking,
  getCommunityCoordinates,
};

export default projectsApi;

