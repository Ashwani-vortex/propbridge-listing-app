import React, { useState, useRef, useEffect, useCallback, useLayoutEffect } from 'react';
import ReactDOM from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  SquarePen,
  Copy,
  RotateCw,
  Printer,
  LayoutGrid,
  Download,
  SendHorizontal,
  Search,
  Building2,
  Home,
  Globe,
  Archive,
  Trash2,
  MoreVertical,
  ChevronDown
} from 'lucide-react';
import GenerateBrochureModal from './modals/GenerateBrochureModal';
import DuplicateListingModal from './modals/DuplicateListingModal';
import RefreshListingModal from './modals/RefreshListingModal';
import { useAuth } from '../../../context/AuthContext';

import { 
  usePublishPFOnlyListing,
  useDeletePFListing,
  useArchivePFListing,
  useRefreshPFListing,
  usePublishAllPFPortals,
  useUnpublishAllPFPortals,
  useUnpublishPFOnlyListing,
  usePublishBayutListing,
  useUnpublishBayutListing,
  usePublishDubizzleListing,
  useUnpublishDubizzleListing,
  usePublishWebsiteListing,
  useUnpublishWebsiteListing
} from '../../../features/property-finder/api';
import { useToast } from '../../../context/NotificationContext';

const ActionDropdown = ({ listingId, listing, align = 'left' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isDropUp, setIsDropUp] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const [isBrochureModalOpen, setIsBrochureModalOpen] = useState(false);
  const [isDuplicateModalOpen, setIsDuplicateModalOpen] = useState(false);
  const [isRefreshModalOpen, setIsRefreshModalOpen] = useState(false);
  const dropdownRef = useRef(null);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { user } = useAuth();

  // API Mutations
  const { mutateAsync: publishPfOnly } = usePublishPFOnlyListing();
  const { mutateAsync: publishAll } = usePublishAllPFPortals();
  const { mutateAsync: unpublishAll } = useUnpublishAllPFPortals();
  const { mutateAsync: deleteListing } = useDeletePFListing();
  const { mutateAsync: archiveListing } = useArchivePFListing();
  const { mutateAsync: refreshListing } = useRefreshPFListing();
  const { mutateAsync: unpublishPfOnly } = useUnpublishPFOnlyListing();
  const { mutateAsync: publishBayut } = usePublishBayutListing();
  const { mutateAsync: unpublishBayut } = useUnpublishBayutListing();
  const { mutateAsync: publishDubizzle } = usePublishDubizzleListing();
  const { mutateAsync: unpublishDubizzle } = useUnpublishDubizzleListing();
  const { mutateAsync: publishWebsite } = usePublishWebsiteListing();
  const { mutateAsync: unpublishWebsite } = useUnpublishWebsiteListing();

  const normalizeRole = (role) => String(role || '').toLowerCase().replace(/\s+/g, '');
  const activeRole = normalizeRole(user?.role);
  const isAdminLike = activeRole.includes('superadmin') || activeRole.includes('admin');
  const isAgentLike = activeRole.includes('agent');
  const isOwnerLike = activeRole.includes('owner');

  const downloadBlob = (blob, fileName) => {
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.URL.revokeObjectURL(url);
  };

  const getListingValue = (key, fallback = '-') => {
    const value = listing?.[key];
    if (value === undefined || value === null || value === '') return fallback;
    return value;
  };

  const normalizeText = (value, fallback = '-') => {
    if (value === undefined || value === null || value === '') return fallback;
    if (typeof value === 'object') {
      if (typeof value.en === 'string' && value.en.trim()) return value.en;
      if (typeof value.ar === 'string' && value.ar.trim()) return value.ar;
      return fallback;
    }
    return String(value);
  };

  const escapeHtml = (value) =>
    String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');

  const downloadExcel = async () => {
    const imageCount = Array.isArray(listing?.images) ? listing.images.length : 0;
    const portals = listing?.portals && typeof listing.portals === 'object'
      ? Object.entries(listing.portals).filter(([, enabled]) => Boolean(enabled)).map(([name]) => name.toUpperCase()).join(', ')
      : '-';
    const rows = [
      ['Listing ID', getListingValue('id', listingId)],
      ['Reference', getListingValue('reference', getListingValue('reference_no'))],
      ['Title', normalizeText(listing?.title, getListingValue('title'))],
      ['Description', normalizeText(listing?.description, getListingValue('description'))],
      ['Property Type', getListingValue('type', getListingValue('property_type'))],
      ['Category', getListingValue('category')],
      ['Purpose', getListingValue('listing_type', getListingValue('purpose'))],
      ['Price', getListingValue('price')],
      ['Currency', getListingValue('price_currency')],
      ['Bedrooms', getListingValue('beds', getListingValue('bedrooms'))],
      ['Bathrooms', getListingValue('baths', getListingValue('bathrooms'))],
      ['Size (sqft)', getListingValue('sqft', getListingValue('size'))],
      ['Status', getListingValue('status')],
      ['Quality Score', getListingValue('score')],
      ['Is Compliant', getListingValue('is_compliant', '-')],
      ['Published At', getListingValue('published_at')],
      ['Created At', getListingValue('created_at')],
      ['Updated At', getListingValue('updated_at')],
      ['Emirate', getListingValue('emirate', getListingValue('uae_emirate'))],
      ['City', getListingValue('city', getListingValue('pf_city'))],
      ['Community', getListingValue('community', getListingValue('pf_community'))],
      ['Sub Community', getListingValue('subCommunity', getListingValue('pf_subcommunity'))],
      ['Building', getListingValue('building_name', getListingValue('pf_building'))],
      ['Latitude', getListingValue('latitude')],
      ['Longitude', getListingValue('longitude')],
      ['Permit Number', getListingValue('permit_number', getListingValue('permitNumber'))],
      // ['Advertisement Number', getListingValue('advertisement_number')],
      ['Listing Agent', getListingValue('agent_name', listing?.agent?.name || '-')],
      ['Listing Owner', getListingValue('owner_name', listing?.owner?.name || '-')],
      ['Portals Enabled', portals],
      ['Image Count', imageCount],
      ['Virtual Tour URL', getListingValue('virtual_tour_url')],
      ['Reference URL', getListingValue('pf_listing_url')],
    ];

    const csvEscape = (value) => {
      const text = String(value ?? '');
      const escaped = text.replace(/"/g, '""');
      return `"${escaped}"`;
    };
    const csvContent = [
      ['Field', 'Value'],
      ...rows
    ]
      .map((row) => row.map(csvEscape).join(','))
      .join('\r\n');

    // BOM ensures Excel correctly reads UTF-8.
    const bom = '\uFEFF';
    const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' });
    const fallbackRef = listing?.reference || listing?.reference_no || `listing-${listingId}`;
    const safeRef = String(fallbackRef).replace(/[^a-zA-Z0-9-_]/g, '_');
    downloadBlob(blob, `${safeRef}.csv`);
    addToast('Excel export downloaded.', 'success');
  };

  const downloadPdf = async (audience) => {
    const audienceLabelMap = {
      logged_in_agent: 'Logged-In Agent',
      listing_agent: 'Listing Agent',
      listing_owner: 'Listing Owner',
    };
    const audienceLabel = audienceLabelMap[audience] || 'User';

    const roleLabelMap = {
      logged_in_agent: user?.name || 'Current User',
      listing_agent: listing?.agent_name || listing?.agent?.name || 'Listing Agent',
      listing_owner: listing?.owner_name || listing?.owner?.name || 'Listing Owner',
    };
    const viewerName = roleLabelMap[audience] || 'User';

    const emailMap = {
      logged_in_agent: user?.email || '',
      listing_agent: listing?.agent_email || listing?.agent?.email || '',
      listing_owner: listing?.owner_email || listing?.owner?.email || '',
    };
    const phoneMap = {
      logged_in_agent: user?.phone || user?.mobile || '',
      listing_agent: listing?.agent_phone || listing?.agent?.phone || listing?.agent?.mobile || '',
      listing_owner: listing?.owner_phone || listing?.owner?.phone || listing?.owner?.mobile || '',
    };
    const viewerEmail = emailMap[audience] || '';
    const viewerPhone = phoneMap[audience] || '';
    const opened = window.open('', '_blank', 'width=1024,height=768');
    if (!opened) {
      addToast('Please allow popups to download PDF.', 'error');
      return;
    }

    const title = normalizeText(listing?.title, 'Listing Details');
    const description = normalizeText(listing?.description, 'No description available.');
    const reference = getListingValue('reference', getListingValue('reference_no', `#${listingId}`));
    const propertyType = getListingValue('type', getListingValue('property_type'));
    const purpose = getListingValue('listing_type', getListingValue('purpose'));
    const price = getListingValue('price');
    const beds = getListingValue('beds', getListingValue('bedrooms'));
    const baths = getListingValue('baths', getListingValue('bathrooms'));
    const size = `${getListingValue('sqft', getListingValue('size'))} sqft`;
    const status = getListingValue('status');
    const emirate = getListingValue('emirate', getListingValue('uae_emirate'));
    const city = getListingValue('city', getListingValue('pf_city'));
    const community = getListingValue('community', getListingValue('pf_community'));
    const subCommunity = getListingValue('subCommunity', getListingValue('pf_subcommunity'));
    const building = getListingValue('building_name', getListingValue('pf_building'));
    const permit = getListingValue('permit_number', getListingValue('permitNumber'));
    const qualityScore = getListingValue('score');
    const createdAt = getListingValue('created_at');
    const updatedAt = getListingValue('updated_at');
    const image = Array.isArray(listing?.images) && listing.images[0] ? listing.images[0] : null;

    const detailRows = [
      ['Reference', reference],
      ['Property Type', propertyType],
      ['Purpose', purpose],
      ['Price', price],
      ['Bedrooms', beds],
      ['Bathrooms', baths],
      ['Size', size],
      ['Status', status],
      ['Quality Score', qualityScore],
      ['Emirate', emirate],
      ['City', city],
      ['Community', community],
      ['Sub Community', subCommunity],
      ['Building', building],
      ['Permit Number', permit],
      ['Created At', createdAt],
      ['Updated At', updatedAt],
    ];

    const html = `
      <!doctype html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>Exclusive Dossier - ${escapeHtml(getListingValue('reference', listingId))}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;800&family=Montserrat:wght@300;400;600&display=swap');
          
          :root { 
            --gold: #d4af37;
            --gold-light: #f3e5ab;
            --ink: #0a0a0a;
            --paper: #111111;
            --text-main: #e0e0e0;
            --text-muted: #888888;
            --hairline: rgba(212, 175, 55, 0.2);
          }
          
          body { 
            font-family: 'Montserrat', sans-serif; 
            margin: 0; 
            color: var(--text-main); 
            background: var(--paper); 
            -webkit-font-smoothing: antialiased;
          }
          
          .page { 
            max-width: 900px; 
            margin: 0 auto; 
            padding: 0; 
            background: var(--ink); 
            min-height: 100vh; 
            position: relative;
            overflow: hidden;
            box-shadow: 0 0 50px rgba(0,0,0,0.8);
          }
          
          .watermark {
            position: absolute;
            top: 40%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-family: 'Cinzel', serif;
            font-size: 600px;
            color: rgba(255,255,255,0.015);
            z-index: 0;
            pointer-events: none;
            line-height: 1;
            user-select: none;
          }

          .content-wrapper {
            position: relative;
            z-index: 1;
            padding: 60px 80px;
          }
          
          .hero-container { 
            position: relative; 
            width: 100%; 
            height: 480px; 
            overflow: hidden;
          }
          .hero { 
            width: 100%; 
            height: 100%; 
            object-fit: cover; 
            filter: contrast(1.1) brightness(0.85);
          }
          .hero-overlay { 
            position: absolute; 
            inset: 0; 
            background: linear-gradient(to top, var(--ink) 0%, rgba(10,10,10,0) 40%); 
          }
          
          .header {
            text-align: center;
            margin-top: -120px;
            position: relative;
            z-index: 10;
            padding-bottom: 30px;
          }
          .pre-title { 
            font-size: 10px; 
            font-weight: 600; 
            letter-spacing: 0.6em; 
            color: var(--gold); 
            text-transform: uppercase; 
            margin-bottom: 20px; 
            text-shadow: 0 2px 10px rgba(0,0,0,0.5);
          }
          .title { 
            margin: 0; 
            font-size: 46px; 
            font-family: 'Cinzel', serif; 
            font-weight: 600; 
            color: #ffffff; 
            letter-spacing: 0.08em;
            line-height: 1.15;
            text-shadow: 0 4px 20px rgba(0,0,0,0.8);
          }
          .title-line {
            width: 80px;
            height: 1px;
            background: var(--gold);
            margin: 30px auto;
          }
          
          .meta-wrapper { 
            display: flex; 
            justify-content: center; 
            gap: 40px; 
          }
          .meta { 
            margin: 0; 
            color: var(--text-muted); 
            font-size: 10px; 
            font-weight: 400; 
            letter-spacing: 0.2em;
            text-transform: uppercase;
          }
          .meta strong { color: var(--gold-light); font-weight: 600; }
          
          .stats { 
            display: flex; 
            justify-content: space-between;
            margin: 50px 0; 
            border-top: 1px solid var(--hairline);
            border-bottom: 1px solid var(--hairline);
            padding: 40px 0;
          }
          .stat { 
            flex: 1;
            text-align: center;
            border-right: 1px solid var(--hairline);
          }
          .stat:last-child { border-right: none; }
          .k { 
            color: var(--text-muted); 
            font-size: 9px; 
            font-weight: 600; 
            text-transform: uppercase; 
            letter-spacing: 0.25em; 
            margin-bottom: 15px;
          }
          .v { 
            font-family: 'Cinzel', serif;
            font-weight: 600; 
            font-size: 24px; 
            color: var(--gold-light); 
          }
          
          .content-grid { 
            display: grid; 
            grid-template-columns: 1fr 1fr; 
            gap: 80px; 
            margin-bottom: 40px;
          }
          
          .section-head { 
            font-family: 'Cinzel', serif;
            font-size: 20px; 
            font-weight: 400; 
            color: #ffffff; 
            border-bottom: 1px solid var(--hairline); 
            padding-bottom: 15px; 
            margin-bottom: 30px; 
            text-transform: uppercase; 
            letter-spacing: 0.15em; 
          }
          
          .desc { 
            line-height: 2; 
            color: var(--text-main); 
            font-size: 11px; 
            font-weight: 300;
            white-space: pre-wrap; 
            text-align: justify;
            letter-spacing: 0.02em;
          }
          
          table { 
            border-collapse: collapse; 
            width: 100%; 
            font-size: 11px; 
          }
          th, td { 
            padding: 16px 0; 
            border-bottom: 1px solid rgba(255,255,255,0.05); 
            text-align: left; 
          }
          tr:last-child th, tr:last-child td { border-bottom: none; }
          th { 
            width: 45%; 
            color: var(--text-muted); 
            font-weight: 400; 
            text-transform: uppercase; 
            letter-spacing: 0.15em; 
            font-size: 9px;
          }
          td { 
            color: #ffffff; 
            font-weight: 400; 
            text-align: right;
            letter-spacing: 0.05em;
          }
          
          .footer { 
            margin-top: 80px; 
            padding-top: 40px; 
            border-top: 1px solid var(--hairline); 
            text-align: center;
          }
          .footer-logo {
            font-family: 'Cinzel', serif;
            font-size: 18px;
            color: var(--gold);
            letter-spacing: 0.4em;
            margin-bottom: 15px;
            text-transform: uppercase;
          }
          .footer-disclaimer { 
            font-size: 8px; 
            color: var(--text-muted); 
            letter-spacing: 0.1em; 
            line-height: 1.8;
            max-width: 60%;
            margin: 0 auto;
            text-transform: uppercase;
          }
          
          .footer-contact {
            margin: 20px 0 30px 0;
            color: var(--text-main);
          }
          .contact-name {
            font-family: 'Cinzel', serif;
            font-size: 14px;
            font-weight: 600;
            color: var(--gold);
            text-transform: uppercase;
            letter-spacing: 0.1em;
            margin-bottom: 5px;
          }
          .contact-info {
            font-size: 10px;
            color: var(--text-muted);
            letter-spacing: 0.1em;
            margin-bottom: 3px;
          }
          
          .toolbar { text-align: center; padding: 40px 0; background: var(--paper); }
          .btn { 
            border: 1px solid var(--gold); 
            background: transparent; 
            color: var(--gold); 
            font-family: 'Montserrat', sans-serif;
            font-weight: 600; 
            font-size: 10px; 
            padding: 16px 36px; 
            cursor: pointer; 
            text-transform: uppercase; 
            letter-spacing: 0.25em; 
            transition: all 0.4s ease; 
          }
          .btn:hover { 
            background: var(--gold); 
            color: var(--ink);
          }
          
          @media print {
            body { background: var(--paper) !important; color: var(--text-main) !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .page { background: var(--ink) !important; color: var(--text-main) !important; padding: 0 !important; box-shadow: none !important; border: none !important; min-height: auto !important; }
            .toolbar { display: none !important; }
            .watermark { display: block !important; }
            .hero-overlay { display: block !important; }
            
            /* Compress heights and spacing specifically for A4 Print */
            .hero-container { height: 300px !important; margin-bottom: 0 !important; }
            .header { margin-top: -80px !important; padding-bottom: 20px !important; }
            .content-wrapper { padding: 30px 40px !important; }
            .title { font-size: 36px !important; }
            .title-line { margin: 15px auto !important; }
            .stats { margin: 20px 0 !important; padding: 20px 0 !important; }
            .content-grid { gap: 30px !important; margin-bottom: 10px !important; display: flex !important; flex-wrap: wrap !important; }
            .main-col, .side-col { width: 100% !important; flex: none !important; }
            .section-head { margin-bottom: 15px !important; }
            table th, table td { padding: 8px 0 !important; }
            .footer { margin-top: 30px !important; padding-top: 20px !important; }
            
            /* Allow natural breaking to prevent massive gaps */
            .section { break-inside: auto !important; }
            table { break-inside: auto !important; }
            tr { break-inside: avoid !important; }
            
            @page { margin: 0; size: A4 portrait; }
          }
        </style>
      </head>
      <body>
        <div class="page">
          <div class="watermark">V</div>
          
          ${image ? `
          <div class="hero-container">
            <img class="hero" src="${escapeHtml(image)}" alt="Listing Image" />
            <div class="hero-overlay"></div>
          </div>
          ` : ''}
          
          <div class="content-wrapper">
            <div class="header">
              <div class="pre-title">Exclusive Investment Portfolio</div>
              <h1 class="title">${escapeHtml(title)}</h1>
              <div class="title-line"></div>
              <div class="meta-wrapper">
                <p class="meta">Ref: <strong>${escapeHtml(reference)}</strong></p>
                <p class="meta">Status: <strong>${escapeHtml(status)}</strong></p>
                <p class="meta">Prepared By: <strong>${escapeHtml(viewerName)}</strong></p>
              </div>
            </div>

            <div class="stats">
              <div class="stat"><div class="k">Valuation</div><div class="v">${escapeHtml(price)}</div></div>
              <div class="stat"><div class="k">Configuration</div><div class="v">${escapeHtml(beds)} / ${escapeHtml(baths)}</div></div>
              <div class="stat"><div class="k">Built-up Area</div><div class="v">${escapeHtml(size)}</div></div>
              <div class="stat"><div class="k">Designation</div><div class="v">${escapeHtml(purpose)}</div></div>
            </div>

            <div class="content-grid">
              <div class="main-col">
                <div class="section">
                  <div class="section-head">Executive Overview</div>
                  <div class="desc">${escapeHtml(description)}</div>
                </div>
              </div>
              
              <div class="side-col">
                <div class="section">
                  <div class="section-head">Technical Specs</div>
                  <table>
                    ${detailRows.map(([label, value]) => `<tr><th>${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`).join('')}
                  </table>
                </div>
              </div>
            </div>

            <div class="footer">
              <div class="footer-logo">VortexWeb</div>
              <div class="footer-contact">
                <div class="contact-name">${escapeHtml(viewerName)}</div>
                ${viewerEmail ? `<div class="contact-info">${escapeHtml(viewerEmail)}</div>` : ''}
                ${viewerPhone ? `<div class="contact-info">${escapeHtml(viewerPhone)}</div>` : ''}
              </div>
              <div class="footer-disclaimer">Confidential Intelligence Dossier. All metrics, valuations, and timelines are subject to market conditions and are not guaranteed.</div>
            </div>
          </div>
        </div>
        
        <div class="toolbar no-print">
          <button class="btn" onclick="window.print()">Print Dossier</button>
        </div>
      </body>
      </html>
    `;

    opened.document.open();
    opened.document.write(html);
    opened.document.close();
    addToast('PDF opened. Use Print -> Save as PDF.', 'success');
  };

  const updatePosition = useCallback(() => {
    if (!dropdownRef.current || !menuRef.current) return;

    const viewportPadding = 12;
    const menuGap = 8;
    const rect = dropdownRef.current.getBoundingClientRect();
    const menuRect = menuRef.current.getBoundingClientRect();
    const menuWidth = menuRect.width || 280;
    const menuHeight = menuRect.height || 320;

    const spaceBelow = window.innerHeight - rect.bottom - viewportPadding;
    const spaceAbove = rect.top;
    const shouldDropUp = spaceBelow < menuHeight && spaceAbove > spaceBelow;
    setIsDropUp(shouldDropUp);

    const top = shouldDropUp
      ? Math.max(viewportPadding, rect.top - menuHeight - menuGap)
      : Math.min(window.innerHeight - menuHeight - viewportPadding, rect.bottom + menuGap);

    let left;
    if (align === 'right') {
      left = rect.right - menuWidth;
    } else {
      left = rect.left;
    }

    left = Math.max(viewportPadding, Math.min(left, window.innerWidth - menuWidth - viewportPadding));
    setMenuPosition({ top, left });
  }, [align]);

  const handleAction = async (label) => {
    try {
      if (label === 'Publish to PF') {
        await publishPfOnly(listingId);
      } else if (label === 'Publish to all') {
        await publishAll(listingId);
      } else if (label === 'Unpublish from all') {
        await unpublishAll({ id: listingId, reason: 'temporary_hold' });
      } else if (label === 'Unpublish from PF') {
        await unpublishPfOnly(listingId);
      } else if (label === 'Publish to Bayut') {
        await publishBayut(listingId);
      } else if (label === 'Unpublish from Bayut') {
        await unpublishBayut(listingId);
      } else if (label === 'Publish to Dubizzle') {
        await publishDubizzle(listingId);
      } else if (label === 'Unpublish from Dubizzle') {
        await unpublishDubizzle(listingId);
      } else if (label === 'Publish to Website') {
        await publishWebsite(listingId);
      } else if (label === 'Unpublish from Website') {
        await unpublishWebsite(listingId);
      } else if (label === 'Delete') {
        if (window.confirm("Are you sure you want to delete this listing? This will also remove it from connected portals.")) {
          await deleteListing(listingId);
          addToast("Listing deleted successfully.", "success");
        }
      } else if (label === 'Archive') {
        if (window.confirm("Are you sure you want to archive this listing? This will archive it on Property Finder and update its status locally.")) {
          await archiveListing(listingId);
        }
      } else if (label === 'Edit') {
        navigate(`/listings/edit/${listingId}`);
      } else if (label === 'Generate Brochure') {
        setIsBrochureModalOpen(true);
      } else if (label === 'Duplicate Listing') {
        setIsDuplicateModalOpen(true);
      } else if (label === 'Refresh Listing') {
        setIsRefreshModalOpen(true);
      } else if (label === 'Export as Excel') {
        await downloadExcel();
      } else if (label === 'Download PDF as Logged-In Agent') {
        await downloadPdf('logged_in_agent');
      } else if (label === 'Download PDF as Listing Agent') {
        await downloadPdf('listing_agent');
      } else if (label === 'Download PDF as Listing Owner') {
        await downloadPdf('listing_owner');
      } else {
        console.log(`${label} for ${listingId}`);
      }
    } catch (error) {
       // Handled by query hooks
    }
  };

  useEffect(() => {
    if (isOpen) {
      const rafId = requestAnimationFrame(() => updatePosition());

      const handleGlobalClick = (e) => {
        // Close if click is outside both trigger and menu
        const isClickInTrigger = dropdownRef.current?.contains(e.target);
        const isClickInMenu = menuRef.current?.contains(e.target);
        if (!isClickInTrigger && !isClickInMenu) {
          setIsOpen(false);
        }
      };

      const handleGlobalScroll = (e) => {
        // If it's scrolling inside the menu itself, do nothing (let it scroll)
        if (menuRef.current?.contains(e.target)) return;

        // For any other scroll (window or table), keep it open but update its position
        // so it stays anchored to the button
        updatePosition();
      };

      const handleResize = () => {
        updatePosition();
      };

      document.addEventListener('mousedown', handleGlobalClick);
      // Use capture: true to catch scrolls in parent containers (like the table)
      window.addEventListener('scroll', handleGlobalScroll, { capture: true, passive: true });
      window.addEventListener('resize', handleResize);

      return () => {
        cancelAnimationFrame(rafId);
        document.removeEventListener('mousedown', handleGlobalClick);
        window.removeEventListener('scroll', handleGlobalScroll, { capture: true });
        window.removeEventListener('resize', handleResize);
      };
    }
  }, [isOpen, updatePosition]);

  useLayoutEffect(() => {
    if (isOpen) updatePosition();
  }, [isOpen, updatePosition]);

  const toggleDropdown = (e) => {
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  const pdfMenuItems = isAdminLike
    ? [
        { label: 'Download PDF as Logged-In Agent', icon: Printer },
        { label: 'Download PDF as Listing Agent', icon: Printer },
        { label: 'Download PDF as Listing Owner', icon: Printer },
      ]
    : isAgentLike
      ? [
          { label: 'Download PDF as Logged-In Agent', icon: Printer },
        ]
      : isOwnerLike
        ? [
            { label: 'Download PDF as Listing Owner', icon: Printer },
          ]
        : [{ label: 'Download PDF as Logged-In Agent', icon: Printer }];

  const actionGroup = [
    { label: 'Edit', icon: SquarePen },
    ...(isAdminLike ? [
      { label: 'Duplicate Listing', icon: Copy },
      { label: 'Refresh Listing', icon: RotateCw },
    ] : [])
  ];

  const publishGroup = isAdminLike ? [
    { label: 'Publish to all', icon: SendHorizontal },
    { label: 'Publish to PF', icon: Search },
    { label: 'Publish to Bayut', icon: Building2 },
    { label: 'Publish to Dubizzle', icon: Home },
    { label: 'Publish to Website', icon: Globe },
  ] : [];

  const unpublishGroup = isAdminLike ? [
    { label: 'Unpublish from all', icon: SendHorizontal, isUnpublish: true },
    { label: 'Unpublish from PF', icon: Search, isUnpublish: true },
    { label: 'Unpublish from Bayut', icon: Building2, isUnpublish: true },
    { label: 'Unpublish from Dubizzle', icon: Home, isUnpublish: true },
    { label: 'Unpublish from Website', icon: Globe, isUnpublish: true },
  ] : [];

  const menuGroups = [
    actionGroup,
    pdfMenuItems,
    [
      { label: 'Export as Excel', icon: LayoutGrid },
      { label: 'Generate Brochure', icon: Download },
    ],
    publishGroup,
    unpublishGroup,
    [
      { label: 'Archive', icon: Archive },
    ],
    [
      { label: 'Delete', icon: Trash2, isDelete: true },
    ]
  ].filter(group => group.length > 0);

  // Calculated styles based on measured menu size and viewport bounds
  const menuStyles = {
    position: 'fixed',
    width: 'min(280px, calc(100vw - 24px))',
    zIndex: 10000,
    top: `${menuPosition.top}px`,
    left: `${menuPosition.left}px`,
  };

  const menuPortal = (
    <div
      ref={menuRef}
      className={`bg-white dark:bg-[#12161F] border border-[#ece7d9] dark:border-[#1E2530] rounded-xl shadow-2xl overflow-hidden py-1 max-h-[450px] overflow-y-auto ring-1 ring-black/5 dark:ring-white/5 no-scrollbar
        ${isDropUp ? 'origin-bottom animate-slide-up' : 'origin-top animate-slide-down'}
        animate-pop-in
      `}
      style={menuStyles}
      onClick={(e) => e.stopPropagation()}
    >
      {menuGroups.map((group, groupIdx) => (
        <React.Fragment key={groupIdx}>
          {groupIdx > 0 && <div className="h-[1px] bg-[#f3efe6] dark:bg-[#1E2530] mx-4 my-1" />}
          <div className="py-1">
            {group.map((item, itemIdx) => (
              <button
                key={itemIdx}
                onClick={(e) => {
                  e.stopPropagation();
                  handleAction(item.label);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-left text-[13px] font-bold transition-colors
                  ${item.isDelete ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10' : 'text-gray-700 dark:text-gray-300 hover:bg-[#fdfaf1] dark:hover:bg-[#1A1F29]'}
                `}
              >
                <div className="w-6 flex justify-center shrink-0">
                  <item.icon size={16} className={`${item.isDelete ? 'text-red-500' : 'text-gray-400 dark:text-gray-500'}`} />
                </div>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </React.Fragment>
      ))}

      {/* Scroll indicator for longer menus */}
      <div className="sticky bottom-0 left-0 right-0 h-4 bg-gradient-to-t from-white dark:from-[#12161F] to-transparent pointer-events-none opacity-50" />
    </div>
  );

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      <button
        onClick={toggleDropdown}
        className="flex items-center gap-[3px] px-2.5 py-1.5 rounded-[7px] border border-black/10 bg-transparent cursor-pointer text-[#6b7280] text-[13px] font-semibold hover:bg-gray-50 transition-all font-['DM_Sans',_sans-serif]"
      >
        <MoreVertical size={14} className="flex-shrink-0" />
        <ChevronDown size={10} className="flex-shrink-0" />
      </button>

      {isOpen && ReactDOM.createPortal(menuPortal, document.body)}

      <GenerateBrochureModal
        isOpen={isBrochureModalOpen}
        onClose={() => setIsBrochureModalOpen(false)}
        data={listing || { id: listingId }}
      />

      <DuplicateListingModal
        isOpen={isDuplicateModalOpen}
        onClose={() => setIsDuplicateModalOpen(false)}
        listingId={listingId}
        listing={listing}
      />

      <RefreshListingModal
        isOpen={isRefreshModalOpen}
        onClose={() => setIsRefreshModalOpen(false)}
        listingId={listingId}
        currentReference={getListingValue('reference', getListingValue('reference_no'))}
      />
    </div>
  );
};

export default ActionDropdown;
