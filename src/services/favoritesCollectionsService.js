import api from './apiClient';

const favoritesCollectionsService = {
  getFavoriteProjects: async (params = {}) => {
    return api.get('/v1/favorites/projects', { params });
  },

  addFavoriteProject: async (projectId) => {
    return api.post(`/v1/favorites/projects/${projectId}`);
  },

  removeFavoriteProject: async (projectId) => {
    return api.delete(`/v1/favorites/projects/${projectId}`);
  },

  getCollections: async (params = {}) => {
    return api.get('/v1/collections', { params });
  },

  createCollection: async (payload) => {
    return api.post('/v1/collections', payload);
  },

  updateCollection: async (collectionId, payload) => {
    return api.patch(`/v1/collections/${collectionId}`, payload);
  },

  deleteCollection: async (collectionId) => {
    return api.delete(`/v1/collections/${collectionId}`);
  },

  getCollectionProjects: async (collectionId, params = {}) => {
    return api.get(`/v1/collections/${collectionId}/projects`, { params });
  },

  addProjectToCollection: async (collectionId, projectId) => {
    return api.post(`/v1/collections/${collectionId}/projects/${projectId}`);
  },

  removeProjectFromCollection: async (collectionId, projectId) => {
    return api.delete(`/v1/collections/${collectionId}/projects/${projectId}`);
  },
};

export default favoritesCollectionsService;
