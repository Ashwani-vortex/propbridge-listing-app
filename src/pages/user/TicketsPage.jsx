import React, { useState, useEffect, useRef } from 'react';
import { ExternalLink } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  useTicketsQuery,
  useAdminTicketsQuery,
  useTicketDetailsQuery,
  usePostMessageMutation,
  useAdminUpdateTicketMutation,
} from '../../hooks/queries/useTicketQueries';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatDate = (d) => {
  if (!d) return '';
  try { return new Date(d).toLocaleString(); } catch { return d; }
};

const PRIORITY_STYLES = {
  low:    { bg: 'rgba(16,185,129,0.08)',  color: '#10b981' },
  medium: { bg: 'rgba(59,130,246,0.08)',  color: '#3b82f6' },
  high:   { bg: 'rgba(245,158,11,0.08)',  color: '#f59e0b' },
  urgent: { bg: 'rgba(239,68,68,0.08)',   color: '#ef4444' },
};

const STATUS_STYLES = {
  open:          { bg: 'rgba(59,130,246,0.08)',  color: '#3b82f6' },
  'in progress': { bg: 'rgba(245,158,11,0.08)',  color: '#f59e0b' },
  resolved:      { bg: 'rgba(16,185,129,0.08)',  color: '#10b981' },
  closed:        { bg: 'rgba(136,146,164,0.08)', color: '#8892a4' },
};

const badge = (map, key) => {
  const s = map[(key || '').toLowerCase()] || { bg: 'rgba(136,146,164,0.08)', color: '#8892a4' };
  return {
    display: 'inline-flex', padding: '3px 8px', borderRadius: '6px',
    background: s.bg, color: s.color,
    fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', fontFamily: 'monospace',
  };
};

const inputStyle = (extra = {}) => ({
  flex: 1, padding: '8px 12px', borderRadius: '8px',
  border: '1px solid rgba(255,255,255,0.08)',
  background: 'rgb(26,31,53)', color: 'rgb(240,240,240)',
  fontSize: '12px', outline: 'none',
  fontFamily: '"DM Sans", "Segoe UI", system-ui, sans-serif',
  ...extra,
});

const extractTicketsFromPayload = (payload) => {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.data)) return payload.data;
  if (Array.isArray(payload.tickets)) return payload.tickets;
  if (Array.isArray(payload.items)) return payload.items;
  if (payload.data && Array.isArray(payload.data.data)) return payload.data.data;
  if (payload.data && Array.isArray(payload.data.tickets)) return payload.data.tickets;
  return [];
};

// ─── Ticket Detail Panel ───────────────────────────────────────────────────────

const TicketDetail = ({ ticketId, onBack, isSuperAdmin }) => {
  const { user: currentUser } = useAuth();
  const { isDarkMode } = useTheme();
  const { data: ticketData, isLoading } = useTicketDetailsQuery(ticketId, { isAdmin: isSuperAdmin });
  const postMessageMutation = usePostMessageMutation(ticketId, { isAdmin: isSuperAdmin });
  const adminUpdateMutation = useAdminUpdateTicketMutation(ticketId);

  const [replyText, setReplyText]   = useState('');
  const [noteText, setNoteText]     = useState('');
  const [ticketStatus, setTicketStatus] = useState('');
  const chatEndRef = useRef(null);
  const theme = isDarkMode ? {
    panel: 'rgb(26,31,53)',
    panelBorder: '1px solid rgba(255,255,255,0.08)',
    textPrimary: 'rgb(240,240,240)',
    textMuted: 'rgb(136,146,164)',
    bubble: 'rgb(17,24,39)',
    bubbleSoft: 'rgba(17,24,39,0.5)',
    inputBg: 'rgb(26,31,53)',
    inputBorder: '1px solid rgba(255,255,255,0.08)',
  } : {
    panel: '#ffffff',
    panelBorder: '1px solid rgba(15,23,42,0.10)',
    textPrimary: '#111827',
    textMuted: '#64748b',
    bubble: '#f8fafc',
    bubbleSoft: '#f1f5f9',
    inputBg: '#ffffff',
    inputBorder: '1px solid rgba(15,23,42,0.14)',
  };

  // getTicketDetails returns response.data already → shape: { data: ticket } or just ticket
  const ticket = ticketData?.data || ticketData || null;

  useEffect(() => {
    if (ticket?.status) {
      setTicketStatus(ticket.status.toLowerCase());
    }
  }, [ticket?.id, ticket?.status]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [ticket?.messages]);

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    try { await postMessageMutation.mutateAsync({ message: replyText.trim() }); setReplyText(''); }
    catch { /* handled by hook */ }
  };

  const handleNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    try { await postMessageMutation.mutateAsync({ message: noteText.trim(), is_internal: true }); setNoteText(''); }
    catch { /* handled by hook */ }
  };

  const handleStatusSave = async () => {
    if (!isSuperAdmin || !ticketStatus) return;
    try { await adminUpdateMutation.mutateAsync({ status: ticketStatus }); }
    catch { /* handled by hook */ }
  };

  if (isLoading && !ticket) {
    return <div style={{ padding: '40px', textAlign: 'center', color: theme.textMuted, fontSize: '13px' }}>Loading ticket…</div>;
  }
  if (!ticket) {
    return <div style={{ padding: '40px', textAlign: 'center', color: theme.textMuted, fontSize: '13px' }}>Ticket not found.</div>;
  }

  return (
    <div>
      {/* Back */}
      <button onClick={onBack} style={{
        display: 'flex', alignItems: 'center', gap: '5px',
        fontSize: '14px', fontWeight: 700, color: '#c9a84c',
        background: 'none', border: 'none', cursor: 'pointer', marginBottom: '14px',
        fontFamily: '"DM Sans", "Segoe UI", system-ui, sans-serif',
      }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="#c9a84c" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round"
          style={{ width: '15px', height: '15px', flexShrink: 0 }}>
          <polyline points="15 18 9 12 15 6" />
        </svg>
        Back to Tickets
      </button>

      {/* Info grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
        {/* Ticket info */}
        <div style={{ background: theme.panel, border: theme.panelBorder, borderRadius: '12px', padding: '16px' }}>
          <div style={{ fontSize: '14px', fontWeight: 700, color: theme.textPrimary, marginBottom: '8px', fontFamily: '"Playfair Display", Georgia, serif' }}>
            Ticket {ticket.ticket_number || `#${ticket.id}`}
          </div>
          <div style={{ fontSize: '12px', color: theme.textMuted, lineHeight: 1.8 }}>
            <div>Subject: <strong style={{ color: theme.textPrimary }}>{ticket.subject}</strong></div>
            <div>Category: {ticket.category}</div>
            <div>Created: {formatDate(ticket.created_at)}</div>
            {ticket.listing_reference && (
              <div>Ref: <strong style={{ color: '#c9a84c' }}>{ticket.listing_reference}</strong></div>
            )}
          </div>
        </div>

        {/* User + status controls */}
        <div style={{ background: theme.panel, border: theme.panelBorder, borderRadius: '12px', padding: '16px' }}>
          <div style={{ fontSize: '14px', fontWeight: 700, color: theme.textPrimary, marginBottom: '8px' }}>User Info</div>
          <div style={{ fontSize: '12px', color: theme.textMuted, lineHeight: 1.8 }}>
            <div>Name: <strong style={{ color: theme.textPrimary }}>{ticket.user?.name || `${ticket.user?.first_name || ''} ${ticket.user?.last_name || ''}`.trim() || '—'}</strong></div>
            <div>Role: {ticket.user?.role || '—'}</div>
            <div>Email: {ticket.user?.email || '—'}</div>
            {ticket.user?.company && <div>Company: {ticket.user.company}</div>}
          </div>
          <div style={{ display: 'flex', gap: '6px', marginTop: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            {isSuperAdmin ? (
              <>
                <select
                  value={ticketStatus}
                  onChange={(e) => setTicketStatus(e.target.value)}
                  style={{
                    padding: '6px 10px', borderRadius: '6px',
                    border: theme.inputBorder,
                    background: theme.inputBg, color: theme.textPrimary,
                    fontSize: '11px', fontFamily: '"DM Sans", "Segoe UI", system-ui, sans-serif',
                  }}
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
                <button
                  onClick={handleStatusSave}
                  disabled={adminUpdateMutation.isPending}
                  style={{
                    padding: '6px 10px', borderRadius: '6px',
                    background: 'rgba(201,168,76,0.12)', color: '#c9a84c',
                    border: '1px solid rgba(201,168,76,0.25)', fontWeight: 700,
                    fontSize: '11px', cursor: 'pointer',
                    opacity: adminUpdateMutation.isPending ? 0.6 : 1,
                  }}
                >
                  {adminUpdateMutation.isPending ? 'Saving…' : 'Save'}
                </button>
              </>
            ) : (
              <span style={{ ...badge(STATUS_STYLES, ticket.status), padding: '6px 10px' }}>{ticket.status}</span>
            )}
            <span style={{ ...badge(PRIORITY_STYLES, ticket.priority), padding: '6px 10px' }}>{ticket.priority}</span>
          </div>
        </div>
      </div>

      {/* Message Thread */}
      <div style={{ background: theme.panel, border: theme.panelBorder, borderRadius: '12px', padding: '16px', marginBottom: '14px' }}>
        <div style={{ fontSize: '14px', fontWeight: 700, color: theme.textPrimary, marginBottom: '12px' }}>Message Thread</div>

        <div style={{ maxHeight: '300px', overflowY: 'auto', marginBottom: '12px', paddingRight: '4px' }}>
          {/* Original description */}
          {(() => {
            const isOriginalOwn = String(ticket.user?.id || ticket.user_id) === String(currentUser?.id);
            return (
              <div style={{ display: 'flex', justifyContent: isOriginalOwn ? 'flex-end' : 'flex-start', width: '100%', marginBottom: '8px' }}>
                <div style={{
                  padding: '10px 14px',
                  borderRadius: isOriginalOwn ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                  background: isOriginalOwn ? 'rgba(201,168,76,0.15)' : theme.bubble,
                  border: isOriginalOwn ? '1px solid rgba(201,168,76,0.3)' : '1px solid rgba(15,23,42,0.05)',
                  maxWidth: '75%',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: isOriginalOwn ? '#c9a84c' : 'rgb(59,130,246)' }}>
                      {isOriginalOwn ? 'You' : (ticket.user?.name || ticket.user?.first_name || 'User')}
                    </span>
                    <span style={{ fontSize: '9px', color: theme.textMuted }}>{formatDate(ticket.created_at)}</span>
                  </div>
                  <div style={{ fontSize: '12px', color: theme.textPrimary, whiteSpace: 'pre-wrap' }}>{ticket.description}</div>
                  {ticket.attachment_url && (
                    <a href={ticket.attachment_url} target="_blank" rel="noopener noreferrer"
                      style={{ display: 'block', fontSize: '10px', color: '#c9a84c', marginTop: '4px', textDecoration: 'underline' }}>
                      📎 View Attachment
                    </a>
                  )}
                </div>
              </div>
            );
          })()}

          {/* System note */}
          <div style={{ display: 'flex', justifyContent: 'flex-start', width: '100%', marginBottom: '8px' }}>
            <div style={{
              padding: '10px 14px',
              borderRadius: '12px 12px 12px 2px',
              background: theme.bubbleSoft,
              border: '1px solid rgba(15,23,42,0.05)',
              maxWidth: '75%',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px', marginBottom: '4px' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: 'rgb(77,90,120)' }}>System</span>
                <span style={{ fontSize: '9px', color: theme.textMuted }}>{formatDate(ticket.created_at)}</span>
              </div>
              <div style={{ fontSize: '12px', color: theme.textMuted, fontStyle: 'italic' }}>
                Ticket created. A Super Admin will review your issue shortly.
              </div>
            </div>
          </div>

          {/* Conversation messages */}
          {(ticket.messages || []).map((msg) => {
            const isInternal = msg.is_internal;
            const isStaff = msg.is_staff_reply;
            const isOwn = String(msg.user_id || msg.user?.id) === String(currentUser?.id);

            let background = theme.bubble;
            let border = '1px solid rgba(15,23,42,0.05)';
            
            if (isInternal) {
              background = 'rgba(139,92,246,0.06)';
              border = '1px solid rgba(139,92,246,0.2)';
            } else if (isOwn) {
              background = 'rgba(201,168,76,0.15)';
              border = '1px solid rgba(201,168,76,0.3)';
            } else if (isStaff) {
              background = 'rgba(201,168,76,0.06)';
              border = '1px solid rgba(201,168,76,0.15)';
            }

            const bubbleRadius = isOwn ? '12px 12px 2px 12px' : '12px 12px 12px 2px';

            return (
              <div key={msg.id} style={{ display: 'flex', justifyContent: isOwn ? 'flex-end' : 'flex-start', width: '100%', marginBottom: '8px' }}>
                <div style={{
                  padding: '10px 14px',
                  borderRadius: bubbleRadius,
                  background,
                  border,
                  maxWidth: '75%',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px', marginBottom: '4px' }}>
                    <span style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      color: isInternal ? 'rgb(139,92,246)' : isOwn ? '#c9a84c' : isStaff ? '#c9a84c' : 'rgb(59,130,246)',
                    }}>
                      {isInternal ? '🔒 ' : isOwn ? '👤 ' : isStaff ? '🔧 ' : '👤 '}
                      {isOwn ? 'You' : (msg.user?.name || msg.user_name || (isStaff ? 'Staff' : 'User'))}
                    </span>
                    <span style={{ fontSize: '9px', color: theme.textMuted }}>{formatDate(msg.created_at)}</span>
                  </div>
                  <div style={{ fontSize: '12px', color: theme.textPrimary, whiteSpace: 'pre-wrap', fontStyle: isInternal ? 'italic' : 'normal' }}>
                    {msg.message}
                  </div>
                  {msg.attachment_url && (
                    <a href={msg.attachment_url} target="_blank" rel="noopener noreferrer"
                      style={{ display: 'block', fontSize: '10px', color: '#c9a84c', marginTop: '4px', textDecoration: 'underline' }}>
                      📎 View Attachment
                    </a>
                  )}
                </div>
              </div>
            );
          })}
          <div ref={chatEndRef} />
        </div>

        {/* Reply */}
        <form onSubmit={handleReply} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
          <input
            placeholder="Reply to user…"
            type="text"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            style={inputStyle({
              border: theme.inputBorder,
              background: theme.inputBg,
              color: theme.textPrimary,
            })}
          />
          <button type="submit" disabled={postMessageMutation.isPending || !replyText.trim()} style={{
            padding: '8px 16px', borderRadius: '8px',
            background: 'rgb(201,168,76)', color: 'rgb(10,14,26)',
            border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: '12px',
            opacity: (postMessageMutation.isPending || !replyText.trim()) ? 0.5 : 1,
          }}>
            {postMessageMutation.isPending ? '…' : 'Reply'}
          </button>
        </form>

        {/* Internal note — superadmin only */}
        {isSuperAdmin && (
          <form onSubmit={handleNote} style={{ display: 'flex', gap: '8px' }}>
            <input
              placeholder="Internal note (only visible to admins)…"
              type="text"
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              style={inputStyle({
                border: '1px solid rgba(139,92,246,0.25)',
                background: isDarkMode ? 'rgba(139,92,246,0.03)' : 'rgba(139,92,246,0.06)',
                color: theme.textPrimary,
              })}
            />
            <button type="submit" disabled={postMessageMutation.isPending || !noteText.trim()} style={{
              padding: '8px 16px', borderRadius: '8px',
              background: 'rgba(139,92,246,0.125)', color: 'rgb(139,92,246)',
              border: '1px solid rgba(139,92,246,0.25)', fontWeight: 700,
              cursor: 'pointer', fontSize: '11px',
              opacity: (postMessageMutation.isPending || !noteText.trim()) ? 0.5 : 1,
            }}>
              Add Note
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

// ─── Ticket Table ─────────────────────────────────────────────────────────────

const TicketTable = ({ tickets, isLoading, onSelect }) => (
  <div className="bg-white dark:bg-[#1a1f33] border border-slate-200/60 dark:border-white/5 rounded-[12px] overflow-hidden shadow-sm">
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-[#fcfaf5] dark:bg-[#1e2440] transition-colors">
            {['ID', 'Subject', 'Category', 'Priority', 'Status', 'Created', ''].map((h) => (
              <th key={h} className="p-[10px_12px] text-left text-[10px] font-bold text-slate-400 dark:text-[#4d5a78] uppercase tracking-[0.8px] border-b border-slate-100 dark:border-white/5">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
          {isLoading ? (
            <tr><td colSpan="7" className="p-10 text-center text-slate-400 dark:text-[#4d5a78] text-[13px]">Loading tickets…</td></tr>
          ) : tickets.length === 0 ? (
            <tr><td colSpan="7" className="p-10 text-center text-slate-400 dark:text-[#4d5a78] text-[13px]">No tickets found</td></tr>
          ) : (
            tickets.map((ticket) => (
              <tr
                key={ticket.id}
                onClick={() => onSelect(ticket.id)}
                className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
              >
                <td className="p-[10px_12px] text-[13px] font-bold text-[#c9a84c] font-mono">
                  {ticket.ticket_number || `#${ticket.id}`}
                </td>
                <td className="p-[10px_12px] text-[13px] font-semibold text-[#111424] dark:text-[#f0f0f0] max-w-[180px] overflow-hidden text-ellipsis whitespace-nowrap">
                  {ticket.subject}
                </td>
                <td className="p-[10px_12px]">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400 dark:text-[#8892a4] font-medium">
                    <ExternalLink className="w-3 h-3 opacity-60" />
                    <span>{ticket.category}</span>
                  </div>
                </td>
                <td className="p-[10px_12px]">
                  <span style={badge(PRIORITY_STYLES, ticket.priority)}>{ticket.priority}</span>
                </td>
                <td className="p-[10px_12px]">
                  <span style={badge(STATUS_STYLES, ticket.status)}>{ticket.status}</span>
                </td>
                <td className="p-[10px_12px] text-[11px] text-slate-400 dark:text-[#8892a4] font-mono">
                  {formatDate(ticket.created_at)}
                </td>
                <td className="p-[10px_12px]">
                  <button
                    onClick={(e) => { e.stopPropagation(); onSelect(ticket.id); }}
                    style={{ fontSize: '11px', fontWeight: 700, color: '#c9a84c', background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    View →
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </div>
);

// ─── Main Page ────────────────────────────────────────────────────────────────

const TicketsPage = () => {
  const { user } = useAuth();
  const activeRole = user?.role?.toLowerCase().replace(/\s+/g, '') || 'guest';
  const isSuperAdmin = activeRole === 'superadmin';

  const [selectedTicketId, setSelectedTicketId] = useState(null);

  // Superadmin → admin endpoint (all company tickets globally)
  // Tenant roles → tenant endpoint (their company only)
  const listFilters = { per_page: 1000 };
  const adminQuery  = useAdminTicketsQuery(listFilters, isSuperAdmin);
  const tenantQuery = useTicketsQuery(listFilters);

  const isLoading = isSuperAdmin ? adminQuery.isLoading  : tenantQuery.isLoading;
  const rawData   = isSuperAdmin ? adminQuery.data        : tenantQuery.data;

  // Both endpoints return raw axios response → .data = API body → .data = array
  const tickets = extractTicketsFromPayload(rawData);

  const statuses = ['open', 'in progress', 'resolved', 'closed'];
  const ticketStats = [
    { label: 'Open',        value: tickets.filter(t => (t.status||'').toLowerCase() === 'open').length,        color: '#3b82f6' },
    { label: 'In Progress', value: tickets.filter(t => (t.status||'').toLowerCase() === 'in progress').length, color: '#f59e0b' },
    { label: 'Resolved',    value: tickets.filter(t => (t.status||'').toLowerCase() === 'resolved').length,    color: '#10b981' },
    { label: 'Closed',      value: tickets.filter(t => (t.status||'').toLowerCase() === 'closed').length,      color: '#8892a4' },
  ];

  return (
    <div className="min-h-full bg-[#fdfcf9] dark:bg-[#0a0d14] py-8 px-6 lg:px-10 transition-colors duration-300">
      <div className="max-w-full mx-auto">

        {selectedTicketId ? (
          <TicketDetail
            ticketId={selectedTicketId}
            onBack={() => setSelectedTicketId(null)}
            isSuperAdmin={isSuperAdmin}
          />
        ) : (
          <>
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-[20px] font-extrabold font-serif text-[#111424] dark:text-[#f0f0f0] flex items-center gap-2">
                🎫 {isSuperAdmin ? 'All Support Tickets' : 'Support Tickets'}
              </h2>
              <div className="text-[13px] text-slate-400 dark:text-[#8892a4] font-medium">
                {tickets.length} ticket{tickets.length !== 1 ? 's' : ''}
                {isSuperAdmin && <span className="ml-2 text-[10px] uppercase tracking-wider font-bold" style={{ color: '#c9a84c' }}>Admin View</span>}
              </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              {ticketStats.map((stat) => (
                <div key={stat.label} className="bg-white dark:bg-[#1a1f33] border border-slate-200/60 dark:border-white/5 rounded-[10px] p-3.5 text-center transition-all hover:shadow-sm">
                  <div className="text-2xl font-extrabold font-mono" style={{ color: stat.color }}>{stat.value}</div>
                  <div className="text-[11px] font-semibold text-slate-400 dark:text-[#8892a4] mt-1 uppercase tracking-tight">{stat.label}</div>
                </div>
              ))}
            </div>

            <TicketTable tickets={tickets} isLoading={isLoading} onSelect={setSelectedTicketId} />
          </>
        )}
      </div>
    </div>
  );
};

export default TicketsPage;
