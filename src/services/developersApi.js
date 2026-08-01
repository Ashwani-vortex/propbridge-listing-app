import api from './apiClient';

/**
 * Fetch paginated list of developers.
 * GET /api/v1/developers
 * @param {Object} params - Query params (page, per_page, search, sort_by)
 */
export const getDevelopers = async (params = {}) => {
  try {
    const response = await api.get('/v1/developers', { params });
    return response;
  } catch (error) {
    console.error('[DevelopersAPI] getDevelopers Error:', error);
    throw error;
  }
};

/**
 * Fetch all developers (non-paginated helper if needed).
 * GET /api/v1/developers/all
 */
export const getAllDevelopers = async () => {
  try {
    const response = await api.get('/v1/developers/all');
    return response;
  } catch (error) {
    console.error('[DevelopersAPI] getAllDevelopers Error:', error);
    throw error;
  }
};

/**
 * Fetch developer profile and associated portfolio projects.
 * GET /api/v1/developers/{id}/projects
 * @param {string} developerId - UUID of the target developer
 */
export const getDeveloperProjects = async (developerId) => {
  try {
    const response = await api.get(`/v1/developers/${developerId}/projects`);
    return response;
  } catch (error) {
    console.error('[DevelopersAPI] getDeveloperProjects Error:', error);
    throw error;
  }
};

const developersApi = {
  getDevelopers,
  getAllDevelopers,
  getDeveloperProjects,
};

export default developersApi;
