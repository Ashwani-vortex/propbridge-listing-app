import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCollectionStore = create(
  persist(
    (set, get) => ({
      collections: [],

      createCollection: (name) => {
        const newCollection = {
          id: Date.now().toString(),
          name,
          createdAt: new Date().toLocaleDateString(),
          projectIds: [],
        };
        set({ collections: [...get().collections, newCollection] });
        return newCollection;
      },

      deleteCollection: (id) => {
        set({ collections: get().collections.filter(c => c.id !== id) });
      },

      renameCollection: (id, newName) => {
        set({
          collections: get().collections.map(c => 
            c.id === id ? { ...c, name: newName } : c
          )
        });
      },

      addToCollection: (collectionId, projectOrId) => {
        let projectId = '';
        let projectObj = null;

        if (projectOrId && typeof projectOrId === 'object') {
          projectId = String(projectOrId.i || projectOrId.id);
          projectObj = projectOrId;
        } else {
          projectId = String(projectOrId);
        }

        set({
          collections: get().collections.map(c => {
            if (c.id === collectionId) {
              const projectIds = c.projectIds || [];
              const projects = c.projects || [];
              
              if (!projectIds.some(id => String(id) === projectId)) {
                return { 
                  ...c, 
                  projectIds: [...projectIds, projectId],
                  projects: projectObj ? [...projects, projectObj] : projects
                };
              }
            }
            return c;
          })
        });
      },

      removeFromCollection: (collectionId, projectId) => {
        const targetId = String(projectId);
        set({
          collections: get().collections.map(c => {
            if (c.id === collectionId) {
              const projectIds = c.projectIds || [];
              const projects = c.projects || [];
              return { 
                ...c, 
                projectIds: projectIds.filter(id => String(id) !== targetId),
                projects: projects.filter(p => String(p.i || p.id) !== targetId)
              };
            }
            return c;
          })
        });
      }
    }),
    {
      name: 'vortex_collections', // Natively handles cross-tab localStorage syncing safely
    }
  )
);
