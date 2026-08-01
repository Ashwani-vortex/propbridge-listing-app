import api from './apiClient';

/**
 * Helper to clean and sanitize query parameters.
 */
const sanitizeParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== '')
  );

const isAccessError = (error) => {
  const status = error?.status || error?.response?.status;
  return status === 401 || status === 403 || status === 404;
};

/**
 * Ticket Service
 * Connects frontend ticket management to PropBridge REST endpoints.
 */
const ticketService = {
  /**
   * Fetch paginated tickets for the user's company (Tenant scope)
   * GET /api/auth/tickets
   */
  getTickets: async (filters = {}) => {
    try {
      const response = await api.get('/auth/tickets', { params: sanitizeParams(filters) });
      return response;
    } catch (error) {
      console.error('[TicketService] Failed to fetch company tickets:', error);
      throw error;
    }
  },

  /**
   * Create a new support ticket (Tenant scope)
   * POST /api/auth/tickets
   */
  createTicket: async (ticketData) => {
    try {
      const response = await api.post('/auth/tickets', ticketData);
      return response.data || response;
    } catch (error) {
      console.error('[TicketService] Failed to create support ticket:', error);
      throw error;
    }
  },

  /**
   * View details of a specific ticket, including the full conversation thread
   * GET /api/auth/tickets/{id}
   */
  getTicketDetails: async (ticketId, options = {}) => {
    if (!ticketId) throw new Error('Ticket ID is required');
    const { admin = false } = options;
    const primaryPath = admin ? `/auth/admin/tickets/${ticketId}` : `/auth/tickets/${ticketId}`;
    const fallbackPath = admin ? `/auth/tickets/${ticketId}` : `/auth/admin/tickets/${ticketId}`;
    try {
      if (admin) {
        return await api.patch(primaryPath);
      } else {
        return await api.get(primaryPath);
      }
    } catch (error) {
      // Some environments expose details only on one of these routes.
      if (isAccessError(error)) {
        try {
          if (admin) {
            return await api.get(fallbackPath);
          } else {
            return await api.patch(fallbackPath);
          }
        } catch {
          // fallthrough to original error below
        }
      }
      console.error(`[TicketService] Failed to fetch details for ticket ${ticketId}:`, error);
      throw error;
    }
  },

  /**
   * Post a message or reply inside a ticket thread
   * POST /api/auth/tickets/{id}/messages
   */
  postTicketMessage: async (ticketId, messageData, options = {}) => {
    if (!ticketId) throw new Error('Ticket ID is required');
    const { admin = false } = options;
    const primaryPath = admin ? `/auth/admin/tickets/${ticketId}/messages` : `/auth/tickets/${ticketId}/messages`;
    const fallbackPath = admin ? `/auth/tickets/${ticketId}/messages` : `/auth/admin/tickets/${ticketId}/messages`;
    try {
      return await api.post(primaryPath, messageData);
    } catch (error) {
      if (isAccessError(error)) {
        try {
          return await api.post(fallbackPath, messageData);
        } catch {
          // fallthrough to original error below
        }
      }
      console.error(`[TicketService] Failed to post reply to ticket ${ticketId}:`, error);
      throw error;
    }
  },

  /**
   * Admin: List all tickets globally (Global Dashboard)
   * GET /api/auth/admin/tickets
   */
  getAdminTickets: async (filters = {}) => {
    try {
      const response = await api.get('/auth/admin/tickets', { params: sanitizeParams(filters) });
      return response;
    } catch (error) {
      console.error('[TicketService] Admin global ticket search failed:', error);
      throw error;
    }
  },

  /**
   * Admin: Update ticket core parameters (status, priority, assignment)
   * PATCH /api/auth/admin/tickets/{id}
   */
  updateAdminTicket: async (ticketId, updateData) => {
    if (!ticketId) throw new Error('Ticket ID is required');
    try {
      const response = await api.patch(`/auth/admin/tickets/${ticketId}`, updateData);
      return response.data || response;
    } catch (error) {
      console.error(`[TicketService] Admin failed to update ticket ${ticketId}:`, error);
      throw error;
    }
  }
};

export default ticketService;
