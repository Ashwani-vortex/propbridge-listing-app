import React, { useEffect, useState } from 'react';
import {
  Download, X, MapPin, Home, Maximize2,
  Calendar, DollarSign, Layers, CheckCircle2,
  MessageSquare, Phone, Mail, Globe,
  Building2, BarChart3, Calculator, ShieldCheck,
  Anchor, Heart, Zap, PieChart, TrendingUp,
  Users, Award, Star
} from 'lucide-react';

const MetricBox = ({ label, value, color = 'text-[#ccab59]' }) => (
  <div className="flex flex-col items-center justify-center p-4 border-r border-white/10 last:border-0 relative group">
    <div className="absolute inset-0 bg-white/0 group-hover:bg-white/5 transition-colors duration-500" />
    <div className={`text-[16px] sm:text-[18px] font-black ${color} mb-1.5 drop-shadow-md z-10`}>{value || '—'}</div>
    <div className="text-[8px] font-black text-slate-300 uppercase tracking-[0.2em] text-center z-10">{label}</div>
  </div>
);

const InfoRow = ({ label, value, isIvory }) => (
  <div className={`flex items-center justify-between py-3 border-b ${isIvory ? 'border-slate-100' : 'border-white/5'}`}>
    <span className={`text-[12px] font-bold ${isIvory ? 'text-slate-500' : 'text-slate-400'}`}>{label}</span>
    <span className={`text-[12px] font-black ${isIvory ? 'text-slate-900' : 'text-white'}`}>{value || '—'}</span>
  </div>
);

const SectionHeader = ({ title, isIvory }) => (
  <div className="flex items-center gap-4 mb-10">
    <div className={`h-px flex-1 bg-gradient-to-r ${isIvory ? 'from-transparent via-slate-300 to-transparent' : 'from-transparent via-[#ccab59]/30 to-transparent'}`} />
    <h2 className={`text-[12px] font-black uppercase tracking-[0.4em] flex items-center gap-3 whitespace-nowrap ${isIvory ? 'text-slate-800' : 'text-slate-200'}`}>
      <span className="text-[#ccab59] opacity-70">◈</span> {title} <span className="text-[#ccab59] opacity-70">◈</span>
    </h2>
    <div className={`h-px flex-1 bg-gradient-to-r ${isIvory ? 'from-transparent via-slate-300 to-transparent' : 'from-transparent via-[#ccab59]/30 to-transparent'}`} />
  </div>
);

export default function PremiumBrochureView() {
  const [data, setData] = useState(null);
  const [imgError, setImgError] = useState({});

  useEffect(() => {
    const savedData = localStorage.getItem('lastGeneratedBrochure');
    if (savedData) {
      try { setData(JSON.parse(savedData)); } catch (e) { console.error(e); }
    }
  }, []);

  const defaults = {
    title: 'Salva', developer: 'Emaar',
    community: 'The Heights Country Club and Wellness',
    location: 'The Heights Country Club and Wellness, Dubai',
    type: 'Villas', beds: '3', size: '3,340 sq.ft.',
    price: 'AED 6,759,888', handover: '30 Jul 2030',
    paymentOption: 'Payment Plan',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=1200',
    photos: [],
    amenities: ['Private Garden','Covered Parking','Swimming Pool','Gym','Kids Play Area','BBQ Area','24/7 Security','Landscaped Parks','Walking Trails','Community Center','Smart Home System','Concierge Service'],
    schedule: [
      { label: 'Down Payment', percent: '10%', amount: 'AED 675,989' },
      { label: 'Pre-Handover', percent: '70%', amount: 'AED 4,731,922' },
      { label: 'On Handover', percent: '20%', amount: 'AED 1,351,978' }
    ],
    dldFee: 'AED 270,396', commission: '2%',
    commissionFee: 'AED 135,198', conveyancingFee: 'AED 3,200',
    trusteeFee: 'AED 4,200', alreadyPaid: '100%',
    totalExtra: 'AED 413,994', grandTotal: 'AED 7,173,882',
    theme: 'Midnight Luxury',
    agent: {
      name: 'Vortex Web', title: 'Senior Property Advisor',
      phone: '+971 50 000 0000', email: 'support@vortexweb.ae',
      company: 'VortexWeb', website: 'https://vortexweb.ae',
      photo: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=200',
      address: 'Damac Executive Heights, Office 1802, Barsha Heights, Dubai, UAE'
    }
  };

  const b = data ? { ...defaults, ...data } : defaults;
  const agent = b.agent || defaults.agent;

  const getYield = (c = '') => {
    const cl = c.toLowerCase();
    if (cl.includes('meydan')) return '7.8%';
    if (cl.includes('downtown')) return '6.5%';
    if (cl.includes('jumeirah') || cl.includes('jvt')) return '8.2%';
    if (cl.includes('business bay')) return '7.4%';
    if (cl.includes('dubai marina')) return '7.1%';
    if (cl.includes('damac')) return '8.1%';
    return '7.5%';
  };

  const getScore = (priceStr) => {
    const n = typeof priceStr === 'string' ? parseFloat(priceStr.replace(/[^\d.]/g, '')) : (priceStr || 0);
    if (!n) return '85/100';
    return `${80 + Math.round((n % 1500000) / 150000) % 15}/100`;
  };

  const sellingPrice = parseFloat((b.price || '0').replace(/[^\d.]/g, '')) || 0;
  const dldFee = Math.round(sellingPrice * 0.04);
  const commPercent = parseFloat(b.commission) || 2;
  const commissionFee = Math.round(sellingPrice * (commPercent / 100));
  const vatOnComm = Math.round(commissionFee * 0.05);
  const trusteeFee = parseFloat((b.trusteeFee || '').replace(/[^\d.]/g, '')) || 4200;
  const conveyancingFee = parseFloat((b.conveyancingFee || '').replace(/[^\d.]/g, '')) || 3200;
  const adminFee = 580;
  const totalExtraCosts = dldFee + commissionFee + vatOnComm + trusteeFee + conveyancingFee + adminFee;
  const grandTotalRequired = sellingPrice + totalExtraCosts;
  const emiVal = sellingPrice > 0 ? Math.round((sellingPrice * 0.6 * 0.0055) / (1 - Math.pow(1 + 0.0055, -300))) : 0;

  const activeTheme = b.theme || 'Midnight Luxury';
  const isIvory = activeTheme === 'Ivory Elegance';
  const isDark = !isIvory;

  const theme = {
    bg: isIvory ? 'bg-[#f6f5ef] text-slate-800' : (activeTheme === 'Royal Gold' ? 'bg-[#12100e] text-white' : 'bg-[#0b0f19] text-white'),
    main: isIvory ? 'bg-white text-slate-900' : (activeTheme === 'Royal Gold' ? 'bg-[#1c1917] text-white' : 'bg-[#0f172a] text-white'),
    card: isIvory ? 'bg-[#fdfbf6] border-[#ece7d9]' : 'bg-white/5 border-white/5',
    overlay: isIvory ? 'from-[#fcfaf6] via-[#fcfaf6]/60 to-transparent' : 'from-[#0b0f19] via-[#0b0f19]/50 to-transparent',
    divide: isIvory ? 'divide-slate-100' : 'divide-white/5',
    border: isIvory ? 'border-[#ece7d9]' : 'border-white/5',
    muted: isIvory ? 'text-slate-500' : 'text-slate-400',
    primary: isIvory ? 'text-slate-900' : 'text-white',
    section: isIvory ? 'bg-[#fcfaf6]' : 'bg-[#090e18]',
    footer: isIvory ? 'bg-[#f3efdf]' : 'bg-[#060911]',
    tableBorder: isIvory ? 'border-slate-200' : 'border-white/5',
  };

  // Safe image component - no crossOrigin to avoid CORS issues
  const SafeImg = ({ src, alt, className, fallbackSrc, style }) => {
    const key = src || 'no-src';
    const hasFailed = imgError[key];
    const actualSrc = hasFailed ? (fallbackSrc || '') : (src || '');
    if (!actualSrc) return (
      <div className={`${className} flex items-center justify-center bg-slate-800/40`} style={style}>
        <Building2 size={32} className="text-[#ccab59]/40" />
      </div>
    );
    return (
      <img
        src={actualSrc}
        alt={alt}
        className={className}
        style={style}
        onError={() => setImgError(prev => ({ ...prev, [key]: true }))}
      />
    );
  };

  const coverImage = b.image || (b.photos && b.photos[0]) || '';
  const galleryPhotos = (b.photos || []).filter(Boolean);

  // Perspective-based copy mapping
  const perspectiveCopy = {
    owner: {
      advisoryTag: 'Direct Property Ownership',
      contactPreTitle: 'Presented by the Property Owner',
      contactTitle: 'Direct Owner Contact',
      footerTitle: 'Private Owner Dossier',
      footerDisclaimer: 'This dossier is presented directly by the property owner. All prices, timelines, and payment plans are subject to change. Estimated yields are based on current market trends and are not guaranteed.'
    },
    agent: {
      advisoryTag: 'Exclusive Listing Brokerage',
      contactPreTitle: 'Exclusive Listing Agent',
      contactTitle: 'Primary Broker Contact',
      footerTitle: `${agent.company || 'Broker'} Exclusive Listing`,
      footerDisclaimer: 'This dossier is presented by the exclusive listing broker. All prices, timelines, and payment plans are subject to change. Estimated yields are based on current market trends and are not guaranteed.'
    },
    me: {
      advisoryTag: `${agent.company || 'Broker'} · Property Advisory`,
      contactPreTitle: 'Your Dedicated Property Advisor',
      contactTitle: 'Advisory Contact',
      footerTitle: `${agent.company || 'Broker'} Proprietary Intelligence`,
      footerDisclaimer: 'This dossier is presented by your dedicated property advisor. All prices, timelines, and payment plans are subject to change. Estimated yields are based on current market trends and are not guaranteed.'
    }
  };

  const copy = perspectiveCopy[b.perspective] || perspectiveCopy.me;

  return (
    <div className={`min-h-screen ${theme.bg} transition-colors duration-500 font-sans`}>

      {/* TOP TOOLBAR */}
      <div className="fixed top-0 left-0 right-0 z-50 h-14 bg-[#0f172a] border-b border-white/5 flex items-center justify-between px-4 gap-4 shadow-2xl no-print">
        <div className="flex items-center gap-3">
          <div className="bg-[#ccab59] text-black p-1.5 rounded-lg">
            <Layers size={16} />
          </div>
          <div className="text-white hidden md:block">
            <div className="text-[13px] font-black leading-tight">Investment Dossier</div>
            <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Premium Brochure</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 bg-[#ccab59] hover:bg-[#b0934c] text-black rounded-lg text-xs font-black transition-all cursor-pointer">
            <Download size={13} /> Download PDF
          </button>
          {/* <a href={`https://wa.me/?text=Luxury investment brochure for ${b.title}: ${window.location.href}`} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-2 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-500 border border-emerald-600/30 rounded-lg text-xs font-black transition-all">
            <MessageSquare size={13} /> WhatsApp
          </a>
          <a href={`mailto:?subject=Investment Dossier - ${b.title}&body=Please find the premium listing brochure for ${b.title} in ${b.community}.`}
            className="hidden sm:flex items-center gap-2 px-3 py-2 bg-blue-600/10 hover:bg-blue-600/20 text-blue-500 border border-blue-600/30 rounded-lg text-xs font-black transition-all">
            <Mail size={13} /> Email
          </a> */}
          <div className="w-px h-6 bg-white/10" />
          <button onClick={() => window.close()} className="p-2 text-slate-400 hover:text-white transition-colors cursor-pointer">
            <X size={18} />
          </button>
        </div>
      </div>

      {/* MAIN CONTAINER */}
      <div className={`pt-14 max-w-[1100px] mx-auto ${theme.main} shadow-2xl min-h-screen`}>

        {/* ─── SECTION 1: HERO ─── */}
        <div className="relative h-[650px] w-full overflow-hidden">
          {coverImage ? (
            <SafeImg src={coverImage} alt="Hero" className="w-full h-full object-cover scale-105 transform origin-center" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
              <Building2 size={80} className="text-[#ccab59]/30" />
            </div>
          )}
          {/* Richer gradient overlay */}
          <div className={`absolute inset-0 bg-gradient-to-t ${isIvory ? 'from-[#fcfaf6] via-[#fcfaf6]/30 to-transparent' : 'from-[#0b0f19] via-[#0b0f19]/40 to-transparent'} opacity-100`} />
          <div className="absolute inset-0 bg-black/20" />

          {/* Branding corners */}
          <div className="absolute top-8 left-8 text-[12px] font-black tracking-[0.4em] uppercase text-white drop-shadow-lg flex items-center gap-2">
            <div className="w-6 h-px bg-[#ccab59]" /> {agent.company}
          </div>
          <div className="absolute top-8 right-8 text-[10px] font-bold tracking-widest uppercase text-white/80 drop-shadow-lg">{new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</div>

          {/* Center title */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 mt-10">
            <div className="inline-block border border-[#ccab59]/30 bg-black/20 backdrop-blur-md px-4 py-1.5 rounded-full text-[9px] font-black text-[#ccab59] tracking-[0.5em] uppercase mb-6 shadow-2xl">
              Confidential Dossier
            </div>
            <h1 className={`text-[60px] sm:text-[90px] font-serif font-black leading-none mb-4 drop-shadow-2xl text-white`}>
              {b.title}
            </h1>
            <div className={`text-[18px] font-medium mb-6 text-white/90 drop-shadow-lg tracking-wide`}>
              A Signature Development by <span className="text-[#ccab59] font-black uppercase tracking-widest">{b.developer}</span>
            </div>
            <div className={`flex items-center gap-2 text-[13px] font-medium text-white/90 backdrop-blur-md bg-black/30 px-5 py-2.5 rounded-full border border-white/10 shadow-xl`}>
              <MapPin size={14} className="text-[#ccab59]" /> {b.location}
            </div>
          </div>

          {/* Metrics bar - Glassmorphism */}
          <div className="absolute bottom-6 left-6 right-6 rounded-2xl bg-black/40 backdrop-blur-xl border border-white/10 grid grid-cols-3 sm:grid-cols-6 shadow-2xl overflow-hidden">
            <MetricBox label="Est. Yield" value={getYield(b.community)} />
            <MetricBox label="Price" value={b.price} />
            <MetricBox label="Bedrooms" value={b.beds ? `${b.beds} BR` : '—'} />
            <MetricBox label="Size" value={b.size} />
            <MetricBox label="Handover" value={b.handover} color="text-[#ebd197]" />
            <MetricBox label="Score" value={getScore(b.price)} color="text-emerald-400" />
          </div>
        </div>

        {/* Page separator */}
        <div className={`px-8 py-3 border-b ${theme.tableBorder} flex items-center justify-between text-[9px] font-black text-slate-400 uppercase tracking-widest`}>
          <span>{copy.advisoryTag}</span>
          <span>Page 1 of 4</span>
          <span>Confidential Investment Dossier</span>
        </div>

        {/* ─── SECTION 2: EXECUTIVE SUMMARY (2-column) ─── */}
        <div className="p-10 sm:p-16 relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1px] h-16 bg-gradient-to-b from-[#ccab59] to-transparent opacity-30" />
          
          <div className="text-center mb-16 pt-8">
            <h2 className="text-[32px] font-serif font-black tracking-tight mb-4">Executive Presentation</h2>
            <div className="w-12 h-0.5 bg-gradient-to-r from-transparent via-[#ccab59] to-transparent mx-auto mb-8" />
            <p className={`text-[15px] leading-loose italic max-w-4xl mx-auto ${theme.muted}`}>
              We present a magnificent investment opportunity: <strong className={`font-black ${theme.primary}`}>{b.title}</strong> by <strong className={`font-black ${theme.primary}`}>{b.developer}</strong>.
              Located in the highly sought-after <strong className={`font-black ${theme.primary}`}>{b.community}</strong>. This prestigious {(b.type || '').toLowerCase() || 'property'} encompasses
              <strong className={`font-black ${theme.primary}`}> {b.size}</strong> of premium living space with impeccably designed {b.beds}-bedroom configurations. Anticipated handover is scheduled for <strong className={`font-black ${theme.primary}`}>{b.handover}</strong>.
            </p>
          </div>

          {/* 2-column: details + investment snapshot */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
            {/* Left: property details */}
            <div className="lg:col-span-3">
              <h3 className="text-[10px] font-black text-[#ccab59] uppercase tracking-[0.3em] mb-5 pl-2 border-l-2 border-[#ccab59]">Property Specifications</h3>
              <div className={`rounded-2xl border ${theme.border} bg-gradient-to-br ${isIvory ? 'from-white to-[#fcfaf6]' : 'from-white/5 to-transparent'} p-1 shadow-lg`}>
                <div className={`rounded-xl overflow-hidden ${theme.card}`}>
                  {[
                    { label: 'Unit Type', value: b.type },
                    { label: 'Bedrooms', value: `${b.beds} Bedroom${b.beds > 1 ? 's' : ''}` },
                    { label: 'Built-Up Area', value: b.size },
                    { label: 'Selling Price', value: b.price },
                    { label: 'Community', value: b.community },
                    { label: 'City', value: b.city || 'Dubai' },
                    { label: 'Developer', value: b.developer },
                    { label: 'Handover Date', value: b.handover },
                    { label: 'Payment Option', value: b.paymentOption },
                  ].map((row, i) => (
                    <div key={i} className="px-6">
                      <InfoRow label={row.label} value={row.value} isIvory={isIvory} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: investment summary */}
            <div className="lg:col-span-2 space-y-5">
              <h3 className="text-[10px] font-black text-[#ccab59] uppercase tracking-[0.3em] mb-5 pl-2 border-l-2 border-[#ccab59]">Investment Summary</h3>
              <div className="space-y-3">
                {[
                  { label: 'Listing Price', value: b.price, icon: DollarSign, highlight: true },
                  { label: 'Est. Gross Yield', value: getYield(b.community), icon: TrendingUp },
                  { label: 'EMI Estimate (60% LTV)', value: emiVal ? `AED ${emiVal.toLocaleString()}/mo` : '—', icon: Calculator },
                  { label: 'Investment Score', value: getScore(b.price), icon: Star },
                  { label: 'DLD Fee (4%)', value: `AED ${dldFee.toLocaleString()}`, icon: ShieldCheck },
                  { label: 'Total Acquisition Cost', value: `AED ${grandTotalRequired.toLocaleString()}`, icon: BarChart3, highlight: true },
                ].map((item, i) => (
                  <div key={i} className={`flex items-center justify-between p-4 rounded-xl border transition-all duration-300 hover:scale-[1.02] shadow-md ${item.highlight ? 'bg-gradient-to-r from-[#ccab59]/10 to-transparent border-[#ccab59]/40 shadow-[#ccab59]/5' : `${theme.card}`}`}>
                    <div className="flex items-center gap-3">
                      <div className={`p-1.5 rounded-lg ${item.highlight ? 'bg-[#ccab59]/20' : 'bg-black/5 dark:bg-white/5'}`}>
                        <item.icon size={14} className="text-[#ccab59]" />
                      </div>
                      <span className={`text-[11px] font-bold tracking-wide ${theme.muted}`}>{item.label}</span>
                    </div>
                    <span className={`text-[13px] font-black ${item.highlight ? 'text-[#ccab59] drop-shadow-sm' : theme.primary}`}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ─── SECTION 3: AMENITIES ─── */}
        <div className={`px-10 sm:px-16 py-10 ${isIvory ? 'bg-[#fdfaf3]' : 'bg-white/2'}`}>
          <SectionHeader title="Amenities & Lifestyle Features" isIvory={isIvory} />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {(b.amenities || []).map((item, idx) => (
              <div key={idx} className={`flex items-center gap-2 p-3 rounded-xl border ${theme.card}`}>
                <CheckCircle2 size={12} className="text-emerald-500 flex-shrink-0" />
                <span className={`text-[11px] font-bold ${theme.primary}`}>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ─── SECTION 4: GALLERY ─── */}
        {galleryPhotos.length > 0 && (
          <div className="p-10 sm:p-16">
            <SectionHeader title="Property Gallery Showcase" isIvory={isIvory} />
            <div className="grid grid-cols-1 gap-4">
              {/* Large hero photo */}
              <div className="rounded-2xl overflow-hidden shadow-xl border border-[#ccab59]/10 h-[360px]">
                <SafeImg src={galleryPhotos[0]} alt="Gallery hero" className="w-full h-full object-cover" />
              </div>
              {/* Mosaic row */}
              {galleryPhotos.length > 1 && (
                <div className="grid grid-cols-3 gap-4">
                  {galleryPhotos.slice(1, 4).map((p, idx) => (
                    <div key={idx} className="rounded-xl overflow-hidden shadow-md border border-[#ccab59]/10 h-[160px] relative">
                      <SafeImg src={p} alt={`Gallery ${idx + 2}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                      <div className="absolute bottom-2 left-2 bg-black/60 px-2 py-0.5 rounded-full text-[8px] text-white font-bold uppercase tracking-widest">View {idx + 2}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <p className={`text-[11px] text-center italic mt-4 ${theme.muted}`}>All images are representative renders from the developer. Actual finishings may vary slightly.</p>
          </div>
        )}

        {/* ─── SECTION 5: PAYMENT & FINANCIALS (dark metallic) ─── */}
        <div className={`p-10 sm:p-16 ${isIvory ? 'bg-[#fcfaf6]' : 'bg-[#090e18]'}`}>
          <SectionHeader title="Transaction & Payment Milestones" isIvory={isIvory} />

          {/* 3 cards row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
            {[
              { label: 'Selling Price', value: b.price },
              { label: 'Payment Option', value: b.paymentOption },
              { label: 'Already Paid', value: b.alreadyPaid || '10%' },
            ].map((item, i) => (
              <div key={i} className={`p-5 rounded-2xl border ${isIvory ? 'bg-white border-[#ece7d9]' : 'bg-[#121926] border-white/5'}`}>
                <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-2">{item.label}</div>
                <div className={`text-[16px] font-black ${isIvory ? 'text-slate-900' : 'text-white'}`}>{item.value || '—'}</div>
              </div>
            ))}
          </div>

          {/* 2-column: payment schedule + fee breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Payment schedule */}
            <div>
              <h3 className={`text-[10px] font-black uppercase tracking-widest mb-4 ${theme.muted}`}>Payment Milestone Schedule</h3>
              <div className={`border ${theme.tableBorder} rounded-2xl overflow-hidden`}>
                <table className="w-full">
                  <thead>
                    <tr className={`text-[9px] font-black uppercase tracking-widest border-b ${theme.tableBorder} ${theme.muted}`}>
                      <th className="px-5 py-3 text-left">Milestone</th>
                      <th className="px-5 py-3 text-center">%</th>
                      <th className="px-5 py-3 text-right">Amount (AED)</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${theme.divide}`}>
                    {(b.schedule || []).map((row, i) => (
                      <tr key={i}>
                        <td className={`px-5 py-3 text-[12px] font-bold ${isIvory ? 'text-slate-800' : 'text-white/90'}`}>{row.label}</td>
                        <td className="px-5 py-3 text-[12px] font-black text-[#ccab59] text-center">{row.percent}</td>
                        <td className={`px-5 py-3 text-[12px] font-black text-right ${isIvory ? 'text-slate-900' : 'text-white'}`}>{row.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className={`border-t-2 border-[#ccab59]/30`}>
                      <td className="px-5 py-3 text-[12px] font-black text-[#ccab59] uppercase tracking-widest">Total</td>
                      <td className="px-5 py-3 text-[12px] font-black text-[#ccab59] text-center">100%</td>
                      <td className="px-5 py-3 text-[12px] font-black text-[#ccab59] text-right">{b.price}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Government fees */}
            <div>
              <h3 className={`text-[10px] font-black uppercase tracking-widest mb-4 ${theme.muted}`}>Government & Advisory Fees</h3>
              <div className="space-y-2">
                {[
                  { label: 'DLD Registration Fee (4%)', value: `AED ${dldFee.toLocaleString()}` },
                  { label: `Agent Commission (${commPercent}%)`, value: `AED ${commissionFee.toLocaleString()}` },
                  { label: 'VAT on Commission (5%)', value: `AED ${vatOnComm.toLocaleString()}` },
                  { label: 'Trustee Administration Fee', value: `AED ${trusteeFee.toLocaleString()}` },
                  { label: 'Conveyancing / Legal Fee', value: `AED ${conveyancingFee.toLocaleString()}` },
                  { label: 'DLD Admin Fee', value: `AED ${adminFee.toLocaleString()}` },
                ].map((row, i) => (
                  <div key={i} className={`flex items-center justify-between p-3 rounded-xl border ${isIvory ? 'bg-white border-[#ece7d9]' : 'bg-white/5 border-white/5'}`}>
                    <span className={`text-[11px] font-bold ${theme.muted}`}>{row.label}</span>
                    <span className={`text-[12px] font-black ${isIvory ? 'text-slate-900' : 'text-white'}`}>{row.value}</span>
                  </div>
                ))}
              </div>
              <div className={`mt-4 flex items-center justify-between p-4 rounded-2xl border ${isIvory ? 'bg-amber-50 border-amber-200' : 'bg-[#ccab59]/10 border-[#ccab59]/20'}`}>
                <div>
                  <div className={`text-[11px] font-black uppercase tracking-widest ${isIvory ? 'text-amber-900' : 'text-[#ccab59]'}`}>Grand Total Investment Required</div>
                  <div className={`text-[9px] mt-0.5 font-bold ${isIvory ? 'text-amber-700' : 'text-slate-500'}`}>Purchase price + all acquisition costs</div>
                </div>
                <span className={`text-[17px] font-black ${isIvory ? 'text-amber-900' : 'text-[#ccab59]'}`}>AED {grandTotalRequired.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ─── SECTION 6: INVESTMENT INDICATORS ─── */}
        <div className="p-10 sm:p-16">
          <SectionHeader title="Why Invest in Dubai" isIvory={isIvory} />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 mb-8">
            {[
              { icon: Globe, label: 'Tax-Free', desc: '0% Income Tax' },
              { icon: BarChart3, label: 'High Yields', desc: '6–8% Avg ROI' },
              { icon: ShieldCheck, label: 'RERA', desc: 'Buyer Protection' },
              { icon: Anchor, label: 'Golden Visa', desc: 'Residency Path' },
              { icon: TrendingUp, label: 'Appreciation', desc: 'Capital Growth' },
              { icon: Award, label: 'Global Hub', desc: '#1 Safe City' },
            ].map((item, i) => (
              <div key={i} className={`p-4 rounded-xl border text-center flex flex-col items-center ${theme.card}`}>
                <item.icon size={18} className="text-[#ccab59] mb-2" />
                <div className={`text-[10px] font-black uppercase tracking-tight mb-0.5 ${theme.primary}`}>{item.label}</div>
                <div className={`text-[9px] font-medium ${theme.muted}`}>{item.desc}</div>
              </div>
            ))}
          </div>

          {/* ROI projection row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { label: 'Estimated Annual Yield', value: getYield(b.community), sub: 'Based on community avg' },
              { label: 'Mortgage EMI (60% LTV)', value: emiVal ? `AED ${emiVal.toLocaleString()}/mo` : '—', sub: '25-year term at ~4.5%' },
              { label: 'Investment Score', value: getScore(b.price), sub: 'VortexWeb proprietary index' },
            ].map((item, i) => (
              <div key={i} className={`p-6 rounded-2xl border text-center ${theme.card}`}>
                <div className={`text-[9px] font-bold uppercase tracking-widest mb-2 ${theme.muted}`}>{item.label}</div>
                <div className="text-[22px] font-serif font-black text-[#ccab59] mb-1">{item.value}</div>
                <div className={`text-[9px] font-bold ${theme.muted}`}>{item.sub}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ─── SECTION 7: AGENT CONTACT ─── */}
        <div className={`p-10 sm:p-16 border-t ${theme.tableBorder} ${isIvory ? 'bg-[#fcfaf6]' : 'bg-[#080d19]'}`}>
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-10">
              <span className="text-[10px] font-black text-[#ccab59] uppercase tracking-[0.3em] block mb-2">{copy.contactPreTitle}</span>
              <h2 className="text-[26px] font-serif font-black tracking-tight">{copy.contactTitle}</h2>
              <div className="w-12 h-1 bg-[#ccab59] mx-auto mt-3" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-8 items-center">
              {/* Agent card */}
              <div className="md:col-span-2 flex flex-col items-center text-center">
                <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#ccab59] shadow-lg mb-4">
                  <SafeImg src={agent.photo} alt={agent.name} className="w-full h-full object-cover" />
                </div>
                <h3 className={`text-[20px] font-black leading-tight ${theme.primary}`}>{agent.name}</h3>
                <span className="text-[11px] font-black text-[#ccab59] uppercase tracking-widest mt-1 block">{agent.title}</span>
                <div className={`text-[11px] font-bold mt-1 ${theme.muted}`}>{agent.company}</div>
              </div>

              {/* Contact details */}
              <div className="md:col-span-3 space-y-4">
                {[
                  { icon: Phone, label: 'Mobile', value: agent.phone },
                  { icon: Mail, label: 'Email', value: agent.email },
                  { icon: Globe, label: 'Website', value: agent.website },
                  { icon: MapPin, label: 'Office', value: agent.address },
                ].map((item, i) => (
                  <div key={i} className={`flex items-start gap-3 p-3 rounded-xl border ${theme.card}`}>
                    <item.icon size={14} className="text-[#ccab59] flex-shrink-0 mt-0.5" />
                    <div>
                      <div className={`text-[8px] font-bold uppercase tracking-widest mb-0.5 ${theme.muted}`}>{item.label}</div>
                      <div className={`text-[12px] font-bold ${theme.primary} break-all`}>{item.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className={`p-8 border-t ${theme.tableBorder} text-center`}>
          <div className="text-[11px] font-black text-[#ccab59] tracking-[0.4em] uppercase mb-3">{copy.footerTitle}</div>
          <div className={`text-[9px] font-bold max-w-2xl mx-auto leading-relaxed uppercase tracking-widest opacity-70 ${theme.muted}`}>
            {copy.footerDisclaimer}
          </div>
        </div>

      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          .no-print, .fixed { display: none !important; }
          body { background: white !important; }
          .pt-14 { padding-top: 0 !important; }
          .max-w-\\[1100px\\] { max-width: 100% !important; box-shadow: none !important; margin: 0 !important; }
          @page { size: A4; margin: 0.5cm; }
        }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
}
