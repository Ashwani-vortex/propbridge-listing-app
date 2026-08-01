import api from './apiClient';

const PROPERTY_FINDER_BASE = '/auth/propertyfinder';
const V1_PROPERTY_FINDER_BASE = '/v1/propertyfinder';

const getNestedCollection = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
};

const getResource = (payload) => {
  if (Array.isArray(payload?.data)) return payload;
  if (payload?.data && typeof payload.data === 'object') return payload.data;
  return payload;
};

const sanitizeParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== '')
  );

const propertyFinderApi = {
  endpoints: {
    listings: `${PROPERTY_FINDER_BASE}/listings`,
    listing: (id) => `${PROPERTY_FINDER_BASE}/listings/${id}`,
    publish: (id) => `${PROPERTY_FINDER_BASE}/listings/${id}/publish`,
    publishPfOnly: (id) => `${PROPERTY_FINDER_BASE}/listings/${id}/publish-pf-only`,
    publishAll: (id) => `${PROPERTY_FINDER_BASE}/listings/${id}/publish-all`,
    unpublish: (id) => `${PROPERTY_FINDER_BASE}/listings/${id}/unpublish`,
    unpublishAll: (id) => `${PROPERTY_FINDER_BASE}/listings/${id}/unpublish-all`,
    duplicate: (id) => `${PROPERTY_FINDER_BASE}/listings/${id}/duplicate`,
    refresh: (id) => `${PROPERTY_FINDER_BASE}/listings/${id}/refresh`,
    exportExcel: (id) => `${PROPERTY_FINDER_BASE}/listings/${id}/export/excel`,
    pdf: (id) => `${PROPERTY_FINDER_BASE}/listings/${id}/pdf`,
    compliance: (id) => `${PROPERTY_FINDER_BASE}/listings/${id}/compliance`,
    validate: (id) => `${PROPERTY_FINDER_BASE}/listings/${id}/validate`,
    agents: `${PROPERTY_FINDER_BASE}/agents`,
    locations: `${PROPERTY_FINDER_BASE}/locations`,
    emirates: `${PROPERTY_FINDER_BASE}/emirates`,
    emirateRules: (id) => `${PROPERTY_FINDER_BASE}/emirate-rules/${id}`,
    complianceVerify: (permit) => `${PROPERTY_FINDER_BASE}/compliances/${permit}`,
    unpublishPfOnly: (id) => `${PROPERTY_FINDER_BASE}/listings/${id}/unpublish-pf-only`,
    publishBayut: (id) => `${V1_PROPERTY_FINDER_BASE}/listings/${id}/publish-bayut`,
    unpublishBayut: (id) => `${V1_PROPERTY_FINDER_BASE}/listings/${id}/unpublish-bayut`,
    publishDubizzle: (id) => `${V1_PROPERTY_FINDER_BASE}/listings/${id}/publish-dubizzle`,
    unpublishDubizzle: (id) => `${V1_PROPERTY_FINDER_BASE}/listings/${id}/unpublish-dubizzle`,
    publishWebsite: (id) => `${V1_PROPERTY_FINDER_BASE}/listings/${id}/publish-website`,
    unpublishWebsite: (id) => `${V1_PROPERTY_FINDER_BASE}/listings/${id}/unpublish-website`,
    archive: (id) => `${V1_PROPERTY_FINDER_BASE}/listings/${id}/archive`,
  },

  extractCollection: getNestedCollection,
  extractResource: getResource,

  async getListings(params = {}) {
    const response = await api.get(this.endpoints.listings, { params: sanitizeParams(params) });
    return {
      raw: response,
      items: getNestedCollection(response),
      meta: response?.meta || response?.pagination || null,
      count: response?.count ?? response?.meta?.total ?? getNestedCollection(response).length,
    };
  },

  async getListing(id) {
    return getResource(await api.get(this.endpoints.listing(id)));
  },

  async createListing(data) {
    return getResource(await api.post(this.endpoints.listings, data));
  },

  async updateListing(id, data) {
    return getResource(await api.patch(this.endpoints.listing(id), data));
  },

  async deleteListing(id) {
    return getResource(await api.delete(this.endpoints.listing(id)));
  },

  async publishListing(id) {
    return getResource(await api.post(this.endpoints.publish(id)));
  },

  async publishPfOnly(id) {
    return getResource(await api.post(this.endpoints.publishPfOnly(id)));
  },

  async unpublishPfOnly(id) {
    return getResource(await api.post(this.endpoints.unpublishPfOnly(id)));
  },

  async publishBayut(id) {
    return getResource(await api.post(this.endpoints.publishBayut(id)));
  },

  async unpublishBayut(id) {
    return getResource(await api.post(this.endpoints.unpublishBayut(id)));
  },

  async publishDubizzle(id) {
    return getResource(await api.post(this.endpoints.publishDubizzle(id)));
  },

  async unpublishDubizzle(id) {
    return getResource(await api.post(this.endpoints.unpublishDubizzle(id)));
  },

  async publishWebsite(id) {
    return getResource(await api.post(this.endpoints.publishWebsite(id)));
  },

  async unpublishWebsite(id) {
    return getResource(await api.post(this.endpoints.unpublishWebsite(id)));
  },

  async archiveListing(id) {
    return getResource(await api.post(this.endpoints.archive(id)));
  },

  async publishAllPortals(id) {
    return getResource(await api.post(this.endpoints.publishAll(id)));
  },

  async unpublishListing(id, reason) {
    const payload = reason ? { reason } : undefined;
    return getResource(await api.post(this.endpoints.unpublish(id), payload));
  },

  async unpublishAllPortals(id, reason) {
    const payload = reason ? { reason } : undefined;
    return getResource(await api.post(this.endpoints.unpublishAll(id), payload));
  },

  async duplicateListing(id, data = {}) {
    return getResource(await api.post(this.endpoints.duplicate(id), data));
  },

  async refreshListing(id, data = {}) {
    return getResource(await api.post(this.endpoints.refresh(id), data));
  },

  async exportListingExcel(id) {
    return api.request({
      method: 'get',
      url: this.endpoints.exportExcel(id),
      responseType: 'blob',
    });
  },

  async downloadListingPdf(id, audience = 'logged_in_agent') {
    return api.request({
      method: 'get',
      url: this.endpoints.pdf(id),
      params: { audience },
      responseType: 'blob',
    });
  },

  async getCompliance(id) {
    return getResource(await api.get(this.endpoints.compliance(id)));
  },

  async validateListing(id) {
    return getResource(await api.get(this.endpoints.validate(id)));
  },

  async getAgents(params = {}) {
    const response = await api.get(this.endpoints.agents, { params: sanitizeParams(params) });
    return getNestedCollection(response);
  },

  async getEmirates() {
    const response = await api.get(this.endpoints.emirates);
    return getNestedCollection(response);
  },

  async getLocations(params = {}) {
    const response = await api.get(this.endpoints.locations, { params: sanitizeParams(params) });
    return getNestedCollection(response);
  },

  async searchLocations(query, extraParams = {}) {
    return this.getLocations({ query: query?.trim(), ...extraParams });
  },

  async searchPFLocations(query) {
    if (!query || query.trim().length < 2) return [];
    try {
      const response = await api.get('auth/propertyfinder/locations', {
        params: { search: query.trim() },
      });
      return Array.isArray(response) ? response : getNestedCollection(response);
    } catch (error) {
      console.error('[PF API] searchPFLocations failed:', error);
      return [];
    }
  },

  async searchBayutLocations(query) {
    if (!query || query.trim().length < 2) return [];
    try {
      const response = await api.get('auth/bayut/locations', {
        params: { q: query.trim() },
      });
      return Array.isArray(response) ? response : getNestedCollection(response);
    } catch (error) {
      console.error('[Bayut API] searchBayutLocations failed:', error);
      return [];
    }
  },

  async getComplianceDetails(permitNumber, permitType = 'dld') {
    try {
      const response = await api.get(this.endpoints.complianceVerify(permitNumber), {
        params: { permitType }
      });
      return getResource(response);
    } catch (error) {
      console.error('[PF API] getComplianceDetails failed:', error);
      throw error;
    }
  },

  async getEmirateRules(emirateId) {
    try {
      const response = await api.get(this.endpoints.emirateRules(emirateId));
      return getResource(response);
    } catch (error) {
      console.error('[PF API] getEmirateRules failed:', error);
      throw error;
    }
  }
};

export default propertyFinderApi;
