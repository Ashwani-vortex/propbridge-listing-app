import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { favoritesCollectionsService } from '../../services';

const QUERY_KEYS = {
  FAVORITE_PROJECTS: (params = {}) => ['favorite-projects', params],
  COLLECTIONS: (params = {}) => ['collections', params],
  COLLECTION_PROJECTS: (collectionId, params = {}) => ['collection-projects', collectionId, params],
};

const toList = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
};

const toPagination = (payload) => {
  if (payload?.meta) return payload.meta;
  return {
    current_page: 1,
    per_page: toList(payload).length || 15,
    total: toList(payload).length || 0,
  };
};

const normalizeCollection = (collection) => {
  if (!collection) return collection;
  return {
    ...collection,
    createdAt: collection.createdAt || collection.created_at || '-',
    projectIds: Array.isArray(collection.projectIds)
      ? collection.projectIds
      : [],
    projects: Array.isArray(collection.projects) ? collection.projects : [],
  };
};

export const useFavoriteProjectsQuery = (params = { per_page: 15, page: 1 }, enabled = true) => {
  return useQuery({
    queryKey: QUERY_KEYS.FAVORITE_PROJECTS(params),
    queryFn: () => favoritesCollectionsService.getFavoriteProjects(params),
    enabled,
    staleTime: 1000 * 60 * 2,
  });
};

export const useToggleFavoriteProjectMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ projectId, isFavorite }) => {
      if (isFavorite) return favoritesCollectionsService.removeFavoriteProject(projectId);
      return favoritesCollectionsService.addFavoriteProject(projectId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorite-projects'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
};

export const useCollectionsQuery = (params = { per_page: 50, page: 1 }, enabled = true) => {
  return useQuery({
    queryKey: QUERY_KEYS.COLLECTIONS(params),
    queryFn: async () => {
      const response = await favoritesCollectionsService.getCollections(params);
      return {
        raw: response,
        items: toList(response).map(normalizeCollection),
        meta: toPagination(response),
      };
    },
    enabled,
    staleTime: 1000 * 60 * 2,
  });
};

export const useCreateCollectionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => favoritesCollectionsService.createCollection(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
    },
  });
};

export const useUpdateCollectionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ collectionId, payload }) => favoritesCollectionsService.updateCollection(collectionId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
    },
  });
};

export const useDeleteCollectionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (collectionId) => favoritesCollectionsService.deleteCollection(collectionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      queryClient.invalidateQueries({ queryKey: ['collection-projects'] });
    },
  });
};

export const useCollectionProjectsQuery = (collectionId, params = { per_page: 50, page: 1 }, enabled = true) => {
  return useQuery({
    queryKey: QUERY_KEYS.COLLECTION_PROJECTS(collectionId, params),
    queryFn: () => favoritesCollectionsService.getCollectionProjects(collectionId, params),
    enabled: enabled && !!collectionId,
    staleTime: 1000 * 60 * 2,
  });
};

export const useAddProjectToCollectionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ collectionId, projectId }) => favoritesCollectionsService.addProjectToCollection(collectionId, projectId),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      queryClient.invalidateQueries({ queryKey: ['collection-projects', variables.collectionId] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
};

export const useRemoveProjectFromCollectionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ collectionId, projectId }) => favoritesCollectionsService.removeProjectFromCollection(collectionId, projectId),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      queryClient.invalidateQueries({ queryKey: ['collection-projects', variables.collectionId] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
};
