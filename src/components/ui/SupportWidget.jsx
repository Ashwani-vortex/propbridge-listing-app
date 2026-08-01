import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/NotificationContext';
import {
  useTicketsQuery,
  useTicketDetailsQuery,
  useCreateTicketMutation,
  usePostMessageMutation
} from '../../hooks/queries/useTicketQueries';

const SupportWidget = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState('main'); // 'main', 'new', 'tickets', 'thread'
  const [selectedTicketId, setSelectedTicketId] = useState(null);

  // Form states - Create Ticket
  const [formCategory, setFormCategory] = useState('');
  const [formPriority, setFormPriority] = useState('medium');
  const [formSubject, setFormSubject] = useState('');
  const [formListingRef, setFormListingRef] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formAttachmentUrl, setFormAttachmentUrl] = useState('');

  // Form states - Reply
  const [replyMessage, setReplyMessage] = useState('');
  const [replyAttachmentUrl, setReplyAttachmentUrl] = useState('');

  // Auto-scroll ref
  const chatEndRef = useRef(null);

  // API Queries — must be called unconditionally before any early return
  const { data: ticketsData, isLoading: isLoadingTickets, refetch: refetchTickets } = useTicketsQuery({ per_page: 1000, user_id: user?.id });
  const { data: ticketDetails, isLoading: isLoadingDetails } = useTicketDetailsQuery(selectedTicketId);

  // API Mutations
  const createTicketMutation = useCreateTicketMutation();
  const postMessageMutation = usePostMessageMutation(selectedTicketId);

  // Auto-scroll inside chat
  const ticket = ticketDetails?.data || ticketDetails || null;

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [ticket?.messages, view, selectedTicketId]);

  // Auth roles check — after all hooks
  // superadmin manages tickets via TicketsPage (admin view), NOT via this widget
  const activeRole = user?.role?.toLowerCase().replace(/\s+/g, '') || 'guest';
  if (!['admin', 'agent', 'owner'].includes(activeRole)) {
    return null;
  }

  const userName = user?.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : 'User';
  const extractTicketsFromPayload = (payload) => {
    if (!payload) return [];
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload.data)) return payload.data;
    if (Array.isArray(payload.tickets)) return payload.tickets;
    if (payload.data && Array.isArray(payload.data.data)) return payload.data.data;
    if (payload.data && Array.isArray(payload.data.tickets)) return payload.data.tickets;
    return [];
  };
  const rawTickets = extractTicketsFromPayload(ticketsData);
  const ticketsList = rawTickets.filter(t => String(t.user_id || t.user?.id || '') === String(user?.id || ''));

  const handleOpen = () => {
    setIsOpen(true);
    refetchTickets();
  };
  const handleClose = () => {
    setIsOpen(false);
    setView('main');
    resetForm();
  };

  const resetForm = () => {
    setFormCategory('');
    setFormPriority('medium');
    setFormSubject('');
    setFormListingRef('');
    setFormDescription('');
    setFormAttachmentUrl('');
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!formCategory) {
      addToast('Please select a category.', 'warning');
      return;
    }
    if (!formSubject.trim()) {
      addToast('Please provide a subject.', 'warning');
      return;
    }
    if (!formDescription.trim()) {
      addToast('Please provide a description.', 'warning');
      return;
    }

    let attachmentUrl = formAttachmentUrl.trim();
    if (attachmentUrl && !/^https?:\/\//i.test(attachmentUrl)) {
      attachmentUrl = 'https://' + attachmentUrl;
    }

    const payload = {
      category: formCategory,
      priority: formPriority,
      subject: formSubject.trim(),
      description: formDescription.trim()
    };

    if (formListingRef.trim()) {
      payload.listing_reference = formListingRef.trim();
    }

    if (attachmentUrl) {
      payload.attachment_url = attachmentUrl;
    }

    try {
      await createTicketMutation.mutateAsync(payload);
      resetForm();
      setView('tickets');
    } catch (err) {
      // Handled by react-query
    }
  };

  const handlePostReply = async (e) => {
    e.preventDefault();
    if (!replyMessage.trim()) return;

    let attachmentUrl = replyAttachmentUrl.trim();
    if (attachmentUrl && !/^https?:\/\//i.test(attachmentUrl)) {
      attachmentUrl = 'https://' + attachmentUrl;
    }

    const payload = {
      message: replyMessage.trim()
    };

    if (attachmentUrl) {
      payload.attachment_url = attachmentUrl;
    }

    try {
      await postMessageMutation.mutateAsync(payload);
      setReplyMessage('');
      setReplyAttachmentUrl('');
    } catch (err) {
      // Handled by react-query
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      const d = new Date(dateString);
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' ' + 
             d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: true });
    } catch (e) {
      return dateString;
    }
  };

  // Submit button enabled state
  const isSubmitEnabled = formCategory && formSubject.trim() && formDescription.trim() && !createTicketMutation.isPending;

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <button 
          onClick={handleOpen}
          style={{ position: 'fixed', bottom: '24px', right: '24px', width: '60px', height: '60px', borderRadius: '50%', background: 'linear-gradient(135deg, rgb(201, 168, 76), rgb(223, 192, 110))', borderWidth: 'medium', borderStyle: 'none', borderColor: 'currentcolor', borderImage: 'initial', cursor: 'pointer', boxShadow: 'rgba(201, 168, 76, 0.35) 0px 4px 20px', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', transition: 'transform 0.2s', transform: 'scale(1)' }}
        >
          💬
        </button>
      )}

      {/* Popups */}
      {isOpen && (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', width: '380px', height: '560px', borderRadius: '16px', background: 'rgb(26, 31, 53)', border: '1px solid rgba(255, 255, 255, 0.08)', boxShadow: 'rgba(0, 0, 0, 0.4) 0px 12px 48px', zIndex: 200, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          
          {/* Header */}
          <div style={{ padding: '14px 16px', background: 'linear-gradient(135deg, rgb(201, 168, 76), rgb(223, 192, 110))', color: 'rgb(10, 14, 26)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
            <div style={{ fontWeight: 800, fontSize: '15px', fontFamily: '"Playfair Display", Georgia, serif' }}>Support</div>
            <div style={{ display: 'flex', gap: '6px' }}>
              {view !== 'main' && (
                <button 
                  onClick={() => setView(view === 'thread' ? 'tickets' : 'main')}
                  style={{ background: 'rgba(0, 0, 0, 0.15)', borderWidth: 'medium', borderStyle: 'none', borderColor: 'currentcolor', borderImage: 'initial', borderRadius: '6px', padding: '4px 8px', cursor: 'pointer', fontSize: '11px', fontWeight: 700, color: 'rgb(10, 14, 26)' }}
                >
                  ← Back
                </button>
              )}
              <button 
                onClick={handleClose}
                style={{ background: 'rgba(0, 0, 0, 0.15)', borderWidth: 'medium', borderStyle: 'none', borderColor: 'currentcolor', borderImage: 'initial', borderRadius: '6px', padding: '4px 8px', cursor: 'pointer', fontSize: '14px', fontWeight: 700, color: 'rgb(10, 14, 26)' }}
              >
                ✕
              </button>
            </div>
          </div>

          {/* VIEW: main */}
          {view === 'main' && (
            <div style={{ flex: '1 1 0%', padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
              <div style={{ fontSize: '40px' }}>👋</div>
              <div style={{ fontSize: '18px', fontWeight: 800, color: 'rgb(240, 240, 240)', fontFamily: '"Playfair Display", Georgia, serif', textAlign: 'center' }}>
                Hi {userName}!
              </div>
              <div style={{ fontSize: '13px', color: 'rgb(136, 146, 164)', textAlign: 'center' }}>
                How can we help you today?
              </div>
              <button 
                onClick={() => setView('new')}
                style={{ padding: '12px 28px', borderRadius: '10px', background: 'rgb(201, 168, 76)', color: 'rgb(10, 14, 26)', borderWidth: 'medium', borderStyle: 'none', borderColor: 'currentcolor', borderImage: 'initial', fontWeight: 700, fontSize: '14px', cursor: 'pointer', fontFamily: '"DM Sans", "Segoe UI", system-ui, -apple-system, sans-serif' }}
              >
                🎫 New Ticket
              </button>
              <button 
                onClick={() => setView('tickets')}
                style={{ padding: '12px 28px', borderRadius: '10px', background: 'transparent', color: 'rgb(201, 168, 76)', border: '1px solid rgb(201, 168, 76)', fontWeight: 700, fontSize: '14px', cursor: 'pointer', fontFamily: '"DM Sans", "Segoe UI", system-ui, -apple-system, sans-serif' }}
              >
                📋 My Tickets ({ticketsList.length})
              </button>
            </div>
          )}

          {/* VIEW: new */}
          {view === 'new' && (
            <form onSubmit={handleCreateSubmit} style={{ flex: '1 1 0%', padding: '16px', overflowY: 'auto' }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: 'rgb(240, 240, 240)', marginBottom: '12px' }}>Create Support Ticket</div>
              
              <div style={{ marginBottom: '10px' }}>
                <label style={{ fontSize: '11px', fontWeight: 700, color: 'rgb(136, 146, 164)', display: 'block', marginBottom: '4px' }}>Category *</label>
                <select 
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  required
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.08)', background: 'rgb(26, 31, 53)', color: 'rgb(240, 240, 240)', fontSize: '12px', outline: 'none' }}
                >
                  <option value="">Select category...</option>
                  <option value="Listing Issue">🏠 Listing Issue</option>
                  <option value="Portal Sync Error">🔗 Portal Sync Error</option>
                  <option value="Account / Access">🔐 Account / Access</option>
                  <option value="Brochure Problem">📄 Brochure Problem</option>
                  <option value="Data Request">📊 Data Request</option>
                  <option value="Other">❓ Other</option>
                </select>
              </div>

              <div style={{ marginBottom: '10px' }}>
                <label style={{ fontSize: '11px', fontWeight: 700, color: 'rgb(136, 146, 164)', display: 'block', marginBottom: '4px' }}>Priority</label>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {['low', 'medium', 'high', 'urgent'].map((p) => {
                    const isActive = formPriority === p;
                    let style = { padding: '5px 12px', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.08)', background: 'transparent', color: 'rgb(136, 146, 164)', fontSize: '11px', fontWeight: 600, cursor: 'pointer', textTransform: 'capitalize' };
                    if (isActive) {
                      style = { padding: '5px 12px', borderRadius: '6px', border: '1px solid rgb(59, 130, 246)', background: 'rgba(59, 130, 246, 0.094)', color: 'rgb(59, 130, 246)', fontSize: '11px', fontWeight: 700, cursor: 'pointer', textTransform: 'capitalize' };
                    }
                    return (
                      <button 
                        key={p}
                        type="button"
                        onClick={() => setFormPriority(p)}
                        style={style}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ marginBottom: '10px' }}>
                <label style={{ fontSize: '11px', fontWeight: 700, color: 'rgb(136, 146, 164)', display: 'block', marginBottom: '4px' }}>Subject *</label>
                <input 
                  placeholder="Brief description of the issue" 
                  type="text" 
                  value={formSubject}
                  onChange={(e) => setFormSubject(e.target.value)}
                  required
                  maxLength={255}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.08)', background: 'rgb(26, 31, 53)', color: 'rgb(240, 240, 240)', fontSize: '12px', boxSizing: 'border-box', outline: 'none' }} 
                />
              </div>

              <div style={{ marginBottom: '10px' }}>
                <label style={{ fontSize: '11px', fontWeight: 700, color: 'rgb(136, 146, 164)', display: 'block', marginBottom: '4px' }}>Listing Reference (optional)</label>
                <input 
                  placeholder="e.g. VW-2456" 
                  type="text" 
                  value={formListingRef}
                  onChange={(e) => setFormListingRef(e.target.value)}
                  maxLength={100}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.08)', background: 'rgb(26, 31, 53)', color: 'rgb(240, 240, 240)', fontSize: '12px', boxSizing: 'border-box', outline: 'none' }} 
                />
              </div>

              <div style={{ marginBottom: '10px' }}>
                <label style={{ fontSize: '11px', fontWeight: 700, color: 'rgb(136, 146, 164)', display: 'block', marginBottom: '4px' }}>Description *</label>
                <textarea 
                  placeholder="Describe your issue in detail..." 
                  rows="4" 
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  required
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.08)', background: 'rgb(26, 31, 53)', color: 'rgb(240, 240, 240)', fontSize: '12px', resize: 'vertical', boxSizing: 'border-box', outline: 'none', fontFamily: '"DM Sans", "Segoe UI", system-ui, -apple-system, sans-serif' }}
                />
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ fontSize: '11px', fontWeight: 700, color: 'rgb(136, 146, 164)', display: 'block', marginBottom: '4px' }}>Attachment URL (optional)</label>
                <input 
                  placeholder="e.g. https://example.com/screenshot.jpg" 
                  type="text" 
                  value={formAttachmentUrl}
                  onChange={(e) => setFormAttachmentUrl(e.target.value)}
                  maxLength={1000}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.08)', background: 'rgb(26, 31, 53)', color: 'rgb(240, 240, 240)', fontSize: '12px', boxSizing: 'border-box', outline: 'none' }} 
                />
              </div>

              <button 
                type="submit"
                disabled={!isSubmitEnabled} 
                style={{ 
                  width: '100%', 
                  padding: '10px', 
                  borderRadius: '8px', 
                  background: isSubmitEnabled ? 'rgb(201, 168, 76)' : 'rgb(85, 85, 85)', 
                  color: isSubmitEnabled ? 'rgb(10, 14, 26)' : 'rgb(136, 136, 136)', 
                  borderWidth: 'medium', 
                  borderStyle: 'none', 
                  borderColor: 'currentcolor', 
                  borderImage: 'initial', 
                  fontWeight: 700, 
                  fontSize: '13px', 
                  cursor: isSubmitEnabled ? 'pointer' : 'not-allowed', 
                  fontFamily: '"DM Sans", "Segoe UI", system-ui, -apple-system, sans-serif' 
                }}
              >
                {createTicketMutation.isPending ? 'Submitting...' : 'Submit Ticket'}
              </button>
            </form>
          )}

          {/* VIEW: tickets */}
          {view === 'tickets' && (
            <div style={{ flex: '1 1 0%', padding: '12px', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: 'rgb(240, 240, 240)', marginBottom: '12px' }}>My Tickets</div>
              
              {isLoadingTickets ? (
                <div style={{ color: 'rgb(136, 146, 164)', fontSize: '12px', textAlign: 'center', padding: '40px' }}>Loading tickets...</div>
              ) : ticketsList.length === 0 ? (
                <div style={{ color: 'rgb(77, 90, 120)', textAlign: 'center', padding: '40px' }}>No tickets yet</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {ticketsList.map((ticket) => (
                    <div 
                      key={ticket.id} 
                      onClick={() => { setSelectedTicketId(ticket.id); setView('thread'); }}
                      style={{ 
                        padding: '10px 12px', 
                        borderRadius: '8px', 
                        background: 'rgba(255, 255, 255, 0.02)', 
                        border: '1px solid rgba(255, 255, 255, 0.06)', 
                        cursor: 'pointer' 
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                        <span style={{ fontSize: '11px', color: 'rgb(201, 168, 76)', fontWeight: 700 }}>{ticket.category}</span>
                        <span style={{ fontSize: '10px', color: 'rgb(136, 146, 164)', textTransform: 'uppercase', fontWeight: 700 }}>
                          {ticket.status}
                        </span>
                      </div>
                      <div style={{ fontSize: '12.5px', color: '#FFF', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {ticket.subject}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px', fontSize: '10px', color: 'rgb(136, 146, 164)' }}>
                        <span style={{ textTransform: 'capitalize' }}>Priority: {ticket.priority}</span>
                        <span>{formatDate(ticket.created_at)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* VIEW: thread */}
          {view === 'thread' && (
            <div style={{ flex: '1 1 0%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              {/* Header Info */}
              {/* Header Info */}
              {ticket && (
                <div style={{ padding: '10px 12px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', background: 'rgba(0, 0, 0, 0.1)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                    <span style={{ color: 'rgb(201, 168, 76)', fontWeight: 700 }}>{ticket.category}</span>
                    <span style={{ color: '#FFF', textTransform: 'uppercase', fontWeight: 700 }}>{ticket.status}</span>
                  </div>
                  <div style={{ fontSize: '13px', color: '#FFF', fontWeight: 700, marginTop: '2px' }}>{ticket.subject}</div>
                </div>
              )}

              {/* Chat messages */}
              <div style={{ flex: '1 1 0%', overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {isLoadingDetails && !ticket ? (
                  <div style={{ color: 'rgb(136, 146, 164)', fontSize: '12px', textAlign: 'center', padding: '40px' }}>Syncing thread...</div>
                ) : ticket ? (
                  <>
                    {/* Main Description */}
                    <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'rgb(136, 146, 164)', marginBottom: '4px' }}>
                        <span>👤 {ticket.user?.name || 'You'}</span>
                        <span>{formatDate(ticket.created_at)}</span>
                      </div>
                      <div style={{ fontSize: '12px', color: 'rgb(220, 220, 220)', lineHeight: 1.4, whiteSpace: 'pre-wrap' }}>{ticket.description}</div>
                      {ticket.attachment_url && (
                        <a href={ticket.attachment_url} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', fontSize: '10px', color: 'rgb(201, 168, 76)', marginTop: '6px', textDecoration: 'underline' }}>
                          📎 View Attachment
                        </a>
                      )}
                    </div>

                    <div style={{ height: '1px', background: 'rgba(255, 255, 255, 0.05)' }}></div>

                    {/* Messages List */}
                    {(ticket.messages || []).map((msg) => {
                      const isStaff = msg.is_staff_reply;
                      const senderName = msg.user?.name || msg.user_name || (isStaff ? 'Staff' : 'You');
                      return (
                        <div 
                          key={msg.id}
                          style={{
                            maxWidth: '85%',
                            alignSelf: isStaff ? 'flex-start' : 'flex-end',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '3px'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: isStaff ? 'flex-start' : 'flex-end', fontSize: '9px', color: 'rgb(136, 146, 164)' }}>
                            <span>{isStaff ? `🔧 ${senderName}` : `👤 ${senderName}`}</span>
                            <span style={{ marginLeft: '6px' }}>{formatDate(msg.created_at)}</span>
                          </div>
                          <div style={{
                            padding: '8px 10px',
                            borderRadius: '8px',
                            background: isStaff ? 'rgba(223, 192, 110, 0.06)' : 'rgba(59, 130, 246, 0.06)',
                            border: isStaff ? '1px solid rgba(223, 192, 110, 0.15)' : '1px solid rgba(59, 130, 246, 0.15)',
                            color: 'rgb(220, 220, 220)',
                            fontSize: '11.5px',
                            lineHeight: 1.4,
                            whiteSpace: 'pre-wrap'
                          }}>
                            {msg.message}
                            {msg.attachment_url && (
                              <a href={msg.attachment_url} target="_blank" rel="noopener noreferrer" style={{ display: 'block', fontSize: '10px', color: isStaff ? '#DFC06E' : '#3B82F6', marginTop: '4px', textDecoration: 'underline' }}>
                                📎 View Attachment
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    <div ref={chatEndRef} />
                  </>
                ) : null}
              </div>

              {/* Reply form */}
              {ticket && (
                <form onSubmit={handlePostReply} style={{ padding: '10px', borderTop: '1px solid rgba(255, 255, 255, 0.08)', background: 'rgba(18, 22, 38, 0.5)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <input 
                      placeholder="Type a reply..." 
                      type="text" 
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      required
                      style={{ flex: 1, padding: '6px 10px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgb(26, 31, 53)', color: '#FFF', fontSize: '11.5px', outline: 'none' }}
                    />
                    <button 
                      type="submit" 
                      disabled={postMessageMutation.isPending || !replyMessage.trim()}
                      style={{ padding: '6px 12px', borderRadius: '6px', background: 'rgb(201, 168, 76)', color: 'rgb(10, 14, 26)', border: 'none', fontWeight: 700, fontSize: '11px', cursor: 'pointer' }}
                    >
                      {postMessageMutation.isPending ? '...' : 'Send'}
                    </button>
                  </div>
                  <input 
                    placeholder="Attach URL (optional)" 
                    type="text" 
                    value={replyAttachmentUrl}
                    onChange={(e) => setReplyAttachmentUrl(e.target.value)}
                    style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.05)', background: 'rgb(18, 22, 38)', color: 'rgb(200, 200, 200)', fontSize: '10px', outline: 'none' }}
                  />
                </form>
              )}
            </div>
          )}

        </div>
      )}
    </>
  );
};

export default SupportWidget;
