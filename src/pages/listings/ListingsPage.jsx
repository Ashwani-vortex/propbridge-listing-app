import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Filter, Plus, Building2, RotateCcw, ChevronDown } from 'lucide-react';
import { usePFListings } from '../../features/property-finder/api';
import ListingsTable from '../../components/features/listings/table/ListingsTable';
import { useAgentsQuery } from '../../hooks/queries/useAgentQueries';
import { useUsersDropdownQuery } from '../../hooks/queries/useUserQueries';
import { useListingFiltersQuery } from '../../hooks/queries/useFilterQueries';
import CustomSelect from '../../components/ui/CustomSelect';
import CustomMultiSelect from '../../components/ui/CustomMultiSelect';


// ─── Helpers ─────────────────────────────────────────────────────────────────
const toDisplayText = (value, fallback = '') => {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object') {
    if (typeof value.en === 'string' && value.en.trim()) return value.en;
    if (typeof value.ar === 'string' && value.ar.trim()) return value.ar;
  }
  return fallback;
};

const toNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const readPriceValue = (price) => {
  if (typeof price === 'number') return price;
  if (price && typeof price === 'object') {
    if (typeof price.value === 'number') return price.value;
    if (price.amounts && typeof price.amounts === 'object') {
      const first = Object.values(price.amounts).find((v) => typeof v === 'number');
      if (typeof first === 'number') return first;
    }
  }
  return 0;
};

const normalizeToken = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

// ─── Default filter state ─────────────────────────────────────────────────────
const defaultFilters = {
  search: '',
  title: '',
  reference: '',
  permitNumber: '',
  unitNumber: '',
  developer: '',
  city: '',
  community: '',
  subcommunity: '',
  building: '',
  listingType: '',
  status: '',
  propertyType: '',
  emirate: '',
  bedrooms: '',
  bathrooms: '',
  minPrice: '',
  maxPrice: '',
  minSize: '',
  maxSize: '',
  agentId: '',
  ownerId: '',
  compliance: '',
  portals: [],
  furnished: [],
  projectStatus: [],
  sortBy: 'updated_at',
  order: 'desc',
};

// ─── Component ────────────────────────────────────────────────────────────────
const ListingsPage = () => {
  const navigate = useNavigate();
  const [page, setPage] = React.useState(1);
  const [filters, setFilters] = React.useState(defaultFilters);
  const [showFilters, setShowFilters] = React.useState(false);
  const { data: agentsQueryData = [] } = useAgentsQuery();
  const { data: usersDropdown = [] } = useUsersDropdownQuery();

  // Fetch dynamic listings filter options from the backend
  const { data: filterOptions, isLoading: filtersLoading } = useListingFiltersQuery();
  const {
    emirates = [],
    property_types = [],
    statuses = [],
    agents: filterAgents = [],
  } = filterOptions || {};

  // Normalize agents to ensure support for both { value, label } and { id, name } shapes
  const agents = React.useMemo(() => {
    const rawAgents = filterAgents.length > 0 ? filterAgents : agentsQueryData;
    return rawAgents.map((a) => {
      if (a && typeof a === 'object') {
        return {
          id: String(a.publicProfile_id ?? a.value ?? a.id ?? ''),
          name: String(a.label ?? a.name ?? ''),
          email: String(a.email ?? ''),
        };
      }
      return { id: String(a), name: String(a), email: '' };
    });
  }, [filterAgents, agentsQueryData]);

  // Build server-side query params — all filters go to the API
  const queryParams = React.useMemo(() => {
    const params = {
      page,
      per_page: filters.perPage,
      sort:     filters.sortBy,
      sort_by:  filters.sortBy,
      order:    filters.order,
      order_by: filters.order,
    };

    // Listing type / purpose
    if (filters.listingType) {
      params.listing_type = filters.listingType;
      params.purpose      = filters.listingType;
    }

    // Publication / status
    if (filters.status) {
      // Send both keys so whichever the backend uses is covered
      params.publication_status = filters.status;
      params.status             = filters.status;
    }

    if (filters.propertyType) params.property_type = filters.propertyType;
    if (filters.emirate)      params.emirate        = filters.emirate;

    // Bedrooms: 'studio' = 0, otherwise numeric exact
    if (filters.bedrooms !== '') {
      const bedsNum = toNumber(filters.bedrooms, 0);
      params.bedrooms = bedsNum === 0 ? 'studio' : bedsNum;
    }

    // Bathrooms: exact value
    if (filters.bathrooms !== '') {
      params.bathrooms = toNumber(filters.bathrooms, 1);
    }

    if (filters.minPrice) params.min_price = filters.minPrice;
    if (filters.maxPrice) params.max_price = filters.maxPrice;
    if (filters.minSize)  params.min_size  = filters.minSize;
    if (filters.maxSize)  params.max_size  = filters.maxSize;

    if (filters.agentId) {
      params.agent_id = filters.agentId;
      const selectedAgent = agents.find(a => String(a.id) === String(filters.agentId));
      if (selectedAgent && selectedAgent.email) {
        params.agent_email = selectedAgent.email;
      }
    }
    
    if (filters.ownerId) {
      params.owner_id = filters.ownerId;
      const selectedOwner = usersDropdown.find(u => String(u.id) === String(filters.ownerId));
      if (selectedOwner && selectedOwner.email) {
        params.owner_email = selectedOwner.email;
      }
    }
    if (filters.compliance !== '') {
      params.is_compliant = filters.compliance; // 'true' | 'false'
    }

    // Search — try every key the backend might recognise
    if (filters.search) {
      params.search = filters.search;
      params.query  = filters.search;
      params.q      = filters.search;
    }

    // Title
    if (filters.title) {
      params.title = filters.title;
    }

    // Reference
    if (filters.reference) {
      params.reference = filters.reference;
    }

    // Permit / DMTC No.
    if (filters.permitNumber) {
      params.permit_number = filters.permitNumber;
    }

    // Unit Number
    if (filters.unitNumber) {
      params.unit_number = filters.unitNumber;
    }

    // Developer
    if (filters.developer) {
      params.developer = filters.developer;
    }

    // City
    if (filters.city) {
      params.city = filters.city;
    }

    // Community
    if (filters.community) {
      params.community = filters.community;
    }

    // Sub-Community
    if (filters.subcommunity) {
      params.subcommunity = filters.subcommunity;
    }

    // Building
    if (filters.building) {
      params.building = filters.building;
    }

    // Furnished
    if (filters.furnished && filters.furnished.length > 0) {
      params.furnished = filters.furnished;
    }

    // Portals
    if (filters.portals && filters.portals.length > 0) {
      params.portals = filters.portals;
    }

    // Project Status
    if (filters.projectStatus && filters.projectStatus.length > 0) {
      params.project_status = filters.projectStatus;
    }

    return params;
  }, [page, filters, agents, usersDropdown]);

  const { data: pfData, isLoading } = usePFListings(queryParams);

  const paginationMeta = pfData?.meta || {
    current_page: 1,
    last_page: 1,
    total: 0,
    per_page: filters.perPage,
  };

  const handleRowClick = (e, id) => {
    if (e.target.closest('input[type="checkbox"]') || e.target.closest('button')) return;
    navigate(`/listings/${id}`);
  };

  // ── Map raw API data to the shape ListingsTable expects ──────────────────────
  const mappedListings = React.useMemo(
    () =>
      (pfData?.data || []).map((pf) => {
        const priceValue      = readPriceValue(pf.price);
        const bedsRaw         = pf.specifications?.bedrooms ?? pf.bedrooms ?? 0;
        const bathsRaw        = pf.specifications?.bathrooms ?? pf.bathrooms ?? 0;
        const sizeValue       = toNumber(pf.specifications?.size_sqft ?? pf.size ?? 0, 0);
        const listingType     = normalizeToken(pf.listing_type || pf.purpose || '');
        const publicationSt   = normalizeToken(pf.publication_status || '');
        const rawStatusNorm   = normalizeToken(pf.status || '');
        const isLive          = Boolean(pf.published_at) || publicationSt === 'published' || rawStatusNorm === 'active';
        const isUnderApproval = rawStatusNorm === 'compliance failed' || rawStatusNorm === 'under approval';

        // Convert bedrooms to a usable number (studio → 0)
        const bedroomsValue =
          normalizeToken(bedsRaw) === 'studio' ? 0 : toNumber(bedsRaw, 0);
        const bathroomsValue =
          normalizeToken(bathsRaw) === 'none' ? 0 : toNumber(bathsRaw, 0);

        return {
          ...pf,
          furnished: pf.specifications?.furnished || pf.furnished || '',
          reference: pf?.reference || pf?.reference_no || (pf?.id ? `PF-${String(pf.id).slice(0, 8).toUpperCase()}` : ''),
          images: pf.images || [],
          title: toDisplayText(pf.title, 'Untitled Listing'),
          description: toDisplayText(pf.description, ''),
          type: String(pf.property_type || pf.type || 'Property').replaceAll('_', ' '),
          property_type: normalizeToken(pf.property_type || pf.type || ''),
          listing_type: listingType,
          beds: bedsRaw,
          baths: bathsRaw,
          bedroomsValue,
          bathroomsValue,
          sqft: sizeValue ? `${sizeValue}` : '0',
          sizeValue,
          priceValue,
          price:    pf.price?.formatted || (priceValue ? `AED ${priceValue.toLocaleString()}` : 'Price on Request'),
          subPrice: listingType === 'rent' ? 'Rent · Yearly' : 'Sale',
          status:   pf.status || 'Draft',
          rawStatus: rawStatusNorm,
          publication_status: publicationSt,
          emirateValue: normalizeToken(pf.emirate || pf.uae_emirate || ''),
          community:    pf.emirate ? `${String(pf.emirate).charAt(0).toUpperCase()}${String(pf.emirate).slice(1)}` : 'Dubai',
          subCommunity: pf.building_name || pf.pf_community || 'Residential',
          score: pf.is_compliant ? 100 : (pf.validation_diffs?.length > 0 ? 45 : 0),
          agentIdValue: String(pf.agent?.pf_agent_id || pf.agent?.pf_user_id || pf.agent_id || pf.agent?.id || ''),
          isCompliantValue: Boolean(pf.is_compliant),
        };
      }),
    [pfData]
  );

  // ── Client-side filtering (fallback layer for what API may ignore) ────────────
  // Applies only to the current page's data to keep counts consistent.
  const filteredListings = React.useMemo(() => {
    const result = mappedListings.filter((listing) => {
      // Search
      if (filters.search) {
        const needle = normalizeToken(filters.search);
        const haystack = normalizeToken(
          [
            listing.title,
            listing.reference,
            listing.description,
            listing.community,
            listing.subCommunity,
            listing.agent?.name,
            listing.property_type,
            listing.listing_type,
            listing.permit_number,
            listing.developer_name,
            listing.unit_number,
            listing.agent_name,
            listing.owner_name,
            listing.project_name,
            listing.building_name,
            listing.pf_id
          ].join(' ')
        );
        if (!haystack.includes(needle)) return false;
      }

      // Title
      if (filters.title) {
        const needle = normalizeToken(filters.title);
        const haystack = normalizeToken(listing.title || '');
        if (!haystack.includes(needle)) return false;
      }

      // Reference
      if (filters.reference) {
        const needle = normalizeToken(filters.reference);
        const haystack = normalizeToken(listing.reference || '');
        if (!haystack.includes(needle)) return false;
      }

      // Permit Number
      if (filters.permitNumber) {
        const needle = normalizeToken(filters.permitNumber);
        const haystack = normalizeToken(listing.permit_number || '');
        if (!haystack.includes(needle)) return false;
      }

      // Unit Number
      if (filters.unitNumber) {
        const needle = normalizeToken(filters.unitNumber);
        const haystack = normalizeToken(listing.unit_number || '');
        if (!haystack.includes(needle)) return false;
      }

      // Developer
      if (filters.developer) {
        const needle = normalizeToken(filters.developer);
        const haystack = normalizeToken(listing.developer_name || '');
        if (!haystack.includes(needle)) return false;
      }

      // City
      if (filters.city) {
        const needle = normalizeToken(filters.city);
        const haystack = normalizeToken(listing.pf_city || listing.city || '');
        if (!haystack.includes(needle)) return false;
      }

      // Community
      if (filters.community) {
        const needle = normalizeToken(filters.community);
        const haystack = normalizeToken(listing.pf_community || listing.community || '');
        if (!haystack.includes(needle)) return false;
      }

      // Sub-Community
      if (filters.subcommunity) {
        const needle = normalizeToken(filters.subcommunity);
        const haystack = normalizeToken(listing.pf_subcommunity || listing.subCommunity || '');
        if (!haystack.includes(needle)) return false;
      }

      // Building
      if (filters.building) {
        const needle = normalizeToken(filters.building);
        const haystack = normalizeToken(listing.pf_building || listing.building_name || '');
        if (!haystack.includes(needle)) return false;
      }

      // Listing type
      if (filters.listingType) {
        const ft = normalizeToken(filters.listingType);
        if (listing.listing_type && !listing.listing_type.includes(ft)) return false;
      }

      // Property type
      if (filters.propertyType) {
        const targetType = normalizeToken(filters.propertyType);
        const listingTypeNorm = normalizeToken(listing.property_type);
        const rawTarget = String(filters.propertyType).toLowerCase().trim();
        const rawListing = String(listing.property_type || listing.type || '').toLowerCase().trim();
        if (targetType !== listingTypeNorm && rawTarget !== rawListing) return false;
      }

      // Emirate
      if (filters.emirate) {
        const filterVal = normalizeToken(filters.emirate);
        const matchId = String(listing.emirate_id || '') === filterVal;
        const matchName = listing.emirateValue.includes(filterVal);
        const matchUae = normalizeToken(listing.uae_emirate || '').includes(filterVal);
        if (!matchId && !matchName && !matchUae) return false;
      }

      // Status — match against display status, raw status, or publication status
      if (filters.status) {
        const sf = normalizeToken(filters.status);
        const matchDisplay = normalizeToken(listing.status).includes(sf);
        const matchRaw     = listing.rawStatus.includes(sf);
        const matchPub     = listing.publication_status.includes(sf);
        
        // Status matching
        const isFilterLive = sf === 'published' || sf === 'publish';
        const isListingLive = listing.status === 'Publish' || listing.rawStatus === 'Publish';
        
        const isFilterDraft = sf === 'draft' || sf === 'save as draft';
        const isListingDraft = listing.status === 'Draft' || listing.rawStatus === 'Draft';

        const isFilterUnpublished = sf === 'unpublished' || sf === 'unpublish';
        const isListingUnpublished = listing.status === 'Unpublished' || listing.rawStatus === 'Unpublished';

        const matchCustom = (isFilterLive && isListingLive) || 
                            (isFilterDraft && isListingDraft) || 
                            (isFilterUnpublished && isListingUnpublished);

        if (!matchDisplay && !matchRaw && !matchPub && !matchCustom) return false;
      }

      // Bedrooms: exact match
      if (filters.bedrooms !== '') {
        const target = toNumber(filters.bedrooms, 0);
        if (listing.bedroomsValue !== target) return false;
      }

      // Bathrooms: exact match
      if (filters.bathrooms !== '') {
        if (listing.bathroomsValue !== toNumber(filters.bathrooms, 0)) return false;
      }

      // Price range
      if (filters.minPrice !== '' && listing.priceValue < toNumber(filters.minPrice, 0)) return false;
      if (filters.maxPrice !== '' && listing.priceValue > toNumber(filters.maxPrice, Number.MAX_SAFE_INTEGER)) return false;

      // Size range
      if (filters.minSize !== '' && listing.sizeValue < toNumber(filters.minSize, 0)) return false;
      if (filters.maxSize !== '' && listing.sizeValue > toNumber(filters.maxSize, Number.MAX_SAFE_INTEGER)) return false;

      // Agent
      if (filters.agentId) {
        const targetAgent = String(filters.agentId);
        
        // Find the selected agent's email
        const selectedAgent = agents.find(a => String(a.id) === targetAgent);
        const targetEmail = selectedAgent?.email ? String(selectedAgent.email).trim().toLowerCase() : undefined;

        const matchId = String(listing.agentIdValue) === targetAgent;
        const matchDbId = String(listing.agent?.id || '') === targetAgent;
        const matchUser = String(listing.agent?.pf_user_id || '') === targetAgent;
        const matchAgent = String(listing.agent?.pf_agent_id || '') === targetAgent;
        const matchRaw = String(listing.agent_id || '') === targetAgent;
        const listingAgentEmail = String(listing.agent_email || listing.agent?.email || '').trim().toLowerCase();
        const matchEmail = targetEmail && listingAgentEmail === targetEmail;

        if (!matchId && !matchDbId && !matchUser && !matchAgent && !matchRaw && !matchEmail) return false;
      }

      // Owner
      if (filters.ownerId) {
        const targetOwner = String(filters.ownerId);

        const selectedOwner = usersDropdown.find(u => String(u.id) === targetOwner);
        const targetEmail = selectedOwner?.email ? String(selectedOwner.email).trim().toLowerCase() : undefined;

        const matchRaw = String(listing.owner_id || '') === targetOwner;
        const matchDbId = String(listing.owner?.id || '') === targetOwner;
        const listingOwnerEmail = String(listing.owner_email || listing.owner?.email || '').trim().toLowerCase();
        const matchEmail = targetEmail && listingOwnerEmail === targetEmail;

        if (!matchRaw && !matchDbId && !matchEmail) return false;
      }

      // Compliance
      if (filters.compliance !== '') {
        const filterCompliant = filters.compliance === 'true';
        if (Boolean(listing.isCompliantValue) !== filterCompliant) return false;
      }

      // Furnished
      if (filters.furnished && filters.furnished.length > 0) {
        const rawFurnished = normalizeToken(listing.furnished || '');
        if (!filters.furnished.includes(rawFurnished)) return false;
      }

      // Project Status
      if (filters.projectStatus && filters.projectStatus.length > 0) {
        const rawProjectStatus = String(listing.project_status || '').toLowerCase().trim();
        if (!filters.projectStatus.includes(rawProjectStatus)) return false;
      }

      // Portals
      if (filters.portals && filters.portals.length > 0) {
        const portalMatch = filters.portals.some(portal => {
          if (portal === 'property_finder') return listing.portals?.pf;
          if (portal === 'bayut') return listing.portals?.bayut;
          if (portal === 'dubizzle') return listing.portals?.dubizzle;
          if (portal === 'website') return listing.portals?.website;
          return false;
        });
        if (!portalMatch) return false;
      }

      return true;
    });

    // Client-side sorting fallback (ensures list is always ordered)
    const { sortBy, order } = filters;
    const direction = order === 'asc' ? 1 : -1;

    return result.sort((a, b) => {
      let valA, valB;

      if (sortBy === 'price') {
        valA = a.priceValue ?? 0;
        valB = b.priceValue ?? 0;
      } else if (sortBy === 'size_sqft') {
        valA = a.sizeValue ?? 0;
        valB = b.sizeValue ?? 0;
      } else if (sortBy === 'bedrooms') {
        valA = a.bedroomsValue ?? 0;
        valB = b.bedroomsValue ?? 0;
      } else if (sortBy === 'created_at') {
        valA = a.created_at ? new Date(a.created_at).getTime() : 0;
        valB = b.created_at ? new Date(b.created_at).getTime() : 0;
      } else {
        // default to updated_at
        valA = a.updated_at ? new Date(a.updated_at).getTime() : 0;
        valB = b.updated_at ? new Date(b.updated_at).getTime() : 0;
      }

      if (valA < valB) return -1 * direction;
      if (valA > valB) return 1 * direction;
      return 0;
    });
  }, [mappedListings, filters]);

  const updateFilter = (key, value) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setPage(1);
    setFilters(defaultFilters);
  };

  const hasActiveFilters = React.useMemo(
    () =>
      Object.entries(filters).some(([key, value]) => {
        if (key === 'sortBy') return value !== defaultFilters.sortBy;
        if (key === 'order') return value !== defaultFilters.order;
        if (key === 'perPage') return value !== defaultFilters.perPage;
        if (key === 'portals') return value.length > 0;
        if (key === 'furnished') return value.length > 0;
        if (key === 'projectStatus') return value.length > 0;
        return String(value) !== '';
      }),
    [filters]
  );

  // ── Shared select class ───────────────────────────────────────────────────────
  const selectCls =
    'rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0a0d18] px-3 py-2 text-[13px] font-semibold text-slate-700 dark:text-slate-200 outline-none focus:ring-2 focus:ring-[#c9a84c]/30 w-full';
  const inputCls =
    'rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0a0d18] px-3 py-2 text-[13px] font-semibold text-slate-700 dark:text-slate-200 outline-none focus:ring-2 focus:ring-[#c9a84c]/30 w-full';

  // Count active (non-default) filters for badge
  const activeFilterCount = Object.entries(filters).filter(([key, value]) => {
    if (['sortBy', 'order', 'perPage', 'search'].includes(key)) return false;
    if (key === 'portals') return value.length > 0;
    if (key === 'furnished') return value.length > 0;
    if (key === 'projectStatus') return value.length > 0;
    return String(value) !== '';
  }).length;

  return (
    <div className="min-h-screen bg-[#f5f2eb] dark:bg-[#0a0d18] transition-colors duration-300">
      <div className="max-w-[1550px] mx-auto p-1 md:p-2 lg:p-4">

        {/* ── Top bar ── */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-0 sm:items-center justify-between mb-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-full sm:w-64 md:w-80">
              <input
                type="text"
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
                placeholder="Search Listings..."
                className={inputCls}
              />
            </div>
            
            <button
              type="button"
              onClick={() => setShowFilters((prev) => !prev)}
              className="relative bg-[#c9a84c] text-[#0a0e1a] px-4 py-2 rounded-lg flex items-center gap-1.5 text-[14px] font-bold border-none hover:bg-[#a88a3e] transition-all whitespace-nowrap"
            >
              <Filter size={14} className="stroke-[#0a0e1a]" />
              {showFilters ? 'Hide Filters' : 'Filters'}
              {activeFilterCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 flex items-center justify-center rounded-full bg-[#0a0e1a] text-[9px] font-black text-[#c9a84c]">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <div className="flex items-center gap-2.5">
              <span className="text-[#1a1a2e] dark:text-slate-100 font-semibold text-[14px]">Listings:</span>
              <span className="bg-[#c9a84c] text-[#0a0e1a] px-3 py-0.5 rounded-full text-[13px] font-extrabold">
                {isLoading ? '...' : (paginationMeta.total ?? filteredListings.length)}
              </span>
            </div>
          </div>

          <Link
            to="/listings/create"
            className="inline-flex items-center gap-1.5 px-[22px] py-[11px] bg-gradient-to-br from-[#c9a84c] to-[#a88a3e] text-[#0a0e1a] rounded-[10px] text-[14px] font-bold transition-all hover:opacity-90 active:scale-95 shadow-none tracking-tight"
          >
            <Plus size={14} strokeWidth={2.5} />
            Create Listing
          </Link>
        </div>

        {/* ── Filter Panel ── */}
        {showFilters && (
          <div className="mb-3 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#101624] p-4">

            {/* ── All Filters Grid ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 mb-2.5">
                            {/* Listing Title */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Listing Title</label>
                <input
                  type="text"
                  value={filters.title}
                  onChange={(e) => updateFilter('title', e.target.value)}
                  placeholder="e.g. Luxury Villa"
                  className={inputCls}
                />
              </div>

              {/* Reference No. */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Reference No.</label>
                <input
                  type="text"
                  value={filters.reference}
                  onChange={(e) => updateFilter('reference', e.target.value)}
                  placeholder="e.g. REF-123456"
                  className={inputCls}
                />
              </div>

              {/* Permit / DMTC No. */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Permit / DMTC No.</label>
                <input
                  type="text"
                  value={filters.permitNumber}
                  onChange={(e) => updateFilter('permitNumber', e.target.value)}
                  placeholder="e.g. DMTC-2201"
                  className={inputCls}
                />
              </div>

              {/* Unit Number */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Unit Number</label>
                <input
                  type="text"
                  value={filters.unitNumber}
                  onChange={(e) => updateFilter('unitNumber', e.target.value)}
                  placeholder="e.g. 101, A-203"
                  className={inputCls}
                />
              </div>

              {/* Developer */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Developer</label>
                <input
                  type="text"
                  value={filters.developer}
                  onChange={(e) => updateFilter('developer', e.target.value)}
                  placeholder="e.g. Emaar"
                  className={inputCls}
                />
              </div>

              {/* City */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">City</label>
                <input
                  type="text"
                  value={filters.city}
                  onChange={(e) => updateFilter('city', e.target.value)}
                  placeholder="e.g. Dubai"
                  className={inputCls}
                />
              </div>

              {/* Community */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Community</label>
                <input
                  type="text"
                  value={filters.community}
                  onChange={(e) => updateFilter('community', e.target.value)}
                  placeholder="e.g. Dubai Marina"
                  className={inputCls}
                />
              </div>

              {/* Sub-Community */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Sub-Community</label>
                <input
                  type="text"
                  value={filters.subcommunity}
                  onChange={(e) => updateFilter('subcommunity', e.target.value)}
                  placeholder="e.g. Marina Gate"
                  className={inputCls}
                />
              </div>

              {/* Building */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Building</label>
                <input
                  type="text"
                  value={filters.building}
                  onChange={(e) => updateFilter('building', e.target.value)}
                  placeholder="e.g. Burj Khalifa"
                  className={inputCls}
                />
              </div>

              {/* Purpose / Listing type */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Property Purpose</label>
                <CustomSelect 
                  value={filters.listingType} 
                  onChange={(val) => updateFilter('listingType', val)} 
                  options={[
                    { value: 'sale', label: 'Sale' },
                    { value: 'rent', label: 'Rent' }
                  ]}
                  placeholder="All Property Purposes"
                />
              </div>

              {/* Status */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Status</label>
                <CustomSelect 
                  disabled={filtersLoading}
                  value={filters.status} 
                  onChange={(val) => updateFilter('status', val)} 
                  options={statuses}
                  placeholder="All Statuses"
                />
              </div>

              {/* Property Type */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Property Type</label>
                <CustomSelect 
                  disabled={filtersLoading}
                  value={filters.propertyType} 
                  onChange={(val) => updateFilter('propertyType', val)} 
                  options={property_types}
                  placeholder="All Types"
                />
              </div>

              {/* Emirate */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Emirate</label>
                <CustomSelect 
                  disabled={filtersLoading}
                  value={filters.emirate} 
                  onChange={(val) => updateFilter('emirate', val)} 
                  options={emirates}
                  placeholder="All Emirates"
                />
              </div>

              {/* Bedrooms */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Bedrooms</label>
                <CustomSelect 
                  value={filters.bedrooms} 
                  onChange={(val) => updateFilter('bedrooms', val)} 
                  options={[
                    { value: '0', label: 'Studio' },
                    ...[1, 2, 3, 4, 5, 6, 7].map(n => ({ value: String(n), label: `${n} Bed${n > 1 ? 's' : ''}` }))
                  ]}
                  placeholder="Any"
                />
              </div>

              {/* Bathrooms */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Bathrooms</label>
                <CustomSelect 
                  value={filters.bathrooms} 
                  onChange={(val) => updateFilter('bathrooms', val)} 
                  options={[1, 2, 3, 4, 5, 6].map(n => ({ value: String(n), label: `${n} Bath${n > 1 ? 's' : ''}` }))}
                  placeholder="Any"
                />
              </div>

              {/* Min Price */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Min Price (AED)</label>
                <input
                  type="number"
                  min="0"
                  value={filters.minPrice}
                  onChange={(e) => updateFilter('minPrice', e.target.value)}
                  placeholder="e.g. 500000"
                  className={inputCls}
                />
              </div>

              {/* Max Price */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Max Price (AED)</label>
                <input
                  type="number"
                  min="0"
                  value={filters.maxPrice}
                  onChange={(e) => updateFilter('maxPrice', e.target.value)}
                  placeholder="e.g. 5000000"
                  className={inputCls}
                />
              </div>

              {/* Min Size */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Min Size (sqft)</label>
                <input
                  type="number"
                  min="0"
                  value={filters.minSize}
                  onChange={(e) => updateFilter('minSize', e.target.value)}
                  placeholder="e.g. 500"
                  className={inputCls}
                />
              </div>

              {/* Max Size */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Max Size (sqft)</label>
                <input
                  type="number"
                  min="0"
                  value={filters.maxSize}
                  onChange={(e) => updateFilter('maxSize', e.target.value)}
                  placeholder="e.g. 5000"
                  className={inputCls}
                />
              </div>

              {/* Agent */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Listing Agent</label>
                <CustomSelect 
                  value={filters.agentId} 
                  onChange={(val) => updateFilter('agentId', val)} 
                  options={agents.map(a => ({ value: a.id, label: a.name }))}
                  placeholder="All Agents"
                />
              </div>

              {/* Owner */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Listing Owner</label>
                <CustomSelect 
                  value={filters.ownerId} 
                  onChange={(val) => updateFilter('ownerId', val)} 
                  options={usersDropdown.map(u => ({ value: u.id, label: u.name }))}
                  placeholder="All Owners"
                />
              </div>

              {/* Compliance */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Compliance</label>
                <CustomSelect 
                  value={filters.compliance} 
                  onChange={(val) => updateFilter('compliance', val)} 
                  options={[
                    { value: 'true', label: 'Compliant ✓' },
                    { value: 'false', label: 'Non-Compliant ✗' }
                  ]}
                  placeholder="Any"
                />
              </div>

              {/* Listing Portal */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Listing Portal</label>
                <CustomMultiSelect 
                  value={filters.portals} 
                  onChange={(val) => updateFilter('portals', val)} 
                  options={[
                    { value: 'property_finder', label: 'Property Finder' },
                    { value: 'bayut', label: 'Bayut' },
                    { value: 'dubizzle', label: 'Dubizzle' },
                    { value: 'website', label: 'Website' }
                  ]}
                  placeholder="All Portals"
                />
              </div>

              {/* Furnished Status */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Furnished Status</label>
                <CustomMultiSelect 
                  value={filters.furnished} 
                  onChange={(val) => updateFilter('furnished', val)} 
                  options={[
                    { value: 'furnished', label: 'Furnished' },
                    { value: 'unfurnished', label: 'Unfurnished' },
                    { value: 'semi-furnished', label: 'Semi-furnished' }
                  ]}
                  placeholder="All Statuses"
                />
              </div>

              {/* Project Status */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Project Status</label>
                <CustomMultiSelect 
                  value={filters.projectStatus} 
                  onChange={(val) => updateFilter('projectStatus', val)} 
                  options={[
                    { value: 'completed', label: 'Completed' },
                    { value: 'off_plan', label: 'Off-Plan' },
                    { value: 'completed_primary', label: 'Completed (Primary)' },
                    { value: 'off_plan_primary', label: 'Off-Plan (Primary)' }
                  ]}
                  placeholder="All Statuses"
                />
              </div>

              {/* Sort */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Sort</label>
                <CustomSelect 
                  value={`${filters.sortBy}-${filters.order}`} 
                  onChange={(val) => {
                    const [sortBy, order] = val.split('-');
                    setPage(1);
                    setFilters((prev) => ({ ...prev, sortBy, order }));
                  }} 
                  options={[
                    { value: 'updated_at-desc', label: 'Last Updated (Newest)' },
                    { value: 'updated_at-asc', label: 'Last Updated (Oldest)' },
                    { value: 'created_at-desc', label: 'Date Created (Newest)' },
                    { value: 'created_at-asc', label: 'Date Created (Oldest)' },
                    { value: 'price-desc', label: 'Price (High to Low)' },
                    { value: 'price-asc', label: 'Price (Low to High)' },
                    { value: 'size_sqft-desc', label: 'Size (Largest)' },
                    { value: 'size_sqft-asc', label: 'Size (Smallest)' },
                    { value: 'bedrooms-desc', label: 'Bedrooms (Most)' },
                    { value: 'bedrooms-asc', label: 'Bedrooms (Least)' }
                  ]}
                  placeholder="Sort"
                />
              </div>

            </div>

            {/* Footer: reset + count */}
            <div className="mt-3 flex items-center gap-3 border-t border-slate-100 dark:border-white/5 pt-3">
              <button
                type="button"
                onClick={resetFilters}
                disabled={!hasActiveFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[12px] font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <RotateCcw size={12} />
                Reset All Filters
              </button>
              <span className="text-[12px] font-semibold text-slate-400 dark:text-slate-500">
                {isLoading
                  ? 'Loading…'
                  : `Showing ${filteredListings.length} of ${paginationMeta.total ?? 0} total listings`}
              </span>
            </div>
          </div>
        )}

        {/* ── Table / Loader ── */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-6">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-[#ccab59]/20 border-t-[#ccab59] rounded-full animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Building2 size={24} className="text-[#ccab59] animate-pulse" />
              </div>
            </div>
            <div className="text-center">
              <p className="text-slate-900 dark:text-white font-black text-lg mb-1">Syncing with Portals</p>
              <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">
                Please wait while we fetch your inventory
              </p>
            </div>
          </div>
        ) : (
          <ListingsTable
            listings={filteredListings}
            onRowClick={handleRowClick}
            pagination={paginationMeta}
            onPageChange={setPage}
            sortBy={filters.sortBy}
            sortOrder={filters.order}
            onSortChange={(key) => {
              if (filters.sortBy === key) {
                updateFilter('order', filters.order === 'asc' ? 'desc' : 'asc');
              } else {
                setFilters(prev => ({ ...prev, sortBy: key, order: 'desc' }));
                setPage(1);
              }
            }}
          />
        )}

      </div>
    </div>
  );
};

export default ListingsPage;
