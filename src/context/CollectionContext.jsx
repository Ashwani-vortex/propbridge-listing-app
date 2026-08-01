import {
  useAddProjectToCollectionMutation,
  useCollectionsQuery,
  useCreateCollectionMutation,
  useDeleteCollectionMutation,
  useRemoveProjectFromCollectionMutation,
  useUpdateCollectionMutation,
} from '../hooks/queries/useFavoritesCollectionsQueries';

export const useCollections = () => {
  const { data, isLoading } = useCollectionsQuery({ per_page: 50, page: 1 }, true);
  const createMutation = useCreateCollectionMutation();
  const updateMutation = useUpdateCollectionMutation();
  const deleteMutation = useDeleteCollectionMutation();
  const addMutation = useAddProjectToCollectionMutation();
  const removeMutation = useRemoveProjectFromCollectionMutation();

  const collections = data?.items || [];

  const createCollection = async (name, extras = {}) => {
    const created = await createMutation.mutateAsync({
      name,
      visibility: extras.visibility || 'private',
      description: extras.description || '',
    });
    return created?.data || created;
  };

  const deleteCollection = async (id) => {
    await deleteMutation.mutateAsync(id);
  };

  const renameCollection = async (id, newName) => {
    await updateMutation.mutateAsync({
      collectionId: id,
      payload: { name: newName },
    });
  };

  const addToCollection = async (collectionId, projectOrId) => {
    const projectId = String(projectOrId?.id || projectOrId?.i || projectOrId);
    await addMutation.mutateAsync({ collectionId, projectId });
  };

  const removeFromCollection = async (collectionId, projectId) => {
    await removeMutation.mutateAsync({ collectionId, projectId: String(projectId) });
  };

  return {
    collections,
    isLoading,
    createCollection,
    deleteCollection,
    renameCollection,
    addToCollection,
    removeFromCollection,
  };
};

// Deprecated Provider that passes through children cleanly
export const CollectionProvider = ({ children }) => {
  return children;
};

