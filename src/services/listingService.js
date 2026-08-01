import propertyFinderApi from './propertyFinderApi';

/**
 * Listing Service
 * Handles CRUD and synchronization logic for property listings.
 */
const listingService = {
  createListing: async (listingData) => {
    try {
      return await propertyFinderApi.createListing(listingData);
    } catch (error) {
      console.error('[ListingService] Failed to create listing:', error);
      throw error;
    }
  },

  checkCompliance: async (listingId) => {
    if (!listingId) throw new Error('Listing ID is required');
    try {
      return await propertyFinderApi.getCompliance(listingId);
    } catch (error) {
      console.error(`[ListingService] Compliance check failed for listing ${listingId}:`, error);
      throw error;
    }
  },

  publishListing: async (listingId) => {
    if (!listingId) throw new Error('Listing ID is required');
    try {
      return await propertyFinderApi.publishListing(listingId);
    } catch (error) {
      console.error(`[ListingService] Publish failed for listing ${listingId}:`, error);
      throw error;
    }
  },

  updateListing: async (listingId, updateData) => {
    if (!listingId) throw new Error('Listing ID is required');
    try {
      return await propertyFinderApi.updateListing(listingId, updateData);
    } catch (error) {
      console.error(`[ListingService] Update failed for listing ${listingId}:`, error);
      throw error;
    }
  },

  deleteListing: async (listingId) => {
    if (!listingId) throw new Error('Listing ID is required');
    try {
      return await propertyFinderApi.deleteListing(listingId);
    } catch (error) {
      console.error(`[ListingService] Delete failed for listing ${listingId}:`, error);
      throw error;
    }
  },

  archiveListing: async (listingId) => {
    if (!listingId) throw new Error('Listing ID is required');
    try {
      return await propertyFinderApi.archiveListing(listingId);
    } catch (error) {
      console.error(`[ListingService] Archive failed for listing ${listingId}:`, error);
      throw error;
    }
  },

  unpublishListing: async (listingId, reason = 'other') => {
    if (!listingId) throw new Error('Listing ID is required');
    try {
      return await propertyFinderApi.unpublishListing(listingId, reason);
    } catch (error) {
      console.error(`[ListingService] Unpublish failed for listing ${listingId}:`, error);
      throw error;
    }
  },

  publishAllPortals: async (listingId) => {
    if (!listingId) throw new Error('Listing ID is required');
    try {
      return await propertyFinderApi.publishAllPortals(listingId);
    } catch (error) {
      console.error(`[ListingService] Publish-all failed for listing ${listingId}:`, error);
      throw error;
    }
  },

  publishPfOnly: async (listingId) => {
    if (!listingId) throw new Error('Listing ID is required');
    try {
      return await propertyFinderApi.publishPfOnly(listingId);
    } catch (error) {
      console.error(`[ListingService] Publish PF-only failed for listing ${listingId}:`, error);
      throw error;
    }
  },

  unpublishPfOnly: async (listingId) => {
    if (!listingId) throw new Error('Listing ID is required');
    try {
      return await propertyFinderApi.unpublishPfOnly(listingId);
    } catch (error) {
      console.error(`[ListingService] Unpublish PF-only failed for listing ${listingId}:`, error);
      throw error;
    }
  },

  publishBayut: async (listingId) => {
    if (!listingId) throw new Error('Listing ID is required');
    try {
      return await propertyFinderApi.publishBayut(listingId);
    } catch (error) {
      console.error(`[ListingService] Publish Bayut failed for listing ${listingId}:`, error);
      throw error;
    }
  },

  unpublishBayut: async (listingId) => {
    if (!listingId) throw new Error('Listing ID is required');
    try {
      return await propertyFinderApi.unpublishBayut(listingId);
    } catch (error) {
      console.error(`[ListingService] Unpublish Bayut failed for listing ${listingId}:`, error);
      throw error;
    }
  },

  publishDubizzle: async (listingId) => {
    if (!listingId) throw new Error('Listing ID is required');
    try {
      return await propertyFinderApi.publishDubizzle(listingId);
    } catch (error) {
      console.error(`[ListingService] Publish Dubizzle failed for listing ${listingId}:`, error);
      throw error;
    }
  },

  unpublishDubizzle: async (listingId) => {
    if (!listingId) throw new Error('Listing ID is required');
    try {
      return await propertyFinderApi.unpublishDubizzle(listingId);
    } catch (error) {
      console.error(`[ListingService] Unpublish Dubizzle failed for listing ${listingId}:`, error);
      throw error;
    }
  },

  publishWebsite: async (listingId) => {
    if (!listingId) throw new Error('Listing ID is required');
    try {
      return await propertyFinderApi.publishWebsite(listingId);
    } catch (error) {
      console.error(`[ListingService] Publish Website failed for listing ${listingId}:`, error);
      throw error;
    }
  },

  unpublishWebsite: async (listingId) => {
    if (!listingId) throw new Error('Listing ID is required');
    try {
      return await propertyFinderApi.unpublishWebsite(listingId);
    } catch (error) {
      console.error(`[ListingService] Unpublish Website failed for listing ${listingId}:`, error);
      throw error;
    }
  },

  unpublishAllPortals: async (listingId, reason = 'temporary_hold') => {
    if (!listingId) throw new Error('Listing ID is required');
    try {
      return await propertyFinderApi.unpublishAllPortals(listingId, reason);
    } catch (error) {
      console.error(`[ListingService] Unpublish-all failed for listing ${listingId}:`, error);
      throw error;
    }
  },

  duplicateListing: async (listingId, payload = {}) => {
    if (!listingId) throw new Error('Listing ID is required');
    try {
      return await propertyFinderApi.duplicateListing(listingId, payload);
    } catch (error) {
      console.error(`[ListingService] Duplicate failed for listing ${listingId}:`, error);
      throw error;
    }
  },

  refreshListing: async (listingId, payload = {}) => {
    if (!listingId) throw new Error('Listing ID is required');
    try {
      return await propertyFinderApi.refreshListing(listingId, payload);
    } catch (error) {
      console.error(`[ListingService] Refresh failed for listing ${listingId}:`, error);
      throw error;
    }
  },

  exportListingExcel: async (listingId) => {
    if (!listingId) throw new Error('Listing ID is required');
    try {
      return await propertyFinderApi.exportListingExcel(listingId);
    } catch (error) {
      console.error(`[ListingService] Excel export failed for listing ${listingId}:`, error);
      throw error;
    }
  },

  downloadListingPdf: async (listingId, audience = 'logged_in_agent') => {
    if (!listingId) throw new Error('Listing ID is required');
    try {
      return await propertyFinderApi.downloadListingPdf(listingId, audience);
    } catch (error) {
      console.error(`[ListingService] PDF download failed for listing ${listingId} (${audience}):`, error);
      throw error;
    }
  },

  fetchListings: async (params = {}) => {
    try {
      return await propertyFinderApi.getListings(params);
    } catch (error) {
      console.error('[ListingService] Failed to fetch listings:', error);
      throw error;
    }
  },

  fetchListing: async (listingId) => {
    if (!listingId) throw new Error('Listing ID is required');
    try {
      return await propertyFinderApi.getListing(listingId);
    } catch (error) {
      console.error(`[ListingService] Failed to fetch listing ${listingId}:`, error);
      throw error;
    }
  },

  validateListing: async (listingId) => {
    if (!listingId) throw new Error('Listing ID is required');
    try {
      return await propertyFinderApi.validateListing(listingId);
    } catch (error) {
      console.error(`[ListingService] Validation failed for listing ${listingId}:`, error);
      throw error;
    }
  },

  searchLocations: async (query) => {
    try {
      return await propertyFinderApi.searchLocations(query);
    } catch (error) {
      console.error(`[ListingService] Location search failed for "${query}":`, error);
      throw error;
    }
  },
};

export default listingService;
