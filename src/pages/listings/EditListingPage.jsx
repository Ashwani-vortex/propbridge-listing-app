import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ChevronLeft,
  Check,
  Loader2,
  ShieldCheck,
  Globe
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { useUsersDropdownQuery } from '../../hooks/queries/useUserQueries';
import { usePFListing } from '../../features/property-finder/api';
import { useListingSync } from '../../features/property-finder/hooks/useListingSync';
import { CATEGORIES, PROJECT_STATUS_OPTIONS } from '../../features/property-finder/constants';
import { emirateSlugToId } from '../../components/features/listings/form/EmirateSelect';

// UI Components
import FormSection from '../../components/features/listings/form/FormSection';
import { FormInput, FormSelect, FormTextArea, FormCheckbox, FormRadio } from '../../components/features/listings/form/FormControls';
import PFLocationSearch from '../../features/property-finder/components/PFLocationSearch';
import BayutLocationSearch from '../../features/property-finder/components/BayutLocationSearch';
import ImageUpload from '../../components/features/listings/form/ImageUpload';
import FileUpload from '../../components/features/listings/form/FileUpload';
import DependentFields from '../../components/features/listings/form/DependentFields';

const EditListingPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { user } = useAuth();
  const { data: usersDropdown } = useUsersDropdownQuery();

  const [isHydrated, setIsHydrated] = React.useState(false);
  const { data: pfListing, isLoading: isFetching } = usePFListing(id);

  const {
    formData,
    setFormData,
    handleInputChange,
    handlePFLocationSelect,
    handleBayutLocationSelect,
    toggleAmenity,
    availableTypes,
    availableAmenities,
    syncListing,
    isPending,
    agents,
    visibleFields,
    requiredFields,
    errors,
    complianceStatus,
    handleFetchCompliance
  } = useListingSync(null, id);

  // ── Listing Owner: Role-Based Logic ─────────────────────────────────
  const userRole = user?.role?.toLowerCase();
  const isRestrictedRole = userRole === 'agent' || userRole === 'owner';

  // Compute the options visible to this user for the owner dropdown
  const ownerOptions = isRestrictedRole
    ? [{ value: user?.name || '', label: user?.name || 'Me' }]
    : [
        { value: '', label: 'Select Listing Owner' },
        ...(usersDropdown || []).map(u => ({ value: u.name, label: u.name }))
      ];

  // Auto-set owner to the logged-in user's name if the listing has no owner set
  React.useEffect(() => {
    if (user?.name && isHydrated && !formData.owner) {
      setFormData(prev => ({ ...prev, owner: user.name }));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.name, isHydrated, formData.owner]);

  // Hydrate form data when listing is fetched
  React.useEffect(() => {
    if (pfListing && !isHydrated) {
      console.log('[EditListingPage] Hydrating form data. Raw pfListing:', pfListing);
      let listing = pfListing.data || pfListing;
      if (listing.pending_update) {
        console.log('[EditListingPage] Applying pending unapproved update:', listing.pending_update);
        listing = { ...listing, ...listing.pending_update };
      }
      console.log('[EditListingPage] Resolved listing object:', listing);
      
      const rawPurpose = listing.listing_type || listing.purpose || 'sale';
      const normalizedPurpose = rawPurpose.toLowerCase() === 'rent' ? 'Rent' : 'Sale';

      const resolvedAgentId = (() => {
        const agentObj = listing.agent;
        if (!agentObj) return listing.agent_id || '';
        if (agentObj.pf_agent_id) return String(agentObj.pf_agent_id);
        const matched = agents?.find(a => String(a.id) === String(agentObj.id || listing.agent_id));
        if (matched) return String(matched.publicProfile_id || matched.id);
        return String(agentObj.id || listing.agent_id || '');
      })();

      setFormData({
        purpose: normalizedPurpose,
        category: listing.category || CATEGORIES.RESIDENTIAL,
        referenceNo: listing.reference || listing.id || '',
        propertyType: listing.property_type || listing.type || 'apartment',
        projectStatus: listing.project_status || 'Ready',
        
        // Specifications
        bedrooms: listing.specifications?.bedrooms === 'studio' || listing.specifications?.bedrooms === 0 
          ? '0' 
          : String(listing.specifications?.bedrooms || listing.bedrooms || '1'),
        bathrooms: String(listing.specifications?.bathrooms || listing.bathrooms || '1'),
        size: String(listing.specifications?.size_sqft || listing.size || ''),
        builtUpArea: String(listing.specifications?.size_sqft || listing.size || ''),
        plotArea: String(listing.specifications?.plot_area || ''),
        unitNumber: listing.unit_number || '',
        floorNo: String(listing.specifications?.floor_number || ''),
        floorNumber: String(listing.specifications?.floor_number || listing.floor_number || ''),
        numberOfFloors: String(listing.specifications?.number_of_floors || listing.number_of_floors || ''),
        furnished: (listing.specifications?.furnished || listing.furnished)?.toLowerCase() || 'unfurnished',
        parkings: String(listing.specifications?.parking || listing.parking || ''),
        
        // Content
        titleEn: listing.title || listing.title_en || '',
        descEn: listing.description || listing.description_en || '',
        titleAr: listing.title_ar || '',
        descAr: listing.description_ar || '',
        
        // Pricing
        price: String(listing.price?.value || listing.price || ''),
        price_currency: listing.price?.currency || listing.price_currency || 'AED',
        rentFrequency: listing.rent_frequency || listing.rental?.rent_frequency || 'yearly',
        cheques: listing.cheques || listing.rental?.cheques ? String(listing.cheques || listing.rental?.cheques) : '',
        downpayment: listing.downpayment ? String(listing.downpayment) : '',
        price_on_request: listing.price?.on_request || listing.price_on_request || false,
        
        // Location Details (Hydrated from new backend fields)
        pf_location_id: listing.location_id || listing.pf_location_id || '',
        pf_location_name: listing.pf_location_name || '',
        pfLocation: listing.pf_location_name || listing.pfLocationName || listing.pfLocation || '',
        pf_city: listing.pf_city || '',
        pf_community: listing.pf_community || '',
        pf_subcommunity: listing.pf_subcommunity || '',
        pf_building: listing.pf_building || listing.building_name || '',
        uae_emirate: listing.uae_emirate || '',
        emirate: listing.emirate || '',
        emirate_id: listing.emirate_id || '',
        latitude: listing.latitude || '',
        longitude: listing.longitude || '',

        bayut_location_id: listing.bayut_location_id || listing.bayutLocationId || '',
        bayut_location_name: listing.bayut_location_name || listing.bayutLocationName || listing.bayutLocation || '',
        bayut_city: listing.bayut_city || '',
        bayut_community: listing.bayut_community || '',
        bayut_subcommunity: listing.bayut_subcommunity || '',
        bayut_building: listing.bayut_building || '',
        bayutLocation: listing.bayut_location_name || listing.bayutLocationName || listing.bayutLocation || '',
        
        // Permits
        permit_type: listing.permit_type || listing.compliance?.permit_type || (listing.compliance?.type === 'adrec' ? 'dld' : (listing.compliance?.type || 'dld')),
        permitNumber: listing.permit_number || listing.dld_permit_number || '',
        // permit_license_number: listing.license_number || listing.permit_license_number || '',
        // advertisement_number: listing.advertisement_number || '',
        
        // Media
        images: listing.images || [],
        amenities: listing.amenities || [],
        virtual_tour_url: listing.virtual_tour || listing.virtual_tour_url || '',
        floor_plans: Array.isArray(listing.floor_plan) 
          ? listing.floor_plan.flat() 
          : (Array.isArray(listing.floor_plans) ? listing.floor_plans : []),
        
        // Agent & Owner
        agent_id: resolvedAgentId,
        owner: listing.owner_name || listing.ownerName || listing.owner || '',
        
         // Metadata
         status: listing.status === 'Publish' || listing.status === 'active' ? 'Publish' 
              : listing.status === 'Unpublished' || listing.status === 'inactive' ? 'Unpublished' 
              : listing.status === 'Send_for_approval' || listing.status === 'pending_approval' ? 'Send for Approval'
              : listing.status === 'Pocket' || listing.status === 'pocket' ? 'Pocket'
              : listing.status === 'Draft' || listing.status === 'draft' ? 'Save as Draft'
              : listing.status === 'Archive' || listing.status === 'archived' ? 'Archive'
              : 'Save as Draft',
        portals: listing.portals || { pf: true, bayut: true, dubizzle: true, website: false },
        is_exempt_area: listing.is_exempt_area || false,
        // ownershipType: listing.ownership_type || '',
        // privatePool: listing.specifications?.private_pool || false,
        // hotelName: listing.specifications?.hotel_name || '',
        // fitted: listing.specifications?.fitted || 'no',
        finishing_type: listing.finishing_type || 'fully-finished',
        availableFrom: listing.available_from || listing.rental?.available_from || '',
        userConfirmedDataIsCorrect: true,
        offplan_details_salestype: listing.offplan_details_salestype || listing.sale_type || listing.saleType || 'New',
        developer: listing.developer_name || listing.developer || '',
        projectName: listing.project_name || listing.projectName || '',
        completionDate: listing.completion_date || listing.completionDate || '',
        paymentPlan: listing.payment_plan || listing.paymentPlan || '',
        // zoningType: listing.specifications?.zoning_type || listing.zoningType || listing.zoning_type || '',
        
        // Additional Fields (from API Docs)
        age: listing.age || '',
        landNumber: listing.land_number || listing.landNumber || '',
        mojDeedLocationDescription: listing.moj_deed_location_description || listing.mojDeedLocationDescription || '',
        ownerName: listing.owner_name || listing.ownerName || '',
        plotNumber: listing.plot_number || listing.plotNumber || ''
      });
      setIsHydrated(true);
    }
  }, [pfListing, isHydrated, setFormData]);

  if (isFetching || !isHydrated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 size={40} className="animate-spin text-[#ccab59]" />
        <p className="mt-4 text-slate-400 font-bold uppercase tracking-widest text-[10px]">Loading Listing Details...</p>
      </div>
    );
  }

  const handleSave = async () => {
    const result = await syncListing();
    if (result) {
      if (formData.status === 'Send for Approval') {
        addToast('Listing has been submitted for admin approval.', 'success');
      } else {
        addToast('Listing updated successfully!', 'success');
      }
      navigate(`/listings/${result.id || id}`);
    }
  };

  if (isFetching || !formData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 size={40} className="animate-spin text-[#ccab59]" />
        <p className="mt-4 text-slate-400 font-bold uppercase tracking-widest text-[10px]">Loading Listing Details...</p>
      </div>
    );
  }

  const isComplianceVerified = complianceStatus === 'success';

  return (
    <div className="min-h-screen pb-10">
      <div className="max-w-[1200px] mx-auto px-4">

        {/* Header */}
        <div className="flex items-center justify-between mb-2 sticky top-0 bg-[#f3efe6]/80 dark:bg-[#0a0d18]/80 backdrop-blur-md z-10 py-2">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-1.5 text-[#ccab59] font-bold text-[14px] hover:opacity-80 transition-opacity"
            >
              <ChevronLeft size={18} />
              Back
            </button>
            <h1 className="text-[24px] font-black text-slate-900 dark:text-white tracking-tight">Edit Listing</h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="px-6 py-2.5 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl font-bold text-[14px] border border-[#ece7d9] dark:border-slate-700 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isPending}
              className="px-6 py-2.5 bg-[#ccab59] text-white rounded-xl font-black text-[14px] flex items-center gap-2 hover:bg-[#b89a4f] transition-colors shadow-lg shadow-[#ccab59]/20"
            >
              {isPending ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
              {isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>

        <div className="space-y-6">
          {/* Location Section */}
          <FormSection title="Location" subtitle="Property mapping and location details">
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <PFLocationSearch
                  selectedLocation={formData.pf_location_name || formData.pfLocation}
                  onSelect={handlePFLocationSelect}
                  error={errors.pfLocation}
                />
                <BayutLocationSearch
                  selectedLocation={formData.bayut_location_name || formData.bayutLocation}
                  onSelect={handleBayutLocationSelect}
                  error={errors.bayutLocation}
                />
              </div>

              {formData.pf_location_id && (
                <div className="mt-4 p-5 bg-slate-50 dark:bg-slate-900/40 border border-[#ece7d9] dark:border-slate-800 rounded-2xl animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="flex items-center gap-2 mb-4 pb-4 border-b border-[#ece7d9] dark:border-slate-800/50">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#ccab59]" />
                    <span className="text-[11px] font-black uppercase tracking-[0.1em] text-slate-800 dark:text-slate-200">Verified PF Location Details</span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {[
                      { label: 'Emirate', value: formData.emirate || formData.uae_emirate },
                      { label: 'City', value: formData.pf_city },
                      { label: 'Community', value: formData.pf_community },
                      { label: 'Sub-Community', value: formData.pf_subcommunity },
                      { label: 'Building / Tower', value: formData.pf_building },
                      { label: 'Latitude', value: formData.latitude },
                      { label: 'Longitude', value: formData.longitude },
                    ].map(({ label, value }) => (
                      <div key={label}>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5">{label}</p>
                        <div className="text-[13px] font-bold text-slate-700 dark:text-slate-200 truncate">
                          {value || <span className="text-slate-300 dark:text-slate-600 font-normal italic">Not specified</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {formData.bayut_location_id && (
                <div className="mt-4 p-5 bg-slate-50 dark:bg-slate-900/40 border border-[#ece7d9] dark:border-slate-800 rounded-2xl animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="flex items-center gap-2 mb-4 pb-4 border-b border-[#ece7d9] dark:border-slate-800/50">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#ccab59]" />
                    <span className="text-[11px] font-black uppercase tracking-[0.1em] text-slate-800 dark:text-slate-200">Verified Bayut Location Details</span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {[
                      { label: 'Emirate', value: formData.emirate || formData.uae_emirate },
                      { label: 'City', value: formData.bayut_city },
                      { label: 'Community', value: formData.bayut_community },
                      { label: 'Sub-Community', value: formData.bayut_subcommunity },
                      { label: 'Building / Tower', value: formData.bayut_building },
                    ].map(({ label, value }) => (
                      <div key={label}>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5">{label}</p>
                        <div className="text-[13px] font-bold text-slate-700 dark:text-slate-200 truncate">
                          {value || <span className="text-slate-300 dark:text-slate-600 font-normal italic">Not specified</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </FormSection>

          {/* Compliance Section */}
          <FormSection title="Compliance/Permits" subtitle="Required permits and licenses">
            {formData.is_exempt_area ? (
              <div className="p-6 bg-blue-50/50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800/40 rounded-3xl flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600">
                  <Globe size={20} />
                </div>
                <div>
                  <h3 className="text-[14px] font-black text-blue-800 dark:text-blue-300">Permit Exemption Area</h3>
                  <p className="text-[12px] font-medium text-blue-600/80">This location is exempt from standard permit requirements.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
                  <FormSelect
                    name="permit_type"
                    label="Permit Type"
                    value={formData.permit_type || 'dld'}
                    onChange={handleInputChange}
                    options={[
                      { value: 'dld', label: 'DLD' },
                      { value: 'rera', label: 'RERA' }
                    ]}
                    error={errors.permit_type}
                    disabled={isComplianceVerified || Number(formData.emirate_id) === 2}
                  />
                  <FormInput
                    name="permitNumber"
                    label={Number(formData.emirate_id) === 2 ? "ADREC Permit Number" : `${(formData.permit_type || 'dld').toUpperCase()} Permit Number`}
                    placeholder="Enter permit number"
                    value={formData.permitNumber || ''}
                    onChange={handleInputChange}
                    error={errors.permitNumber}
                    disabled={isComplianceVerified}
                  />
                  <button
                    type="button"
                    onClick={handleFetchCompliance}
                    disabled={complianceStatus === 'loading' || !formData.permitNumber || isComplianceVerified}
                    className={`h-[48px] w-full px-6 rounded-xl font-bold text-[13px] flex items-center justify-center gap-2 transition-all border ${complianceStatus === 'loading'
                        ? 'bg-slate-100 text-slate-400 border-slate-200'
                        : complianceStatus === 'success'
                          ? 'bg-emerald-500 text-white border-emerald-500 hover:bg-emerald-600'
                          : 'bg-[#ccab59] text-white border-[#ccab59] hover:shadow-lg'
                      }`}
                  >
                    {complianceStatus === 'loading' ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
                    {complianceStatus === 'success' ? 'Verified' : 'Verify Permit'}
                  </button>
                  {/* <FormInput
                    name="advertisement_number"
                    label="Ad Number (RERA/DTCM)"
                    placeholder="Enter Ad Number"
                    value={formData.advertisement_number || ''}
                    onChange={handleInputChange}
                    error={errors.advertisement_number}
                  /> */}
                </div>
              </div>
            )}
          </FormSection>

          {/* Basic Info Section */}
          <FormSection title="Basic Info" subtitle="General listing details">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <FormInput name="referenceNo" label="Reference No." required value={formData.referenceNo} readOnly error={errors.referenceNo} />
              <FormSelect
                name="purpose"
                label="Property Purpose"
                required
                value={formData.purpose}
                onChange={handleInputChange}
                options={[
                  { value: '', label: 'Select Purpose' },
                  { value: 'Rent', label: 'Rent' },
                  { value: 'Sale', label: 'Sale' }
                ]}
                error={errors.purpose}
                disabled={isComplianceVerified}
              />
              <FormSelect
                name="category"
                label="Category"
                required
                value={formData.category}
                onChange={handleInputChange}
                options={[
                  { value: '', label: 'Select Category' },
                  { value: CATEGORIES.RESIDENTIAL, label: 'Residential' },
                  { value: CATEGORIES.COMMERCIAL, label: 'Commercial' },
                ]}
                error={errors.category}
              />
              <FormSelect
                name="propertyType"
                label="Property Type"
                required
                value={formData.propertyType}
                onChange={handleInputChange}
                options={[
                  { value: '', label: 'Select Type' },
                  ...availableTypes.map(t => ({ value: t, label: t.charAt(0).toUpperCase() + t.slice(1).replace('_', ' ') }))
                ]}
                error={errors.propertyType}
                disabled={isComplianceVerified}
              />
              <FormSelect
                name="projectStatus"
                label="Project Status"
                value={formData.projectStatus}
                onChange={handleInputChange}
                options={[
                  { value: '', label: 'Select Status' },
                  ...PROJECT_STATUS_OPTIONS
                ]}
                error={errors.projectStatus}
              />
              {['off_plan', 'off_plan_primary'].includes(formData.projectStatus) && (
                <FormSelect
                  name="offplan_details_salestype"
                  label="Sale Type"
                  required
                  value={formData.offplan_details_salestype || ''}
                  onChange={handleInputChange}
                  options={[
                    { value: '', label: 'Select Sale Type' },
                    { value: 'New', label: 'New' },
                    { value: 'Resale', label: 'Resale' }
                  ]}
                  error={errors.offplan_details_salestype}
                />
              )}
            </div>
          </FormSection>

          {/* Pricing Section */}
          <FormSection title="Pricing" subtitle="Set pricing and rental details">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
              <FormInput
                name="price"
                label="Price"
                required
                placeholder="0.00"
                value={formData.price}
                onChange={handleInputChange}
                error={errors.price}
                disabled={isComplianceVerified}
              />
              <FormSelect
                name="price_currency"
                label="Currency"
                required
                value={formData.price_currency || 'AED'}
                onChange={handleInputChange}
                options={['AED', 'SAR', 'BHD', 'QAR', 'USD']}
                disabled={isComplianceVerified}
              />
              <div className="flex items-center h-[48px]">
                <FormCheckbox
                  id="price_on_request"
                  name="price_on_request"
                  label="Price on Request"
                  checked={formData.price_on_request || false}
                  onChange={handleInputChange}
                />
              </div>
            </div>
            <div className="mt-8 pt-8 border-t border-[#ece7d9] dark:border-slate-800/50">
              <DependentFields
                group="pricing"
                visible={visibleFields}
                required={requiredFields}
                formData={formData}
                onChange={handleInputChange}
                errors={errors}
                isComplianceVerified={isComplianceVerified}
              />
            </div>
          </FormSection>

          {/* Property Details Section */}
          <FormSection title="Property Details" subtitle="Full property specifications">
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormInput name="titleEn" label="Title (English)" required value={formData.titleEn} onChange={handleInputChange} error={errors.titleEn} />
                <FormInput name="titleAr" label="Title (Arabic)" dir="rtl" value={formData.titleAr} onChange={handleInputChange} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormTextArea name="descEn" label="Description (English)" required value={formData.descEn} onChange={handleInputChange} error={errors.descEn} />
                <FormTextArea name="descAr" label="Description (Arabic)" dir="rtl" value={formData.descAr} onChange={handleInputChange} />
              </div>
              <div className="mt-8 pt-8 border-t border-[#ece7d9] dark:border-slate-800/50">
                <DependentFields
                  group="property"
                  visible={visibleFields}
                  required={requiredFields}
                  formData={formData}
                  onChange={handleInputChange}
                  errors={errors}
                  isComplianceVerified={isComplianceVerified}
                />
              </div>
              <div className="mt-8 pt-8 border-t border-[#ece7d9] dark:border-slate-800/50">
                <p className="block text-[12px] font-bold text-slate-400 uppercase tracking-wider mb-4">Amenities</p>
                <div className="flex flex-wrap gap-2">
                  {availableAmenities.map(amenity => (
                    <button
                      key={amenity.value}
                      type="button"
                      onClick={() => toggleAmenity(amenity.value)}
                      className={`px-4 py-2 rounded-lg text-[13px] font-bold transition-all border ${formData.amenities.includes(amenity.value)
                          ? 'bg-[#ccab59] border-[#ccab59] text-white shadow-md'
                          : 'bg-white dark:bg-[#111827] border-[#ece7d9] dark:border-slate-800 text-slate-600'
                        }`}
                    >
                      {amenity.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </FormSection>

          {/* Media Section */}
          <FormSection title="Media" subtitle="Upload photos, floor plans and links">
            <ImageUpload
              images={formData.images}
              setImages={(update) => setFormData(prev => ({
                ...prev,
                images: typeof update === 'function' ? update(prev.images || []) : update
              }))}
            />
            {errors.images && <p className="mt-2 text-red-500 text-[12px] font-bold">{errors.images}</p>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
              <FormInput name="virtual_tour_url" label="Virtual Tour URL" value={formData.virtual_tour_url} onChange={handleInputChange} />
              <FileUpload
                label="Floor Plans"
                files={formData.floor_plans}
                setFiles={(update) => setFormData(prev => ({
                  ...prev,
                  floor_plans: typeof update === 'function' ? update(prev.floor_plans || []) : update
                }))}
              />
            </div>
          </FormSection>

          {/* Agent Section */}
          <FormSection title="Agent Info" subtitle="Agent and owner details">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <FormSelect
                name="agent_id"
                label="Listing Agent"
                required
                value={formData.agent_id}
                onChange={handleInputChange}
                options={[
                  { value: '', label: 'Select Listing Agent' },
                  ...agents.map(a => ({ value: a.publicProfile_id, label: a.name }))
                ]}
                error={errors.agent_id}
              />
              <FormSelect
                name="owner"
                label="Listing Owner"
                required
                value={formData.owner || ''}
                onChange={handleInputChange}
                options={ownerOptions}
                disabled={isRestrictedRole}
                error={errors.owner}
              />
            </div>
          </FormSection>

          {/* Portal Selection Section */}
          {formData.status !== 'Pocket' && formData.status !== 'Archive' && (
            <FormSection title="Portal Selection" subtitle="Choose where to publish your listing">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-[#ece7d9] dark:border-slate-800">
                <FormCheckbox
                  id="portal-pf"
                  name="portals.pf"
                  label={
                    <div className="flex items-center gap-2">
                      <img src="https://www.google.com/s2/favicons?domain=propertyfinder.ae&sz=32" alt="PF" className="w-4 h-4 rounded-sm object-contain shadow-sm border border-black/5 dark:border-white/10 bg-white dark:bg-[#1e293b]" />
                      <span>Property Finder</span>
                    </div>
                  }
                  checked={formData.portals?.pf || false}
                  onChange={handleInputChange}
                />
                <FormCheckbox
                  id="portal-bayut"
                  name="portals.bayut"
                  label={
                    <div className="flex items-center gap-2">
                      <img src="https://www.google.com/s2/favicons?domain=bayut.com&sz=32" alt="Bayut" className="w-4 h-4 rounded-sm object-contain shadow-sm border border-black/5 dark:border-white/10 bg-white dark:bg-[#1e293b]" />
                      <span>Bayut</span>
                    </div>
                  }
                  checked={formData.portals?.bayut || false}
                  onChange={handleInputChange}
                />
                <FormCheckbox
                  id="portal-dubizzle"
                  name="portals.dubizzle"
                  label={
                    <div className="flex items-center gap-2">
                      <img src="https://www.google.com/s2/favicons?domain=dubizzle.com&sz=32" alt="Dubizzle" className="w-4 h-4 rounded-sm object-contain shadow-sm border border-black/5 dark:border-white/10 bg-white dark:bg-[#1e293b]" />
                      <span>Dubizzle</span>
                    </div>
                  }
                  checked={formData.portals?.dubizzle || false}
                  onChange={handleInputChange}
                />
                <FormCheckbox
                  id="portal-website"
                  name="portals.website"
                  label={
                    <div className="flex items-center gap-2">
                      <img src="https://www.google.com/s2/favicons?domain=vortexweb.ae&sz=32" alt="Website" className="w-4 h-4 rounded-sm object-contain shadow-sm border border-black/5 dark:border-white/10 bg-white dark:bg-[#1e293b]" />
                      <span>Website</span>
                    </div>
                  }
                  checked={formData.portals?.website || false}
                  onChange={handleInputChange}
                />
              </div>
            </FormSection>
          )}

          {/* Publishing Section */}
          <FormSection title="Publishing Status">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(() => {
                const isAdmin = user?.role === 'admin' || user?.role === 'superadmin';
                const statusOptions = isAdmin
                  ? ['Publish', 'Unpublished', 'Save as Draft', 'Archive', 'Pocket']
                  : ['Send for Approval', 'Save as Draft', 'Archive', 'Pocket'];
                
                return statusOptions.map(status => (
                  <FormRadio
                    key={status}
                    label={status}
                    id={status}
                    name="status"
                    checked={formData.status === status}
                    onChange={() => setFormData(prev => ({ ...prev, status }))}
                  />
                ));
              })()}
            </div>
          </FormSection>

        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-end gap-3 mt-4">
          <button
            onClick={() => navigate(-1)}
            className="px-8 py-3 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl font-bold border border-[#ece7d9] dark:border-slate-700"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isPending}
            className="px-10 py-3 bg-[#ccab59] text-white rounded-xl font-black text-[15px] flex items-center gap-2 hover:bg-[#b89a4f] shadow-xl shadow-[#ccab59]/30"
          >
            {isPending ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
            {isPending ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

      </div>
    </div>
  );
};

export default EditListingPage;