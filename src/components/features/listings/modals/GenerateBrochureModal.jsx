import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';

import { 
  X, 
  Home, 
  BadgeDollarSign, 
  CalendarDays, 
  UserRound, 
  Settings2, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Zap, 
  BookOpen, 
  FileText,
  ChevronRight,
  Calculator,
  Palmtree,
  Camera,
  Map,
  BarChart3,
  Scale,
  Info,
  ShieldCheck,
  Building2,
  AlertTriangle
} from 'lucide-react';
import { useToast } from '../../../../context/ToastContext';
import { useAuth } from '../../../../context/AuthContext';
import { getProjectById } from '../../../../services/projectsApi';
import { transformProjectData } from '../../../../hooks/useFetchProjects';

const GenerateBrochureModal = ({ isOpen, onClose, data = null, projectId = null }) => {
  const { addToast } = useToast();
  const { user: currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('Property');
  const [selectedTheme, setSelectedTheme] = useState('Midnight Luxury');
  const [scheduleRows, setScheduleRows] = useState([]);
  const [resolvedData, setResolvedData] = useState(data || {});
  const [selectedPerspective, setSelectedPerspective] = useState('me');

  const toImageUrl = (imageLike) => {
    if (!imageLike) return '';
    if (typeof imageLike === 'string') return imageLike;
    return imageLike.url || imageLike.original || imageLike.src || '';
  };

  const normalizeImageList = (images = []) => {
    if (!Array.isArray(images)) return [];
    return images.map(toImageUrl).filter(Boolean);
  };
  
  const [formData, setFormData] = useState({
    community: '',
    type: '',
    bedrooms: '',
    size: '',
    completionDate: '',
    paymentOption: 'Payment Plan',
    clientName: '',
    permit: '1234567890',
    price: '',
    originalPrice: '',
    trusteeFee: '4200',
    commission: '2.0',
    alreadyPaid: '100',
    conveyancingFee: '3200',
    agentName: 'Vortex Web',
    agentTitle: 'Senior Property Advisor',
    agentPhone: '+971 50 000 0000',
    agentEmail: 'support@vortexweb.ae',
    companyName: 'VortexWeb',
    website: 'https://vortexweb.ae',
    agentPhoto: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=200',
    companyAddress: 'Damac Executive Heights, Office 1802, Barsha Heights, Dubai, UAE'
  });

  useEffect(() => {
    if (data && typeof data === 'object' && Object.keys(data).length > 0) {
      setResolvedData(data);
    } else if (!projectId) {
      setResolvedData({});
    }
  }, [data, projectId]);

  useEffect(() => {
    const fetchProjectForBrochure = async () => {
      const hasInlineData = data && typeof data === 'object' && Object.keys(data).length > 0;
      if (!isOpen || !projectId || hasInlineData) return;
      try {
        const response = await getProjectById(projectId);
        const rawProject = response?.data || (response?.results ? response.results[0] : response);
        if (!rawProject) return;

        const project = transformProjectData(rawProject);
        const allImages = [
          toImageUrl(project?.media?.coverImage),
          ...(Array.isArray(project?.media?.photos) ? project.media.photos : []).map(toImageUrl),
          toImageUrl(rawProject?.media?.cover_photo),
          ...(Array.isArray(rawProject?.media?.photos) ? rawProject.media.photos : []).map(toImageUrl),
          toImageUrl(rawProject?.cv),
          ...(Array.isArray(rawProject?.photos) ? rawProject.photos : []).map(toImageUrl),
          ...(Array.isArray(rawProject?.images) ? rawProject.images : []).map(toImageUrl),
        ].filter(Boolean);
        const uniqueImages = [...new Set(allImages)];
        const coverImage = uniqueImages[0] || '';

        setResolvedData({
          id: project.id,
          title: project.title,
          developer: project.developer?.name,
          developerLogo: project.developer?.logo || rawProject?.developer?.logo_url,
          image: coverImage,
          photos: uniqueImages,
          images: uniqueImages,
          community: project.location?.community,
          city: project.location?.city,
          price: project.price,
          type: project.type?.main || project.type?.sub,
          bedrooms: project.rooms ? [...new Set(project.rooms)].sort((a, b) => a - b).join(', ') : '',
          size: project.area?.builtUp,
          sizeUnit: project.area?.unit || 'sqft',
          completionDate: project.status?.completionDate,
          completionStatus: project.status?.completionStatus,
          paymentPlan: project.paymentPlan || [],
        });
      } catch (error) {
        console.error('[GenerateBrochureModal] Project fetch failed:', error);
      }
    };

    fetchProjectForBrochure();
  }, [isOpen, projectId, data]);

  // Dynamic Data ingestion & parsing on mount or when data changes
  useEffect(() => {
    if (isOpen && resolvedData) {
      const rawPrice = resolvedData.priceValue ?? resolvedData.price;
      let numericPrice = 0;
      if (typeof rawPrice === 'number') {
        numericPrice = rawPrice;
      } else if (typeof rawPrice === 'string') {
        numericPrice = parseFloat(rawPrice.replace(/[^\d.]/g, '')) || 0;
      } else if (rawPrice && typeof rawPrice === 'object') {
        numericPrice = rawPrice.min || rawPrice.value || 0;
      }

      let parsedSize = '';
      if (resolvedData.sizeValue !== undefined) {
        parsedSize = String(resolvedData.sizeValue);
      } else if (resolvedData.size) {
        parsedSize = String(resolvedData.size).replace(/[^\d.]/g, '');
      } else if (resolvedData.area?.builtUp) {
        parsedSize = String(resolvedData.area.builtUp);
      } else if (resolvedData.sqft) {
        parsedSize = String(resolvedData.sqft).replace(/[^\d.]/g, '');
      }

      let parsedBeds = '';
      if (resolvedData.bedroomsValue !== undefined && resolvedData.bedroomsValue !== null) {
        parsedBeds = resolvedData.bedroomsValue === 0 ? 'Studio' : String(resolvedData.bedroomsValue);
      } else if (resolvedData.bedrooms) {
        parsedBeds = String(resolvedData.bedrooms);
      } else if (resolvedData.beds !== undefined) {
        parsedBeds = String(resolvedData.beds);
      } else if (resolvedData.rooms) {
        parsedBeds = [...new Set(resolvedData.rooms)].sort((a,b)=>a-b).join(', ');
      }

      const agentObj = resolvedData.rawAgent || resolvedData.agent;
      const displayAgentName = (agentObj && typeof agentObj === 'object' ? agentObj.name : agentObj) || resolvedData.agent_name || 'Vortex Web';
      const displayAgentEmail = (agentObj && typeof agentObj === 'object' ? agentObj.email : '') || 'support@vortexweb.ae';
      const displayAgentPhone = (agentObj && typeof agentObj === 'object' ? agentObj.phone || agentObj.mobile : '') || '+971 50 000 0000';
      const displayAgentPhoto = (agentObj && typeof agentObj === 'object' ? agentObj.photo || agentObj.avatar || agentObj.image : '') || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=200';

      setFormData({
        community: resolvedData.subCommunity || resolvedData.community || resolvedData.location?.community || '',
        type: resolvedData.type || resolvedData.property_type || resolvedData.type?.main || 'Apartment',
        bedrooms: parsedBeds,
        size: parsedSize,
        completionDate: resolvedData.completionDate || resolvedData.status?.completionDate || '',
        paymentOption: resolvedData?.paymentOption || 'Payment Plan',
        clientName: '',
        permit: resolvedData.permit || resolvedData.permit_number || resolvedData.permitNumber || '1234567890',
        price: numericPrice || '0',
        originalPrice: numericPrice || '0',
        trusteeFee: '4200',
        commission: '2.0',
        alreadyPaid: '100',
        conveyancingFee: '3200',
        agentName: resolvedData.agent_name || displayAgentName,
        agentTitle: (agentObj && typeof agentObj === 'object' ? agentObj.title : '') || 'Senior Property Advisor',
        agentPhone: resolvedData.agent_phone || displayAgentPhone,
        agentEmail: resolvedData.agent_email || displayAgentEmail,
        companyName: 'VortexWeb',
        website: 'https://vortexweb.ae',
        agentPhoto: displayAgentPhoto,
        companyAddress: 'Damac Executive Heights, Office 1802, Barsha Heights, Dubai, UAE'
      });

      // Recalculate schedule rows based on project custom payment plans
      if (resolvedData.paymentPlan && resolvedData.paymentPlan.length > 0) {
        const plan = resolvedData.paymentPlan[0];
        const sellingPrice = numericPrice || 0;
        const rows = [];
        
        const dpVal = plan.downPayment !== undefined && plan.downPayment !== '-' ? parseFloat(plan.downPayment) : parseFloat(plan.down_payment_percent || 0);
        const phVal = plan.preHandover !== undefined && plan.preHandover !== '-' ? parseFloat(plan.preHandover) : parseFloat(plan.pre_handover_percent || 0);
        const hoVal = plan.handover !== undefined && plan.handover !== '-' ? parseFloat(plan.handover) : parseFloat(plan.handover_percent || 0);
        const postVal = plan.postHandover !== undefined && plan.postHandover !== '-' ? parseFloat(plan.postHandover) : parseFloat(plan.post_handover_percent || 0);

        if (dpVal > 0) {
          rows.push({
            label: 'Down Payment',
            percent: dpVal,
            amount: Math.round((sellingPrice * dpVal) / 100).toLocaleString()
          });
        }
        if (phVal > 0) {
          rows.push({
            label: 'Pre-Handover instalments',
            percent: phVal,
            amount: Math.round((sellingPrice * phVal) / 100).toLocaleString()
          });
        }
        if (hoVal > 0) {
          rows.push({
            label: 'On Handover',
            percent: hoVal,
            amount: Math.round((sellingPrice * hoVal) / 100).toLocaleString()
          });
        }
        if (postVal > 0) {
          rows.push({
            label: 'Post-Handover instalments',
            percent: postVal,
            amount: Math.round((sellingPrice * postVal) / 100).toLocaleString()
          });
        }

        if (rows.length > 0) {
          setScheduleRows(rows);
        } else {
          setScheduleRows([
            { label: 'Down Payment', percent: 10, amount: Math.round(sellingPrice * 0.1).toLocaleString() },
            { label: 'Pre-Handover', percent: 70, amount: Math.round(sellingPrice * 0.7).toLocaleString() },
            { label: 'On Handover', percent: 20, amount: Math.round(sellingPrice * 0.2).toLocaleString() }
          ]);
        }
      } else {
        const sellingPrice = numericPrice || 0;
        setScheduleRows([
          { label: 'Down Payment', percent: 10, amount: Math.round(sellingPrice * 0.1).toLocaleString() },
          { label: 'Pre-Handover', percent: 70, amount: Math.round(sellingPrice * 0.7).toLocaleString() },
          { label: 'On Handover', percent: 20, amount: Math.round(sellingPrice * 0.2).toLocaleString() }
        ]);
      }
    }
  }, [isOpen, resolvedData]);

  // Prevent background scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  if (!isOpen) return null;

  const tabs = [
    { id: 'Property', icon: Home },
    { id: 'Pricing', icon: BadgeDollarSign },
    { id: 'Schedule', icon: CalendarDays },
    { id: 'Agent', icon: UserRound },
    { id: 'Options', icon: Settings2 },
  ];

  const themes = [
    { name: 'Midnight Luxury', colors: ['#0f172a', '#ccab59', '#1e293b'], desc: 'Dark navy & gold — ultra premium feel' },
    { name: 'Ivory Elegance', colors: ['#ffffff', '#ccab59', '#f8f5ed'], desc: 'Bright white & gold — modern & clean' },
    { name: 'Royal Gold', colors: ['#1c1917', '#ccab59', '#292524'], desc: 'Rich champagne & black — opulent & bold' },
  ];

  const sections = [
    { id: 'roi', label: 'ROI Projection', icon: BarChart3 },
    { id: 'mortgage', label: 'Mortgage Calculator', icon: Calculator },
    { id: 'legal', label: 'Legal Disclaimer', icon: ShieldCheck },
    { id: 'amenities', label: 'Amenities & Features', icon: Palmtree },
    { id: 'gallery', label: 'Photo Gallery', icon: Camera },
    { id: 'area', label: 'Area Market Analysis', icon: Map },
    { id: 'costs', label: 'Cost Breakdown', icon: Scale },
    { id: 'emi', label: 'Detailed EMI Table', icon: Calculator },
    { id: 'neighborhood', label: 'Neighborhood Info', icon: Info },
    { id: 'plans', label: 'Floor Plans', icon: FileText },
    { id: 'dev', label: 'Developer Profile', icon: Building2 },
  ];

  const handleInputChange = (field, val) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: val };
      
      // Reactive recalculation of schedule rows when base price changes
      if (field === 'price') {
        const newPrice = Number(val) || 0;
        setScheduleRows(prevRows => prevRows.map(row => ({
          ...row,
          amount: Math.round((newPrice * Number(row.percent)) / 100).toLocaleString()
        })));
      }
      return updated;
    });
  };

  const handleScheduleRowChange = (index, field, val) => {
    const sellingPrice = Number(formData.price) || 0;
    setScheduleRows(prev => {
      const updated = [...prev];
      if (field === 'percent') {
        const pct = Number(val) || 0;
        updated[index] = {
          ...updated[index],
          percent: pct,
          amount: Math.round((sellingPrice * pct) / 100).toLocaleString()
        };
      } else {
        updated[index] = {
          ...updated[index],
          [field]: val
        };
      }
      return updated;
    });
  };

  const handleAddScheduleRow = () => {
    setScheduleRows(prev => [
      ...prev,
      { label: 'New Milestone', percent: 0, amount: '0' }
    ]);
  };

  const handleRemoveScheduleRow = (index) => {
    setScheduleRows(prev => prev.filter((_, idx) => idx !== index));
  };

  // Mathematical Pricing Calculations
  const sellingPrice = Number(formData.price) || 0;
  const dldFee = Math.round(sellingPrice * 0.04);
  const commPercent = Number(formData.commission) || 0;
  const commissionFee = Math.round(sellingPrice * (commPercent / 100));
  const trusteeVal = Number(formData.trusteeFee) || 0;
  const conveyancingVal = Number(formData.conveyancingFee) || 0;
  
  const totalExtra = dldFee + commissionFee + trusteeVal + conveyancingVal;
  const grandTotal = sellingPrice + totalExtra;

  // Schedule balancing validation
  const totalSchedulePercent = scheduleRows.reduce((sum, row) => sum + Number(row.percent), 0);
  const isBalanced = totalSchedulePercent === 100;

  const handleAutofill = (type) => {
    setSelectedPerspective(type);
    if (type === 'me') {
      setFormData(prev => ({
        ...prev,
        agentName: currentUser?.name || 'Vortex Web',
        agentTitle: currentUser?.title || 'Property Advisor',
        agentPhone: currentUser?.phone || currentUser?.mobile || '+971 50 000 0000',
        agentEmail: currentUser?.email || 'support@vortexweb.ae',
        agentPhoto: currentUser?.photo || currentUser?.avatar || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=200',
      }));
      addToast('Filled with your profile details', 'success');
    } else if (type === 'agent') {
      const agentObj = resolvedData.rawAgent || resolvedData.agent;
      setFormData(prev => ({
        ...prev,
        agentName: resolvedData.agent_name || (agentObj && typeof agentObj === 'object' ? agentObj.name : agentObj) || 'Listing Agent',
        agentTitle: (agentObj && typeof agentObj === 'object' ? agentObj.title : '') || 'Senior Property Advisor',
        agentPhone: resolvedData.agent_phone || (agentObj && typeof agentObj === 'object' ? agentObj.phone || agentObj.mobile : '') || '+971 50 000 0000',
        agentEmail: resolvedData.agent_email || (agentObj && typeof agentObj === 'object' ? agentObj.email : '') || 'support@vortexweb.ae',
        agentPhoto: (agentObj && typeof agentObj === 'object' ? agentObj.photo || agentObj.avatar || agentObj.image : '') || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=200',
      }));
      addToast('Filled with listing agent details', 'success');
    } else if (type === 'owner') {
      const ownerObj = resolvedData.owner;
      setFormData(prev => ({
        ...prev,
        agentName: (ownerObj && typeof ownerObj === 'object' ? ownerObj.name : ownerObj) || 'Property Owner',
        agentTitle: 'Listing Owner',
        agentPhone: (ownerObj && typeof ownerObj === 'object' ? ownerObj.phone || ownerObj.mobile : '') || '+971 50 000 0000',
        agentEmail: (ownerObj && typeof ownerObj === 'object' ? ownerObj.email : '') || 'owner@example.com',
        agentPhoto: (ownerObj && typeof ownerObj === 'object' ? ownerObj.photo || ownerObj.avatar || ownerObj.image : '') || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=200',
      }));
      addToast('Filled with listing owner details', 'success');
    }
  };

  const handleGenerate = (type) => {
    // Construct rich, completely synchronized payload
    const normalizedImages = normalizeImageList(resolvedData.images);
    const normalizedPhotos = normalizeImageList(resolvedData.photos);

    const brochureData = {
      ...resolvedData,
      title: resolvedData.title || "Salva",
      developer: resolvedData.developer || "Emaar",
      image: toImageUrl(resolvedData.image) || normalizedImages[0] || normalizedPhotos[0] || toImageUrl(resolvedData.media?.coverImage) || "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=1200",
      photos: normalizedPhotos.length ? normalizedPhotos : normalizedImages,
      community: formData.community,
      location: `${formData.community}, Dubai`,
      type: formData.type,
      beds: formData.bedrooms,
      size: formData.size ? `${Number(formData.size).toLocaleString()} sq.ft.` : '',
      handover: formData.completionDate ? new Date(formData.completionDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '',
      paymentOption: formData.paymentOption,
      clientName: formData.clientName,
      permit: formData.permit,
      
      // Financials
      price: `AED ${sellingPrice.toLocaleString()}`,
      originalPrice: `AED ${Number(formData.originalPrice).toLocaleString()}`,
      trusteeFee: `AED ${trusteeVal.toLocaleString()}`,
      commission: `${commPercent}%`,
      alreadyPaid: `${formData.alreadyPaid}%`,
      conveyancingFee: `AED ${conveyancingVal.toLocaleString()}`,
      dldFee: `AED ${dldFee.toLocaleString()}`,
      commissionFee: `AED ${commissionFee.toLocaleString()}`,
      totalExtra: `AED ${totalExtra.toLocaleString()}`,
      grandTotal: `AED ${grandTotal.toLocaleString()}`,
      
      // Agent Details
      agent: {
        name: formData.agentName,
        title: formData.agentTitle,
        phone: formData.agentPhone,
        email: formData.agentEmail,
        company: formData.companyName,
        website: formData.website,
        photo: formData.agentPhoto,
        address: formData.companyAddress
      },
      
      perspective: selectedPerspective,

      schedule: scheduleRows.map(row => ({
        label: row.label,
        percent: `${row.percent}%`,
        amount: `AED ${row.amount}`
      })),
      theme: selectedTheme
    };
    
    localStorage.setItem('lastGeneratedBrochure', JSON.stringify(brochureData));
    
    if (type === 'premium') {
      window.open('/premium-brochure', 'PremiumBrochure', 'width=1280,height=900,menubar=no,toolbar=no,location=no');
      addToast("Premium brochure generated successfully!", "success");
    } else if (type === 'comprehensive') {
      window.open('/comprehensive-brochure', 'ComprehensiveBrochure', 'width=1280,height=900,menubar=no,toolbar=no,location=no');
      addToast("Comprehensive brochure generated successfully!", "success");
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'Property':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
            <InputField label="COMMUNITY" value={formData.community} onChange={(val) => handleInputChange('community', val)} />
            <InputField label="UNIT TYPE" value={formData.type} onChange={(val) => handleInputChange('type', val)} />
            <InputField label="BEDROOMS" value={formData.bedrooms} onChange={(val) => handleInputChange('bedrooms', val)} />
            <InputField label="SIZE (SQ.FT.)" value={formData.size} type="number" onChange={(val) => handleInputChange('size', val)} />
            <InputField label="COMPLETION DATE" value={formData.completionDate} type="date" onChange={(val) => handleInputChange('completionDate', val)} />
            <InputField label="PAYMENT OPTION" value={formData.paymentOption} onChange={(val) => handleInputChange('paymentOption', val)} />
            <InputField label="CLIENT NAME (optional)" value={formData.clientName} placeholder="Enter client name" onChange={(val) => handleInputChange('clientName', val)} />
            <InputField label="RERA PERMIT #" value={formData.permit} onChange={(val) => handleInputChange('permit', val)} />
          </div>
        );
      case 'Pricing':
        return (
          <div className="space-y-4 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField label="SELLING PRICE (AED)" value={formData.price} type="number" onChange={(val) => handleInputChange('price', val)} />
              <InputField label="ORIGINAL PRICE (AED)" value={formData.originalPrice} type="number" onChange={(val) => handleInputChange('originalPrice', val)} />
              <InputField label="TRUSTEE FEE (AED)" value={formData.trusteeFee} type="number" onChange={(val) => handleInputChange('trusteeFee', val)} />
              <InputField label="COMMISSION %" value={formData.commission} type="number" step="0.1" onChange={(val) => handleInputChange('commission', val)} />
              <InputField label="ALREADY PAID %" value={formData.alreadyPaid} type="number" onChange={(val) => handleInputChange('alreadyPaid', val)} />
              <InputField label="CONVEYANCING FEE (AED)" value={formData.conveyancingFee} type="number" onChange={(val) => handleInputChange('conveyancingFee', val)} />
            </div>
            
            <div className="bg-[#fdfbf7] dark:bg-slate-900/50 rounded-2xl p-5 border border-[#ece7d9] dark:border-slate-800">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <SummaryItem label="DLD (4%)" value={`AED ${dldFee.toLocaleString()}`} color="text-slate-600 dark:text-slate-350" />
                <SummaryItem label="COMMISSION" value={`AED ${commissionFee.toLocaleString()}`} color="text-slate-600 dark:text-slate-350" />
                <SummaryItem label="TOTAL EXTRA" value={`AED ${totalExtra.toLocaleString()}`} color="text-[#ccab59]" />
                <SummaryItem label="GRAND TOTAL" value={`AED ${grandTotal.toLocaleString()}`} color="text-emerald-500" isBold />
              </div>
            </div>
          </div>
        );
      case 'Schedule':
        return (
          <div className="space-y-3 animate-fade-in">
            <div className="flex items-center justify-between mb-2">
              <span className={`text-[12px] font-black flex items-center gap-1.5 ${isBalanced ? 'text-emerald-500' : 'text-amber-500'}`}>
                {isBalanced ? (
                  <>Total: 100% <CheckCircle2 size={13} /> Balanced</>
                ) : (
                  <>Total: {totalSchedulePercent}% <AlertTriangle size={13} /> Unbalanced (Needs 100%)</>
                )}
              </span>
              <button 
                onClick={handleAddScheduleRow}
                className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 dark:bg-slate-800 text-[#ccab59] border border-[#ece7d9] dark:border-slate-700 rounded-lg text-[10px] font-black hover:bg-white transition-all cursor-pointer"
              >
                <Plus size={13} /> Add Row
              </button>
            </div>
            
            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1 no-scrollbar">
              {scheduleRows.map((row, i) => (
                <div key={i} className="flex items-center gap-3">
                  <input 
                    type="text" 
                    value={row.label}
                    onChange={(e) => handleScheduleRowChange(i, 'label', e.target.value)}
                    className="flex-1 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-2.5 rounded-lg text-[12px] font-medium focus:outline-none focus:ring-1 focus:ring-amber-500 dark:text-white"
                  />
                  <div className="w-16 relative">
                    <input 
                      type="number" 
                      value={row.percent}
                      onChange={(e) => handleScheduleRowChange(i, 'percent', e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-2.5 rounded-lg text-[12px] font-bold text-center appearance-none focus:outline-none focus:ring-1 focus:ring-amber-500 dark:text-white"
                    />
                    <span className="absolute right-1.5 top-2.5 text-[10px] text-slate-400 font-bold">%</span>
                  </div>
                  <div className="flex-1 text-right pr-2">
                    <span className="text-[12px] font-black text-amber-600">AED {row.amount}</span>
                  </div>
                  <button 
                    onClick={() => handleRemoveScheduleRow(i)}
                    className="p-2 text-red-400 hover:text-red-500 border border-red-50 dark:border-red-900/10 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 transition-all cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      case 'Agent':
        return (
          <div className="animate-fade-in">
            <div className="mb-5 bg-[#fdfbf6] dark:bg-slate-900/50 p-4 rounded-xl border border-[#ece7d9] dark:border-slate-800">
              <label className="block text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">AUTO-FILL BROCHURE BRANDING</label>
              <div className="flex flex-wrap gap-2">
                <button 
                  onClick={() => handleAutofill('me')} 
                  className={`flex-1 min-w-[120px] py-2.5 px-3 text-[11px] font-bold border rounded-lg transition-colors shadow-sm cursor-pointer ${
                    selectedPerspective === 'me' 
                      ? 'border-amber-400 bg-amber-100 text-amber-800 dark:border-amber-500 dark:bg-amber-900/50 dark:text-amber-200' 
                      : 'border-amber-200 dark:border-amber-900/50 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-500 hover:bg-amber-100 dark:hover:bg-amber-900/40'
                  }`}>
                  My Profile
                </button>
                <button 
                  onClick={() => handleAutofill('agent')} 
                  className={`flex-1 min-w-[120px] py-2.5 px-3 text-[11px] font-bold border rounded-lg transition-colors shadow-sm cursor-pointer ${
                    selectedPerspective === 'agent'
                      ? 'border-slate-400 bg-slate-200 text-slate-900 dark:border-slate-500 dark:bg-slate-700 dark:text-white'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}>
                  Listing Agent
                </button>
                <button 
                  onClick={() => handleAutofill('owner')} 
                  className={`flex-1 min-w-[120px] py-2.5 px-3 text-[11px] font-bold border rounded-lg transition-colors shadow-sm cursor-pointer ${
                    selectedPerspective === 'owner'
                      ? 'border-slate-400 bg-slate-200 text-slate-900 dark:border-slate-500 dark:bg-slate-700 dark:text-white'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}>
                  Listing Owner
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField label="AGENT NAME" value={formData.agentName} onChange={(val) => handleInputChange('agentName', val)} />
              <InputField label="PHONE" value={formData.agentPhone} onChange={(val) => handleInputChange('agentPhone', val)} />
              <InputField label="EMAIL" value={formData.agentEmail} onChange={(val) => handleInputChange('agentEmail', val)} />
              <InputField label="COMPANY NAME" value={formData.companyName} onChange={(val) => handleInputChange('companyName', val)} />
              <div className="md:col-span-2">
                <InputField label="WEBSITE" value={formData.website} onChange={(val) => handleInputChange('website', val)} />
              </div>
            </div>
          </div>
        );
      case 'Options':
        return (
          <div className="space-y-6 animate-fade-in max-h-[300px] overflow-y-auto no-scrollbar pr-1">
            <div>
              <label className="block text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-3 ml-1">BROCHURE THEME</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {themes.map((theme) => (
                  <button 
                    key={theme.name}
                    onClick={() => setSelectedTheme(theme.name)}
                    className={`p-3 rounded-xl border transition-all text-left relative overflow-hidden group cursor-pointer
                      ${selectedTheme === theme.name 
                        ? 'border-amber-500 bg-amber-50/10 dark:bg-amber-950/10' 
                        : 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900'
                      }`}
                  >
                    <div className="flex gap-1 mb-2">
                      {theme.colors.map((c, idx) => (
                        <div key={idx} className="w-5 h-5 rounded shadow-inner" style={{ backgroundColor: c }} />
                      ))}
                    </div>
                    <div className="font-bold text-[13px] text-slate-800 dark:text-white mb-0.5">{theme.name}</div>
                    <div className="text-[9px] text-slate-400 dark:text-slate-550 leading-tight">{theme.desc}</div>
                    {selectedTheme === theme.name && (
                      <div className="absolute top-2 right-2 text-amber-500">
                        <CheckCircle2 size={14} />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-3 ml-1">INCLUDE SECTIONS</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {sections.map((section) => (
                  <label key={section.id} className="flex items-center gap-2 p-2 bg-white dark:bg-slate-900 border border-slate-50 dark:border-slate-800 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
                    <input type="checkbox" defaultChecked className="w-3.5 h-3.5 rounded border-slate-200 text-amber-500 focus:ring-amber-500" />
                    <section.icon size={13} className="text-slate-400" />
                    <span className="text-[12px] font-bold text-slate-700 dark:text-slate-200">{section.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const coverPhoto = toImageUrl(resolvedData.image) || toImageUrl(resolvedData.images?.[0]) || toImageUrl(resolvedData.photos?.[0]) || toImageUrl(resolvedData.media?.coverImage) || "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=400";

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[20000] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px] animate-fade-in"
        onClick={onClose}
      />
      
      {/* Modal Container */}
      <div className="relative bg-white dark:bg-[#0f172a] w-full max-w-[850px] max-h-[88vh] overflow-hidden rounded-3xl shadow-2xl flex flex-row animate-pop-in border border-slate-100 dark:border-slate-800">
        
        {/* ── LIVE INTERACTIVE PREVIEW PANEL (LEFT) ── */}
        <div className="hidden lg:flex w-[260px] bg-[#fdfbf6] dark:bg-slate-900/80 border-r border-[#ece7d9] dark:border-slate-800 p-6 flex-col justify-between overflow-y-auto no-scrollbar flex-shrink-0">
          <div>
            <div className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-4">LIVE PREVIEW</div>
            
            {/* Cover Miniature */}
            <div 
              className="rounded-2xl overflow-hidden shadow-md border border-[#ece7d9] dark:border-slate-800 flex flex-col h-[280px] relative text-white"
              style={{ 
                backgroundColor: selectedTheme === 'Midnight Luxury' ? '#0f172a' : (selectedTheme === 'Royal Gold' ? '#1c1917' : '#ffffff'),
                color: selectedTheme === 'Ivory Elegance' ? '#0f172a' : '#ffffff'
              }}
            >
              <div className="h-[45%] relative overflow-hidden bg-slate-100 dark:bg-slate-850">
                <img 
                  src={coverPhoto} 
                  className="w-full h-full object-cover" 
                  alt="Preview cover" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              </div>
              
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div className="text-center">
                  <span className="text-[7px] font-bold tracking-[0.3em] text-[#ccab59] uppercase block mb-1">Investment Dossier</span>
                  <h4 className="text-[14px] font-serif font-black leading-tight truncate">{resolvedData.title || "Property Listing"}</h4>
                  <span className="text-[8px] font-bold opacity-80 block truncate">by {resolvedData.developer || "Exclusive Broker"}</span>
                </div>
                
                <div className="border-t border-[#ece7d9]/20 dark:border-slate-700/30 pt-2 flex items-center justify-between text-[8px] font-black opacity-80 uppercase tracking-wide">
                  <span>{formData.bedrooms ? `${formData.bedrooms} BR` : '—'}</span>
                  <span>{formData.size ? `${Number(formData.size).toLocaleString()} sqft` : '—'}</span>
                  <span className="text-[#ccab59]">{sellingPrice ? `AED ${(sellingPrice/1000000).toFixed(2)}M` : '—'}</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Miniature Agent Card */}
          <div className="bg-white dark:bg-slate-900 border border-[#ece7d9] dark:border-slate-800 p-3 rounded-xl shadow-sm mt-4 flex items-center gap-2">
            <div className="truncate">
              <span className="text-[11px] font-black text-slate-800 dark:text-white block leading-tight truncate capitalize">{formData.agentName}</span>
            </div>
          </div>
        </div>

        {/* ── CONFIGURATION PANEL (RIGHT) ── */}
        <div className="flex-1 flex flex-col overflow-hidden bg-white dark:bg-[#0f172a]">
          {/* Header */}
          <div className="p-6 pb-4 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div>
                <h2 className="text-[16px] font-black text-slate-900 dark:text-white leading-tight">Generate Investment Brochure</h2>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[11px] font-black text-amber-600 truncate max-w-[150px]">{resolvedData.title || "Salva"}</span>
                  <span className="w-1 h-1 rounded-full bg-slate-200 dark:bg-slate-700" />
                  <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest truncate max-w-[150px]">{resolvedData.developer || "Emaar"}</span>
                </div>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              <X size={18} className="text-gray-400" />
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="px-6 mt-4">
            <div className="flex items-center gap-1 p-1 bg-[#fdfbf6] dark:bg-slate-900/50 rounded-xl border border-[#ece7d9] dark:border-slate-800 w-full sm:w-fit overflow-x-auto no-scrollbar">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-[11px] font-black transition-all whitespace-nowrap cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-white dark:bg-slate-800 text-amber-600 shadow-sm border border-[#ece7d9]/80 dark:border-slate-700'
                      : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-400'
                  }`}
                >
                  <tab.icon size={13} />
                  {tab.id}
                </button>
              ))}
            </div>
          </div>

          {/* Form Scrollable Area */}
          <div className="flex-1 overflow-y-auto px-6 py-5 no-scrollbar">
             {renderTabContent()}
          </div>

          {/* Footer Actions */}
          <div className="p-6 pt-4 border-t border-gray-100 dark:border-slate-800 bg-[#fdfbf6]/30 dark:bg-transparent">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
              <MainActionButton 
                label="Premium Brochure" 
                desc="4-page luxury" 
                icon={Zap} 
                variant="solid" 
                onClick={() => handleGenerate('premium')}
              />
              <MainActionButton 
                label="Comprehensive" 
                desc="8+ page dossier" 
                icon={BookOpen} 
                variant="outline" 
                onClick={() => handleGenerate('comprehensive')}
              />
              <MainActionButton 
                label="One-Page Summary" 
                desc="1-page brief" 
                icon={FileText} 
                variant="light" 
                onClick={() => addToast("One-Page Summary is coming soon!", "info")}
                disabled={true}
                badge="Coming Soon"
              />
            </div>
            <p className="text-center text-[8px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-[0.15em] opacity-80">
              Interactive AI PDF Generation · Version 4.2 Release
            </p>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

// Helper Sub-Components
const InputField = ({ label, value, type = "text", placeholder, onChange, step }) => (
  <div>
    <label className="block text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1.5 ml-1">{label}</label>
    <input 
      type={type} 
      value={value}
      step={step}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-2.5 rounded-lg text-[12px] font-medium focus:outline-none focus:ring-1 focus:ring-amber-500 dark:text-white"
    />
  </div>
);

const SummaryItem = ({ label, value, color, isBold }) => (
  <div>
    <div className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-0.5">{label}</div>
    <div className={`text-[13px] ${isBold ? 'font-black' : 'font-bold'} ${color}`}>{value}</div>
  </div>
);

const MainActionButton = ({ label, desc, icon: Icon, variant, onClick, disabled, badge }) => {
  const styles = {
    solid: "bg-[#ccab59] text-white hover:bg-[#b0934c] shadow-lg shadow-amber-600/10 cursor-pointer",
    outline: "bg-white dark:bg-slate-900 text-amber-600 border-2 border-amber-500/50 hover:bg-amber-50 dark:hover:bg-slate-800 cursor-pointer",
    light: "bg-[#fdfaf3] dark:bg-slate-900 text-amber-700 dark:text-amber-500 border border-amber-200/50 dark:border-slate-800 hover:bg-amber-100/50 cursor-pointer"
  };
  
  return (
    <button 
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={`relative flex flex-col items-center justify-center py-2 rounded-2xl transition-all h-20 w-full ${styles[variant]} ${disabled ? 'opacity-60 !cursor-not-allowed hover:bg-[#fdfaf3] dark:hover:bg-slate-900 grayscale-[20%]' : ''}`}
    >
      {badge && (
        <span className="absolute -top-2 right-2 bg-amber-500 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest shadow-sm">
          {badge}
        </span>
      )}
      <div className="flex items-center gap-1.5 mb-0.5">
        <Icon size={15} className={variant === 'solid' ? 'text-amber-200' : 'text-amber-500'} />
        <span className="text-[13px] font-black tracking-tight">{label}</span>
      </div>
      <span className={`text-[9px] font-bold uppercase tracking-wide opacity-75`}>{desc}</span>
    </button>
  );
};

export default GenerateBrochureModal;
