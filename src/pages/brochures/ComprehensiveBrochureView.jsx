import React, { useEffect, useState } from 'react';
import {
  Download, X, MapPin, Home, Maximize2,
  Calendar, DollarSign, Layers, CheckCircle2,
  MessageSquare, Phone, Mail, Globe,
  Building2, BarChart3, Calculator, ShieldCheck,
  Anchor, Heart, Zap, TrendingUp, Award, Star,
  PieChart, Users, BookOpen
} from 'lucide-react';

// ── Page Wrapper ──────────────────────────────────────────────────────────────
const Page = ({ children, pageNumber, totalPages = 8, isDark, agentCompany = 'VortexWeb' }) => (
  <div className={`brochure-page relative w-full max-w-[1000px] mx-auto min-h-[1414px] shadow-[0_30px_60px_rgba(0,0,0,0.5)] mb-12 overflow-hidden flex flex-col justify-between font-montserrat ${isDark ? 'bg-[#0a0a0a] text-[#E0E0E0] border border-[#d4af37]/20' : 'bg-[#FAFAFA] text-[#111111] border border-[#d4af37]/30'}`}>
    {/* Background Watermark */}
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 overflow-hidden">
      <div className={`font-cinzel text-[800px] leading-none select-none ${isDark ? 'text-white/[0.015]' : 'text-black/[0.02]'}`}>V</div>
    </div>
    
    {/* Page header */}
    <div className={`relative z-10 px-12 py-8 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.4em] border-b ${isDark ? 'border-[#d4af37]/20 text-[#d4af37]/70' : 'border-[#d4af37]/30 text-[#aa7c11]'}`}>
      <span className="font-cinzel tracking-[0.5em]">{agentCompany}</span>
      <span>{new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
    </div>
    {/* Content */}
    <div className="relative z-10 flex-1 px-14 py-10">{children}</div>
    {/* Page footer */}
    <div className={`relative z-10 px-12 py-6 border-t flex items-center justify-between text-[9px] font-medium uppercase tracking-[0.3em] ${isDark ? 'border-[#d4af37]/20 text-[#d4af37]/50' : 'border-[#d4af37]/30 text-[#aa7c11]/80'}`}>
      <span className="font-cinzel">Exclusive Property Intelligence</span>
      <span>Page {pageNumber} of {totalPages}</span>
      <span>Confidential Investment Dossier</span>
    </div>
  </div>
);

// ── Stat Box ─────────────────────────────────────────────────────────────────
const StatBox = ({ label, value, color = 'text-[#d4af37]', borderRight = true, isDark }) => (
  <div className={`flex flex-col items-center justify-center p-6 ${borderRight ? `border-r ${isDark ? 'border-[#d4af37]/20' : 'border-[#d4af37]/30'}` : ''}`}>
    <div className={`font-cinzel text-[22px] font-semibold ${color} mb-2 tracking-wide`}>{value || '—'}</div>
    <div className={`text-[8px] font-semibold uppercase tracking-[0.3em] text-center ${isDark ? 'text-white/50' : 'text-black/60'}`}>{label}</div>
  </div>
);

// ── Info Row ─────────────────────────────────────────────────────────────────
const InfoRow = ({ label, value, isDark }) => (
  <div className={`flex items-center justify-between py-4 border-b ${isDark ? 'border-[#d4af37]/10' : 'border-[#d4af37]/20'}`}>
    <span className={`text-[10px] font-medium uppercase tracking-widest ${isDark ? 'text-white/50' : 'text-black/60'}`}>{label}</span>
    <span className={`font-cinzel text-[13px] font-semibold tracking-wide ${isDark ? 'text-white' : 'text-black'}`}>{value || '—'}</span>
  </div>
);

// ── Section Header ────────────────────────────────────────────────────────────
const SectionHead = ({ title, isDark }) => (
  <div className="flex items-center gap-6 mb-10 mt-4">
    <div className={`h-px flex-1 ${isDark ? 'bg-gradient-to-r from-transparent to-[#d4af37]/30' : 'bg-gradient-to-r from-transparent to-[#d4af37]/40'}`} />
    <h2 className={`font-cinzel text-[16px] font-semibold uppercase tracking-[0.3em] flex items-center gap-3 whitespace-nowrap ${isDark ? 'text-[#d4af37]' : 'text-[#aa7c11]'}`}>
      <span className="text-[10px] opacity-70">◈</span> {title} <span className="text-[10px] opacity-70">◈</span>
    </h2>
    <div className={`h-px flex-1 ${isDark ? 'bg-gradient-to-l from-transparent to-[#d4af37]/30' : 'bg-gradient-to-l from-transparent to-[#d4af37]/40'}`} />
  </div>
);

// ── Main Component ────────────────────────────────────────────────────────────
export default function ComprehensiveBrochureView() {
  const [data, setData] = useState(null);
  const [imgErrors, setImgErrors] = useState({});

  useEffect(() => {
    const saved = localStorage.getItem('lastGeneratedBrochure');
    if (saved) { try { setData(JSON.parse(saved)); } catch (e) { console.error(e); } }
  }, []);

  const defaults = {
    title: 'Salva', developer: 'Emaar',
    community: 'The Heights Country Club and Wellness',
    location: 'The Heights Country Club and Wellness, Dubai',
    city: 'Dubai', type: 'Villas', beds: '3', size: '3,340 sq.ft.',
    price: 'AED 6,759,888', handover: '30 Jul 2030',
    paymentOption: 'Payment Plan',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=1200',
    photos: [],
    amenities: ['Private Garden','Covered Parking','Swimming Pool','Gym','Kids Play Area','BBQ Area','24/7 Security','Landscaped Parks','Walking Trails','Community Center','Smart Home','Concierge Service'],
    schedule: [
      { label: 'Down Payment', percent: '10%', amount: 'AED 675,989' },
      { label: 'Pre-Handover Instalments', percent: '70%', amount: 'AED 4,731,922' },
      { label: 'On Handover', percent: '20%', amount: 'AED 1,351,978' },
    ],
    commission: '2%', trusteeFee: 'AED 4,200', conveyancingFee: 'AED 3,200',
    alreadyPaid: '100%', theme: 'Midnight Luxury',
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

  // Financial calculations
  const sellingPrice = parseFloat((b.price || '0').replace(/[^\d.]/g, '')) || 0;
  const dldFee = Math.round(sellingPrice * 0.04);
  const commPercent = parseFloat(b.commission) || 2;
  const commissionFee = Math.round(sellingPrice * (commPercent / 100));
  const vatOnComm = Math.round(commissionFee * 0.05);
  const trusteeVal = parseFloat((b.trusteeFee || '').replace(/[^\d.]/g, '')) || 4200;
  const conveyancingVal = parseFloat((b.conveyancingFee || '').replace(/[^\d.]/g, '')) || 3200;
  const adminFee = 580;
  const nocFee = 2500;
  const titleDeedFee = 2100;
  const totalExtraCosts = dldFee + commissionFee + vatOnComm + trusteeVal + conveyancingVal + adminFee;
  const grandTotalRequired = sellingPrice + totalExtraCosts + nocFee + titleDeedFee;
  const emiVal = sellingPrice > 0 ? Math.round((sellingPrice * 0.6 * 0.0055) / (1 - Math.pow(1 + 0.0055, -300))) : 0;
  const pricePerSqft = sellingPrice && b.size ? Math.round(sellingPrice / (parseFloat(b.size.replace(/[^\d.]/g, '')) || 1)) : 0;

  const activeTheme = b.theme || 'Midnight Luxury';
  const isIvory = activeTheme === 'Ivory Elegance';
  const isDark = !isIvory;

  // Safe image component – no crossOrigin to avoid CORS failures
  const SafeImg = ({ src, alt, className, style }) => {
    const key = src || 'empty';
    const failed = imgErrors[key];
    if (!src || failed) {
      return (
        <div className={`${className} flex items-center justify-center`} style={{ ...(style || {}), background: isDark ? '#1e293b' : '#f1f5f9' }}>
          <Building2 size={36} className="text-[#ccab59]/30" />
        </div>
      );
    }
    return (
      <img src={src} alt={alt} className={className} style={style}
        onError={() => setImgErrors(prev => ({ ...prev, [key]: true }))} />
    );
  };

  const coverImage = b.image || (b.photos && b.photos[0]) || '';
  const galleryPhotos = (b.photos || []).filter(Boolean);

  return (
    <div className={`min-h-screen ${isDark ? 'bg-[#050505]' : 'bg-[#e5e5e5]'} py-12 px-4 font-sans`}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Montserrat:wght@300;400;500;600&display=swap');
        .font-cinzel { font-family: 'Cinzel', serif; }
        .font-montserrat { font-family: 'Montserrat', sans-serif; }
        
        @media print {
          body { background: #0a0a0a !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .brochure-page {
            min-height: 100vh !important;
            margin-bottom: 0 !important;
            box-shadow: none !important;
            border: none !important;
            page-break-after: always;
            break-after: page;
          }
          .brochure-page:last-child {
            page-break-after: auto;
            break-after: auto;
          }
          @page { size: A4 portrait; margin: 0; }
        }
      `}</style>

      {/* TOOLBAR */}
      <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[100] bg-[#0f172a] rounded-2xl shadow-2xl p-2 flex items-center gap-2 border border-white/5 overflow-x-auto no-print">
        <button onClick={() => window.print()} className="flex items-center gap-2 px-5 py-2.5 bg-[#ccab59] text-black rounded-xl text-xs font-black hover:bg-[#b0934c] transition-all cursor-pointer">
          <Download size={13} /> Download PDF Dossier
        </button>
        {/* <a href={`https://wa.me/?text=Luxury investment dossier for ${b.title}: ${window.location.href}`} target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600/10 text-emerald-500 border border-emerald-600/20 rounded-xl text-xs font-black hover:bg-emerald-600/20 transition-all">
          <MessageSquare size={13} /> WhatsApp
        </a> */}
        {/* <a href={`mailto:?subject=Investment Dossier - ${b.title}&body=Please find the comprehensive investment dossier for ${b.title} in ${b.community}.`}
          className="hidden sm:flex items-center gap-2 px-4 py-2.5 bg-blue-600/10 text-blue-400 border border-blue-600/20 rounded-xl text-xs font-black hover:bg-blue-600/20 transition-all">
          <Mail size={13} /> Email
        </a> */}
        <div className="w-px h-6 bg-white/10 mx-1" />
        <button onClick={() => window.close()} className="p-2.5 text-white/40 hover:text-white transition-colors cursor-pointer">
          <X size={17} />
        </button>
      </div>

      {/* ── PAGE 1: COVER ── */}
      <Page pageNumber={1} isDark={true} agentCompany={agent.company}>
        <div className="flex flex-col items-center justify-between h-full py-6 text-white">

          {/* Top KPI strip */}
          <div className="w-full grid grid-cols-5 gap-4">
            {[
              { icon: Building2, label: 'Developer', val: b.developer },
              { icon: Calendar, label: 'Handover', val: b.handover },
              { icon: DollarSign, label: 'From', val: b.price },
              { icon: Calculator, label: 'EMI Est.', val: emiVal ? `AED ${emiVal.toLocaleString()}/mo` : '—' },
              { icon: BarChart3, label: 'Score', val: getScore(b.price) },
            ].map((item, i) => (
              <div key={i} className="bg-[#111111]/80 backdrop-blur-sm border border-[#d4af37]/20 p-5 rounded-none text-center">
                <item.icon size={16} className="text-[#d4af37] mx-auto mb-3" />
                <div className="text-[8px] font-medium text-white/50 uppercase tracking-[0.2em] mb-2">{item.label}</div>
                <div className="font-cinzel text-[12px] font-semibold text-[#d4af37] truncate">{item.val}</div>
              </div>
            ))}
          </div>

          {/* Centerpiece */}
          <div className="flex-1 flex flex-col items-center justify-center text-center py-10 relative w-full">
            {coverImage && (
              <div className="absolute inset-0 -mx-14 overflow-hidden">
                <SafeImg src={coverImage} alt="Cover background" className="w-full h-full object-cover opacity-20 filter contrast-125 saturate-50" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/60 to-transparent" />
              </div>
            )}
            <div className="relative z-10 w-full">
              <div className="font-montserrat text-[12px] font-semibold text-[#d4af37] tracking-[0.6em] uppercase mb-10 drop-shadow-md">Exclusive Investment Dossier</div>
              <h1 className="text-[80px] sm:text-[110px] font-cinzel font-bold text-white leading-[1.1] mb-6 tracking-wide drop-shadow-2xl uppercase">{b.title}</h1>
              <div className="font-montserrat text-[14px] font-medium text-white/50 mb-8 tracking-[0.2em] uppercase">Developed by <span className="text-[#d4af37] font-semibold">{b.developer}</span></div>
              
              <div className="w-32 h-px bg-[#d4af37] mx-auto mb-8"></div>
              
              <div className="flex items-center gap-3 text-[#d4af37] font-semibold text-[13px] uppercase tracking-[0.3em] justify-center">
                <MapPin size={16} /> {b.community}
              </div>
            </div>
          </div>

          {/* Bottom metrics */}
          <div className="w-full border-t border-[#d4af37]/20 grid grid-cols-5 pt-8 text-white">
            <StatBox label="Est. Yield" value={getYield(b.community)} isDark={true} />
            <StatBox label="Base Price" value={b.price} isDark={true} />
            <StatBox label="Bedrooms" value={`${b.beds} BR`} isDark={true} />
            <StatBox label="Built-Up Area" value={b.size} isDark={true} />
            <StatBox label="Valuation Score" value={getScore(b.price)} color="text-white" borderRight={false} isDark={true} />
          </div>
        </div>
      </Page>

      {/* ── PAGE 2: PROPERTY SPECS & GALLERY ── */}
      <Page pageNumber={2} isDark={isDark} agentCompany={agent.company}>
        <div className="flex flex-col gap-8 h-full py-4">
          <SectionHead title="Property Presentation" isDark={isDark} />

          {/* 2-column: main photo + specs */}
          <div className="grid grid-cols-5 gap-6">
            {/* Gallery */}
            <div className="col-span-3 space-y-3">
              <div className="rounded-2xl overflow-hidden shadow-xl border border-[#ccab59]/10 h-[280px]">
                <SafeImg src={coverImage} alt="Main property" className="w-full h-full object-cover" />
              </div>
              {galleryPhotos.length > 1 && (
                <div className="grid grid-cols-3 gap-3">
                  {galleryPhotos.slice(1, 4).map((p, idx) => (
                    <div key={idx} className="rounded-xl overflow-hidden h-[90px] border border-[#ccab59]/10">
                      <SafeImg src={p} alt={`Gallery ${idx + 2}`} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
              <p className={`text-[10px] italic text-center ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                {b.title} by {b.developer} · {b.community}, Dubai
              </p>
            </div>

            {/* Specs column */}
            <div className="col-span-2">
              <h3 className="font-montserrat text-[11px] font-semibold text-[#d4af37] uppercase tracking-[0.3em] mb-6">Property Specifications</h3>
              <div>
                {[
                  { label: 'Unit Type', value: b.type },
                  { label: 'Bedrooms', value: `${b.beds} Bedroom${b.beds > 1 ? 's' : ''}` },
                  { label: 'Built-Up Area', value: b.size },
                  { label: 'Selling Price', value: b.price },
                  { label: 'Price / Sq.Ft.', value: pricePerSqft ? `AED ${pricePerSqft.toLocaleString()}` : '—' },
                  { label: 'Community', value: b.community },
                  { label: 'City', value: b.city || 'Dubai' },
                  { label: 'Developer', value: b.developer },
                  { label: 'Handover', value: b.handover },
                  { label: 'Payment Option', value: b.paymentOption },
                ].map((row, i) => <InfoRow key={i} label={row.label} value={row.value} isDark={isDark} />)}
              </div>

              {/* Quick metrics */}
              <div className="mt-4 grid grid-cols-2 gap-2">
                {[
                  { label: 'Est. Yield', value: getYield(b.community), color: 'text-[#ccab59]' },
                  { label: 'Score', value: getScore(b.price), color: 'text-emerald-500' },
                  { label: 'EMI (60% LTV)', value: emiVal ? `${(emiVal / 1000).toFixed(1)}K/mo` : '—', color: 'text-blue-400' },
                  { label: 'Total Acquisition', value: `${(grandTotalRequired / 1000000).toFixed(2)}M AED`, color: 'text-amber-400' },
                ].map((m, i) => (
                  <div key={i} className={`p-4 rounded-none border ${isDark ? 'bg-[#111111]/50 border-[#d4af37]/20' : 'bg-slate-50 border-slate-200'}`}>
                    <div className={`font-cinzel text-[14px] font-semibold ${m.color.replace('ccab59', 'd4af37')}`}>{m.value}</div>
                    <div className={`font-montserrat text-[8px] font-medium uppercase tracking-[0.2em] mt-1 ${isDark ? 'text-white/50' : 'text-slate-400'}`}>{m.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Amenities grid */}
          <div>
            <h3 className="text-[10px] font-black text-[#ccab59] uppercase tracking-widest mb-3">Amenities & Facilities</h3>
            <div className="grid grid-cols-4 gap-2">
              {(b.amenities || []).map((item, i) => (
                <span key={i} className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-[10px] font-bold ${isDark ? 'bg-white/5 border-white/5 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                  <CheckCircle2 size={10} className="text-emerald-500 flex-shrink-0" /> {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Page>

      {/* ── PAGE 3: COST BREAKDOWN ── */}
      <Page pageNumber={3} isDark={isDark} agentCompany={agent.company}>
        <div className="flex flex-col gap-8 h-full py-4">
          <SectionHead title="Transaction Cost Analysis" isDark={isDark} />

          <p className={`text-[12px] text-center italic max-w-2xl mx-auto ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            A complete breakdown of all legal, government, administrative and advisory fees associated with this property acquisition.
          </p>

          {/* 2-column layout */}
          <div className="grid grid-cols-5 gap-8">
            {/* Full cost table */}
            <div className="col-span-3">
              <div className={`border ${isDark ? 'border-white/5' : 'border-slate-200'} rounded-2xl overflow-hidden`}>
                <table className="w-full">
                  <thead>
                    <tr className={`text-[9px] font-black text-slate-400 uppercase tracking-widest border-b ${isDark ? 'bg-[#1e293b] border-white/5' : 'bg-slate-50 border-slate-200'}`}>
                      <th className="px-5 py-4 text-left">Cost Item</th>
                      <th className="px-5 py-4 text-left">Rate</th>
                      <th className="px-5 py-4 text-right">Amount (AED)</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${isDark ? 'divide-white/5' : 'divide-slate-100'}`}>
                    {[
                      { item: 'Property Purchase Price', rate: 'Base selling price', val: `AED ${sellingPrice.toLocaleString()}`, highlight: false },
                      { item: 'DLD Registration Fee', rate: '4% of purchase price', val: `AED ${dldFee.toLocaleString()}` },
                      { item: 'Agent Commission', rate: `${commPercent}% of purchase price`, val: `AED ${commissionFee.toLocaleString()}` },
                      { item: 'VAT on Commission', rate: '5% of commission', val: `AED ${vatOnComm.toLocaleString()}` },
                      { item: 'Trustee Fee', rate: 'Fixed admin charge', val: `AED ${trusteeVal.toLocaleString()}` },
                      { item: 'Conveyancing Fee', rate: 'Legal processing', val: `AED ${conveyancingVal.toLocaleString()}` },
                      { item: 'DLD Admin Fee', rate: 'Govt admin charge', val: `AED ${adminFee.toLocaleString()}` },
                      { item: 'NOC Fee (Est.)', rate: 'Developer clearance', val: `AED ${nocFee.toLocaleString()}*` },
                      { item: 'Title Deed / Oqood', rate: 'Title issuance', val: `AED ${titleDeedFee.toLocaleString()}*` },
                    ].map((row, i) => (
                      <tr key={i} className={`hover:bg-white/5 transition-colors ${isDark ? 'text-white' : 'text-slate-800'}`}>
                        <td className="px-5 py-3 text-[11px] font-black">{row.item}</td>
                        <td className={`px-5 py-3 text-[10px] font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{row.rate}</td>
                        <td className="px-5 py-3 text-[11px] font-black text-right">{row.val}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className={`border-t-2 border-[#ccab59]/20 text-[#ccab59]`}>
                      <td colSpan={2} className="px-5 py-4 text-[12px] font-black uppercase tracking-[0.15em]">Total Investment Required</td>
                      <td className="px-5 py-4 text-[14px] font-black text-right">AED {grandTotalRequired.toLocaleString()}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <p className={`text-[8px] italic mt-2 px-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>* NOC and Title Deed fees vary by developer. Amounts shown are estimates.</p>
            </div>

            {/* Summary cards column */}
            <div className="col-span-2 space-y-4">
              <h3 className="text-[10px] font-black text-[#ccab59] uppercase tracking-widest">Cost Summary</h3>

              {[
                { label: 'Base Property Price', value: b.price, sub: pricePerSqft ? `AED ${pricePerSqft.toLocaleString()} / sq.ft.` : '', highlight: true },
                { label: 'Total Additional Fees', value: `AED ${totalExtraCosts.toLocaleString()}`, sub: `${((totalExtraCosts / sellingPrice) * 100).toFixed(1)}% of purchase price` },
                { label: 'Grand Total Acquisition', value: `AED ${grandTotalRequired.toLocaleString()}`, sub: 'Including all govt. fees', highlight: true },
                { label: 'EMI Estimate (60% LTV)', value: `AED ${emiVal.toLocaleString()}/mo`, sub: '25yr @ ~4.5% interest rate' },
                { label: 'Estimated Gross Yield', value: getYield(b.community), sub: 'Based on community averages' },
              ].map((c, i) => (
                <div key={i} className={`p-4 rounded-2xl border ${c.highlight ? 'bg-[#ccab59]/8 border-[#ccab59]/25' : isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-200'}`}>
                  <div className={`text-[9px] font-bold uppercase tracking-widest mb-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{c.label}</div>
                  <div className={`text-[15px] font-black mb-0.5 ${c.highlight ? 'text-[#ccab59]' : isDark ? 'text-white' : 'text-slate-900'}`}>{c.value}</div>
                  {c.sub && <div className={`text-[8px] font-bold ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{c.sub}</div>}
                </div>
              ))}

              {/* Mini payment progress bar */}
              <div>
                <div className={`text-[9px] font-black uppercase tracking-widest mb-2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Cost Distribution</div>
                <div className="h-6 w-full rounded-full overflow-hidden flex border border-[#ccab59]/20">
                  <div className="bg-[#ccab59] flex items-center justify-center text-[8px] font-black text-black" style={{ width: `${(sellingPrice / grandTotalRequired * 100).toFixed(0)}%` }}>
                    {(sellingPrice / grandTotalRequired * 100).toFixed(0)}% Purchase
                  </div>
                  <div className="bg-blue-500/70 flex-1 flex items-center justify-center text-[8px] font-black text-white">
                    Fees
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Page>

      {/* ── PAGE 4: PAYMENT SCHEDULE (DARK) ── */}
      <Page pageNumber={4} isDark={true} agentCompany={agent.company}>
        <div className="flex flex-col gap-8 h-full py-4 text-white">
          <SectionHead title="Payment Milestone Schedule" isDark={true} />

          {/* Property context grid */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Community', val: b.community },
              { label: 'Unit Type', val: b.type },
              { label: 'Handover Date', val: b.handover },
              { label: 'Selling Price', val: b.price },
              { label: 'Payment Option', val: b.paymentOption },
              { label: 'Already Paid', val: b.alreadyPaid || '10%' },
            ].map((item, i) => (
              <div key={i} className="bg-white/5 p-4 rounded-2xl border border-white/5">
                <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">{item.label}</div>
                <div className="text-[12px] font-black text-white">{item.val}</div>
              </div>
            ))}
          </div>

          {/* 2-column: table + visual bar */}
          <div className="grid grid-cols-5 gap-8">
            {/* Table */}
            <div className="col-span-3">
              <div className="bg-white/5 border border-white/5 rounded-2xl overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/5 text-[9px] font-black text-slate-500 uppercase tracking-widest">
                      <th className="px-6 py-4 text-left">#</th>
                      <th className="px-6 py-4 text-left">Milestone</th>
                      <th className="px-6 py-4 text-center">Percentage</th>
                      <th className="px-6 py-4 text-right">Amount (AED)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {(b.schedule || []).map((row, i) => (
                      <tr key={i} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 text-[11px] font-black text-[#ccab59]">{i + 1}</td>
                        <td className="px-6 py-4 text-[12px] font-bold text-white/90">{row.label}</td>
                        <td className="px-6 py-4 text-[13px] font-black text-white text-center">{row.percent}</td>
                        <td className="px-6 py-4 text-[12px] font-black text-[#ccab59] text-right">{row.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-white/5 border-t border-white/10">
                      <td colSpan={2} className="px-6 py-4 text-[12px] font-black text-white">Grand Total</td>
                      <td className="px-6 py-4 text-[12px] font-black text-white text-center">100%</td>
                      <td className="px-6 py-4 text-[13px] font-black text-[#ccab59] text-right">{b.price}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Visual breakdown */}
            <div className="col-span-2 space-y-4">
              <h3 className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Timeline Breakdown</h3>
              <div className="h-10 w-full bg-white/5 rounded-xl overflow-hidden flex border border-white/5">
                {(b.schedule || []).map((row, i) => {
                  const pct = parseInt(row.percent) || 0;
                  const colors = ['bg-[#ccab59]', 'bg-blue-500/80', 'bg-purple-500/80', 'bg-emerald-500/80'];
                  return (
                    <div key={i} className={`${colors[i % colors.length]} flex items-center justify-center text-[9px] font-black text-black`}
                      style={{ width: `${pct}%` }}>
                      {row.percent}
                    </div>
                  );
                })}
              </div>
              <div className="flex flex-wrap gap-2">
                {(b.schedule || []).map((row, i) => {
                  const colors = ['bg-[#ccab59]', 'bg-blue-500', 'bg-purple-500', 'bg-emerald-500'];
                  return (
                    <div key={i} className="flex items-center gap-1.5">
                      <div className={`w-2 h-2 rounded-full ${colors[i % colors.length]}`} />
                      <span className="text-[9px] font-bold text-slate-400">{row.label} ({row.percent})</span>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-3 pt-4">
                <h3 className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Why Invest in Dubai</h3>
                {[
                  { icon: Globe, label: 'Tax-Free', desc: '0% Capital Gains & Income Tax' },
                  { icon: BarChart3, label: '6–8% Avg Yields', desc: 'Strong rental demand' },
                  { icon: ShieldCheck, label: 'RERA Protection', desc: 'Regulated buyer safeguards' },
                  { icon: Anchor, label: 'Golden Visa', desc: 'Residency eligibility path' },
                  { icon: TrendingUp, label: 'Capital Appreciation', desc: 'Long-term value growth' },
                  { icon: Award, label: 'Global Hub', desc: '#1 Safe, business-friendly city' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-2 bg-white/5 border border-white/5 rounded-xl">
                    <item.icon size={13} className="text-[#ccab59] flex-shrink-0" />
                    <div>
                      <div className="text-[10px] font-black text-white">{item.label}</div>
                      <div className="text-[8px] text-slate-500">{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Page>

      {/* ── PAGE 5: LOCATION & AREA ── */}
      <Page pageNumber={5} isDark={isDark} agentCompany={agent.company}>
        <div className="flex flex-col gap-8 h-full py-4">
          <SectionHead title="Location & Area Overview" isDark={isDark} />

          {/* Mock map */}
          <div className={`relative h-[280px] w-full rounded-2xl overflow-hidden border ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
            <div className={`absolute inset-0 ${isDark ? 'bg-[#1e293b]' : 'bg-slate-100'} grid grid-cols-8 grid-rows-5 opacity-60`}>
              {Array(40).fill(0).map((_, i) => <div key={i} className={`border ${isDark ? 'border-white/5' : 'border-slate-200/50'}`} />)}
            </div>
            {/* Map UI */}
            <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 bg-black/70 rounded-full text-[10px] font-bold text-white backdrop-blur-sm">
              <MapPin size={11} className="text-[#ccab59]" /> {b.community} <span className="opacity-40 ml-1">· Live GPS Pin</span>
            </div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
              <div className="bg-[#ccab59] px-6 py-4 rounded-2xl shadow-2xl shadow-amber-900/40 text-center">
                <div className="text-[15px] font-black text-black mb-0.5">{b.title}</div>
                <div className="text-[8px] font-black text-black/80 uppercase tracking-widest">{b.price} · {b.community}</div>
              </div>
              <div className="w-px h-8 bg-[#ccab59]" />
              <div className="w-2 h-2 rounded-full bg-[#ccab59]" />
            </div>
            <div className="absolute bottom-4 right-4 px-3 py-1.5 bg-black/70 rounded-lg text-[9px] font-black text-[#ccab59] uppercase tracking-widest backdrop-blur-sm">25.2048° N, 55.2708° E</div>
          </div>

          {/* 3 location cards */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Community', val: b.community, icon: Building2 },
              { label: 'Administrative City', val: b.city || 'Dubai', icon: Globe },
              { label: 'Developer', val: b.developer, icon: PieChart },
            ].map((item, i) => (
              <div key={i} className={`p-4 rounded-2xl border flex items-center gap-3 ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-200'}`}>
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center text-[#ccab59] flex-shrink-0 ${isDark ? 'bg-white/5 border-white/5' : 'bg-white border-slate-200'}`}>
                  <item.icon size={15} />
                </div>
                <div className="truncate">
                  <div className={`text-[8px] font-bold uppercase tracking-widest mb-0.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{item.label}</div>
                  <div className={`text-[11px] font-black truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>{item.val}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Distance table: 2-column grid */}
          <div>
            <h3 className="text-[10px] font-black text-[#ccab59] uppercase tracking-[0.4em] mb-4">Distance to Key Landmarks</h3>
            <div className="grid grid-cols-2 gap-x-10 gap-y-1">
              {[
                { label: 'Dubai Intl Airport (DXB)', time: '15–25 min' },
                { label: 'Al Maktoum Intl Airport (DWC)', time: '25–35 min' },
                { label: 'Downtown Dubai / Burj Khalifa', time: '18–22 min' },
                { label: 'Dubai Mall', time: '18–22 min' },
                { label: 'Nearest Hospital Network', time: '5–10 min' },
                { label: 'Dubai Marina Promenade', time: '15–20 min' },
                { label: 'Palm Jumeirah', time: '15–25 min' },
                { label: 'International Schools', time: '5–10 min' },
              ].map((item, i) => (
                <div key={i} className={`flex items-center justify-between py-2.5 border-b ${isDark ? 'border-white/5' : 'border-slate-100'}`}>
                  <div className="flex items-center gap-2">
                    <MapPin size={11} className="text-[#ccab59]/50 flex-shrink-0" />
                    <span className={`text-[11px] font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{item.label}</span>
                  </div>
                  <span className="text-[11px] font-black text-[#ccab59]">{item.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Page>

      {/* ── PAGE 6: FULL GALLERY SHOWCASE ── */}
      <Page pageNumber={6} isDark={isDark} agentCompany={agent.company}>
        <div className="flex flex-col gap-8 h-full py-4">
          <SectionHead title="Luxury Gallery Showcase" isDark={isDark} />

          <p className={`text-[12px] text-center italic max-w-2xl mx-auto ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            A visual portfolio of premium finishes, architectural design and lifestyle amenities crafted by {b.developer} for {b.title}.
          </p>

          {galleryPhotos.length > 0 ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {galleryPhotos.slice(0, 2).map((img, i) => (
                  <div key={i} className="rounded-2xl overflow-hidden shadow-xl border border-[#ccab59]/10 h-[220px] relative">
                    <SafeImg src={img} alt={`Gallery ${i + 1}`} className="w-full h-full object-cover" />
                    <div className="absolute bottom-3 left-3 bg-black/60 px-2.5 py-1 rounded-full text-[8px] text-white font-bold uppercase tracking-widest backdrop-blur-sm">
                      Perspective {i + 1}
                    </div>
                  </div>
                ))}
              </div>
              {galleryPhotos.length > 2 && (
                <div className="grid grid-cols-3 gap-4">
                  {galleryPhotos.slice(2, 5).map((img, i) => (
                    <div key={i} className="rounded-2xl overflow-hidden shadow-lg border border-[#ccab59]/10 h-[160px] relative">
                      <SafeImg src={img} alt={`Gallery ${i + 3}`} className="w-full h-full object-cover" />
                      <div className="absolute bottom-2 left-2 bg-black/60 px-2 py-0.5 rounded-full text-[7px] text-white font-bold uppercase">View {i + 3}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className={`flex flex-col items-center justify-center h-[380px] border border-dashed rounded-2xl ${isDark ? 'border-white/10 text-slate-500' : 'border-slate-300 text-slate-400'}`}>
              <Building2 size={48} className="mb-3 opacity-30 text-[#ccab59]" />
              <p className="text-[12px] font-bold">No photo gallery assets available for this property.</p>
              <p className="text-[10px] mt-1 opacity-70">Contact the developer for the full image portfolio.</p>
            </div>
          )}

          {/* Architecture note */}
          <div className={`p-5 rounded-2xl border text-center ${isDark ? 'bg-[#ccab59]/5 border-[#ccab59]/10' : 'bg-amber-50 border-amber-200/40'}`}>
            <span className="text-[10px] font-black text-[#ccab59] uppercase tracking-[0.25em] block mb-1.5">Architecture & Finishing Standards</span>
            <p className={`text-[11px] leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Curated specifications include double-glazed thermal panoramic glazing, custom European marble countertops, integrated smart home automation, fitted architectural vanity features, and premium luxury appliances.
            </p>
          </div>
        </div>
      </Page>

      {/* ── PAGE 7: INVESTMENT ANALYSIS ── */}
      <Page pageNumber={7} isDark={isDark} agentCompany={agent.company}>
        <div className="flex flex-col gap-8 h-full py-4">
          <SectionHead title="Investment Analysis & Indicators" isDark={isDark} />

          <div className="grid grid-cols-3 gap-6">
            {/* Key metrics */}
            {[
              { label: 'Gross Rental Yield', value: getYield(b.community), desc: 'Based on community avg. rental rates', icon: TrendingUp, gold: true },
              { label: 'Monthly EMI (60% LTV)', value: `AED ${emiVal.toLocaleString()}`, desc: '25-year term at ~4.5% annual interest', icon: Calculator },
              { label: 'Investment Score', value: getScore(b.price), desc: 'VortexWeb proprietary grading index', icon: Star, gold: true },
              { label: 'Price Per Sq.Ft.', value: `AED ${pricePerSqft.toLocaleString()}`, desc: 'Current market benchmark rate', icon: BarChart3 },
              { label: 'Total Acquisition Cost', value: `AED ${(grandTotalRequired / 1000000).toFixed(2)}M`, desc: 'Purchase + all government fees', icon: DollarSign, gold: true },
              { label: 'Capital Growth Potential', value: '8–12%', desc: 'Estimated 5-year appreciation', icon: TrendingUp },
            ].map((m, i) => (
              <div key={i} className={`p-5 rounded-2xl border text-center ${m.gold ? 'bg-[#ccab59]/8 border-[#ccab59]/20' : isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-200'}`}>
                <m.icon size={18} className="text-[#ccab59] mx-auto mb-3" />
                <div className={`text-[8px] font-bold uppercase tracking-widest mb-1.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{m.label}</div>
                <div className="text-[20px] font-serif font-black text-[#ccab59] mb-1">{m.value}</div>
                <div className={`text-[9px] font-bold ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{m.desc}</div>
              </div>
            ))}
          </div>

          {/* ROI projection table */}
          <div>
            <h3 className="text-[10px] font-black text-[#ccab59] uppercase tracking-widest mb-4">5-Year ROI Projection</h3>
            <div className={`border ${isDark ? 'border-white/5' : 'border-slate-200'} rounded-2xl overflow-hidden`}>
              <table className="w-full">
                <thead>
                  <tr className={`text-[9px] font-black text-slate-400 uppercase tracking-widest border-b ${isDark ? 'bg-[#1e293b] border-white/5' : 'bg-slate-50 border-slate-200'}`}>
                    <th className="px-5 py-3 text-left">Year</th>
                    <th className="px-5 py-3 text-right">Est. Rental Income</th>
                    <th className="px-5 py-3 text-right">Capital Value</th>
                    <th className="px-5 py-3 text-right">Total Return</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? 'divide-white/5' : 'divide-slate-100'}`}>
                  {[1, 2, 3, 4, 5].map((yr) => {
                    const rent = sellingPrice > 0 ? Math.round(sellingPrice * (parseFloat(getYield(b.community)) / 100) * yr) : null;
                    const capVal = sellingPrice > 0 ? Math.round(sellingPrice * Math.pow(1.08, yr)) : null;
                    const totalRet = sellingPrice > 0 ? Math.round((capVal - sellingPrice + rent)) : null;
                    return (
                      <tr key={yr} className={`hover:bg-white/5 transition-colors ${isDark ? 'text-white' : 'text-slate-800'}`}>
                        <td className="px-5 py-3 text-[12px] font-black text-[#ccab59]">Year {yr}</td>
                        <td className="px-5 py-3 text-[11px] font-bold text-right">{rent ? `AED ${rent.toLocaleString()}` : '—'}</td>
                        <td className="px-5 py-3 text-[11px] font-bold text-right">{capVal ? `AED ${capVal.toLocaleString()}` : '—'}</td>
                        <td className="px-5 py-3 text-[12px] font-black text-emerald-500 text-right">{totalRet ? `AED ${totalRet.toLocaleString()}` : '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className={`text-[8px] italic mt-2 px-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>* Projections are indicative only. Based on 8% annual capital appreciation and current community rental yield benchmarks. Not a guarantee of future performance.</p>
          </div>
        </div>
      </Page>

      {/* ── PAGE 8: AGENT CONTACT ── */}
      <Page pageNumber={8} isDark={isDark} agentCompany={agent.company}>
        <div className="flex flex-col justify-between h-full py-10">

          {/* Title block */}
          <div className="text-center">
            <span className="text-[11px] font-black text-[#ccab59] uppercase tracking-[0.3em] block mb-3">Exclusive Advisory Presentation</span>
            <h2 className="text-[34px] font-serif font-black tracking-tight mb-2">Your Property Advisor</h2>
            <div className="w-16 h-1 bg-[#ccab59] mx-auto mb-8" />
          </div>

          {/* Agent card + contact grid */}
          <div className="grid grid-cols-5 gap-8 items-start">
            {/* Agent card */}
            <div className={`col-span-2 p-8 rounded-3xl border text-center flex flex-col items-center ${isDark ? 'bg-white/5 border-white/5' : 'bg-[#fdfbf6] border-[#ece7d9]'}`}>
              <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#ccab59] shadow-lg mb-5">
                <SafeImg src={agent.photo} alt={agent.name} className="w-full h-full object-cover" />
              </div>
              <h3 className={`text-[22px] font-black leading-tight mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>{agent.name}</h3>
              <span className="text-[11px] font-black text-[#ccab59] uppercase tracking-widest mb-2 block">{agent.title}</span>
              <div className={`text-[12px] font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{agent.company}</div>

              <div className={`w-full h-px my-5 ${isDark ? 'bg-white/5' : 'bg-slate-100'}`} />

              {/* Contact icons */}
              <div className="space-y-3 w-full text-left">
                {[
                  { icon: Phone, val: agent.phone },
                  { icon: Mail, val: agent.email },
                  { icon: Globe, val: agent.website },
                ].map((c, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <c.icon size={13} className="text-[#ccab59] flex-shrink-0" />
                    <span className={`text-[11px] font-bold truncate ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{c.val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Details column */}
            <div className="col-span-3 space-y-6">
              {/* Company info */}
              <div>
                <h3 className="text-[10px] font-black text-[#ccab59] uppercase tracking-widest mb-3">Company Details</h3>
                <div className="space-y-2">
                  {[
                    { label: 'Company Name', value: agent.company },
                    { label: 'Office Address', value: agent.address },
                    { label: 'Website', value: agent.website },
                    { label: 'RERA Registration', value: `No: ${b.permit || '1234567890'}` },
                    { label: 'Corporate Permit ID', value: '98765432' },
                  ].map((row, i) => <InfoRow key={i} label={row.label} value={row.value} isDark={isDark} />)}
                </div>
              </div>

              {/* Property quick-ref */}
              <div>
                <h3 className="text-[10px] font-black text-[#ccab59] uppercase tracking-widest mb-3">Property Quick Reference</h3>
                <div className={`p-5 rounded-2xl border ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="grid grid-cols-2 gap-x-8 gap-y-1">
                    {[
                      { label: 'Project', value: b.title },
                      { label: 'Developer', value: b.developer },
                      { label: 'Community', value: b.community },
                      { label: 'Type', value: b.type },
                      { label: 'Bedrooms', value: `${b.beds} BR` },
                      { label: 'Size', value: b.size },
                      { label: 'Price', value: b.price },
                      { label: 'Handover', value: b.handover },
                    ].map((r, i) => (
                      <div key={i} className={`flex justify-between py-1.5 border-b ${isDark ? 'border-white/5' : 'border-slate-100'} last:border-0`}>
                        <span className={`text-[10px] font-bold ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{r.label}</span>
                        <span className={`text-[10px] font-black ${isDark ? 'text-white' : 'text-slate-900'} text-right max-w-[60%] truncate`}>{r.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Disclaimer */}
              <div className={`p-4 rounded-xl border ${isDark ? 'bg-white/3 border-white/5' : 'bg-slate-50 border-slate-200'}`}>
                <p className={`text-[9px] font-bold leading-relaxed uppercase tracking-wide ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
                  This dossier is generated for informational purposes only. All prices, timelines, and payment plans are subject to change by the developer.
                  Estimated yields are based on current community appreciation trends and are not a future guarantee.
                </p>
              </div>
            </div>
          </div>

        </div>
      </Page>

      <style dangerouslySetInnerHTML={{ __html: `
        @font-face { font-family: 'Playfair Display'; src: url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@900&display=swap'); }
        @media print {
          body { background: white !important; padding: 0 !important; margin: 0 !important; }
          .no-print { display: none !important; }
          .shadow-2xl { box-shadow: none !important; }
          .mb-12 { margin-bottom: 0 !important; page-break-after: always !important; }
          .max-w-\\[1000px\\] { max-width: 100% !important; border: none !important; }
          @page { size: A4; margin: 0; }
        }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
}
