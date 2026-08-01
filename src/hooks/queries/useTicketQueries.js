import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ticketService } from '../../services';
import { useToast } from '../../context/NotificationContext';

export const TICKET_QUERY_KEYS = {
  ALL: ['tickets'],
  LIST: (filters) => ['tickets', 'list', filters],
  ADMIN_LIST: (filters) => ['tickets', 'admin', filters],
  DETAILS: (id) => ['tickets', 'details', id],
};

/**
 * Hook to fetch paginated tickets for the tenant's company.
 */
export const useTicketsQuery = (filters = {}) => {
  return useQuery({
    queryKey: TICKET_QUERY_KEYS.LIST(filters),
    queryFn: () => ticketService.getTickets(filters),
    staleTime: 30000, // 30 seconds
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook to fetch all tickets globally for admin panel.
 */
export const useAdminTicketsQuery = (filters = {}, enabled = true) => {
  return useQuery({
    queryKey: TICKET_QUERY_KEYS.ADMIN_LIST(filters),
    queryFn: () => ticketService.getAdminTickets(filters),
    enabled,
    staleTime: 30000,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook to fetch a single ticket's full thread and details.
 * Refetches every 10 seconds for real-time conversation updates when active.
 */
export const useTicketDetailsQuery = (ticketId, options = {}) => {
  const { isAdmin = false } = options;
  return useQuery({
    queryKey: [...TICKET_QUERY_KEYS.DETAILS(ticketId), { isAdmin }],
    queryFn: () => ticketService.getTicketDetails(ticketId, { admin: isAdmin }),
    enabled: !!ticketId,
    refetchInterval: 10000, // Poll every 10 seconds for live updates
    staleTime: 5000,
  });
};

/**
 * Mutation to create a support ticket.
 */
export const useCreateTicketMutation = () => {
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  return useMutation({
    mutationFn: (ticketData) => ticketService.createTicket(ticketData),
    onSuccess: (data) => {
      addToast('Support ticket created successfully!', 'success');
      // Invalidate all ticket list queries
      queryClient.invalidateQueries({ queryKey: TICKET_QUERY_KEYS.ALL });
    },
    onError: (error) => {
      addToast(error?.message || 'Failed to create support ticket. Please try again.', 'error');
    },
  });
};

/**
 * Mutation to post a reply in a ticket thread.
 */
export const usePostMessageMutation = (ticketId, options = {}) => {
  const { isAdmin = false } = options;
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  return useMutation({
    mutationFn: (messageData) => ticketService.postTicketMessage(ticketId, messageData, { admin: isAdmin }),
    onSuccess: () => {
      addToast('Reply sent successfully!', 'success');
      // Invalidate ticket details thread to render the new message instantly
      queryClient.invalidateQueries({ queryKey: TICKET_QUERY_KEYS.DETAILS(ticketId) });
      // Invalidate list queries as the last active timestamp or status may have changed
      queryClient.invalidateQueries({ queryKey: TICKET_QUERY_KEYS.ALL });
    },
    onError: (error) => {
      addToast(error?.message || 'Failed to send reply. Please try again.', 'error');
    },
  });
};

/**
 * Admin mutation to update core parameters of a ticket (status, priority, assignment).
 */
export const useAdminUpdateTicketMutation = (ticketId) => {
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  return useMutation({
    mutationFn: (updateData) => ticketService.updateAdminTicket(ticketId, updateData),
    onSuccess: () => {
      addToast('Ticket parameters updated successfully.', 'success');
      // Sync the specific ticket thread and global dashboard lists
      queryClient.invalidateQueries({ queryKey: TICKET_QUERY_KEYS.DETAILS(ticketId) });
      queryClient.invalidateQueries({ queryKey: TICKET_QUERY_KEYS.ALL });
    },
    onError: (error) => {
      addToast(error?.message || 'Failed to update ticket parameters.', 'error');
    },
  });
};
