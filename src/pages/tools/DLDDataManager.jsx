import React, { useState } from 'react';

const DLDDataManager = ({ onBack }) => {
  const [storageUsed, setStorageUsed] = useState("0.00");
  const [importStatuses, setImportStatuses] = useState({
    transactions: false,
    rentData: false,
    projects: false,
    developers: false,
    brokers: false,
    buildings: false,
  });

  const handleFileUpload = (type, e) => {
    if (e.target.files && e.target.files.length > 0) {
      setImportStatuses(prev => ({ ...prev, [type]: true }));
      setStorageUsed(prev => (parseFloat(prev) + (Math.random() * 5 + 1)).toFixed(2));
    }
  };

  const handleClearAll = () => {
    setImportStatuses({
      transactions: false,
      rentData: false,
      projects: false,
      developers: false,
      brokers: false,
      buildings: false,
    });
    setStorageUsed("0.00");
  };

  const dataModules = [
    { id: 'transactions', title: 'Transactions', icon: '💰' },
    { id: 'rentData', title: 'Rent Data', icon: '🏠' },
    { id: 'projects', title: 'Projects', icon: '🏗️' },
    { id: 'developers', title: 'Developers', icon: '🏢' },
    { id: 'brokers', title: 'Brokers', icon: '👤' },
    { id: 'buildings', title: 'Buildings', icon: '🏛️' },
  ];

  return (
    <div className="vw-container max-w-5xl mx-auto">
      <div className="page-transition">
        <button 
          onClick={onBack}
          style={{
            padding: '8px 16px',
            borderRadius: '10px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            background: 'rgb(17, 24, 39)',
            color: 'rgb(136, 146, 164)',
            fontSize: '13px',
            cursor: 'pointer',
            fontFamily: '"DM Sans", "Segoe UI", system-ui, -apple-system, sans-serif',
            marginBottom: '20px',
            fontWeight: 600,
            transition: '0.15s',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}
          className="dark:bg-[#111827] dark:border-white/[0.08] bg-white border-black/[0.08] !text-gray-500 hover:opacity-80"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '14px', height: '14px', display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}>
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
          All Tools
        </button>

        <h2 style={{ fontSize: '28px', fontWeight: 800, fontFamily: '"Playfair Display", Georgia, serif', margin: '0px 0px 6px' }} className="text-[#1a1a2e] dark:text-[#f0f0f0]">
          🏛️ DLD Open Data Manager
        </h2>
        
        <p style={{ fontSize: '13px', marginBottom: '8px' }} className="text-gray-500 dark:text-[#8892a4]">
          Import official Dubai Land Department data from CSV files
        </p>
        
        <a 
          href="https://dubailand.gov.ae/en/open-data/real-estate-data/" 
          target="_blank" 
          rel="noopener noreferrer" 
          style={{ fontSize: '12px', color: 'rgb(201, 168, 76)', textDecoration: 'none', fontWeight: 600, marginBottom: '24px', display: 'inline-block' }}
          className="hover:underline"
        >
          Download CSV from dubailand.gov.ae →
        </a>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px', marginTop: '16px' }}>
          {dataModules.map((mod) => (
            <div 
              key={mod.id} 
              style={{ borderRadius: '14px', padding: '20px' }}
              className="bg-white dark:bg-[#1a1f35] border border-black/[0.08] dark:border-white/[0.08]"
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <span style={{ fontSize: '24px' }}>{mod.icon}</span>
                <div>
                  <div style={{ fontSize: '15px', fontWeight: 700 }} className="text-[#1a1a2e] dark:text-[#f0f0f0]">
                    {mod.title}
                  </div>
                  {importStatuses[mod.id] ? (
                    <div style={{ fontSize: '11px', color: '#10b981' }}>
                      ✅ Imported Successfully
                    </div>
                  ) : (
                    <div style={{ fontSize: '11px' }} className="text-gray-400 dark:text-[#8892a4]">
                      ❌ Not imported
                    </div>
                  )}
                </div>
              </div>
              
              <label 
                style={{ 
                  display: 'inline-block', 
                  padding: '8px 16px', 
                  borderRadius: '8px', 
                  background: 'rgba(201, 168, 76, 0.082)', 
                  border: '1px solid rgb(201, 168, 76)', 
                  color: 'rgb(201, 168, 76)', 
                  fontSize: '12px', 
                  fontWeight: 600, 
                  cursor: 'pointer', 
                  fontFamily: '"DM Sans", "Segoe UI", system-ui, -apple-system, sans-serif', 
                  transition: '0.15s' 
                }}
                className="hover:bg-[#c9a84c]/20"
              >
                {importStatuses[mod.id] ? 'Update CSV' : 'Upload CSV'}
                <input 
                  accept=".csv" 
                  type="file" 
                  style={{ display: 'none' }} 
                  onChange={(e) => handleFileUpload(mod.id, e)}
                />
              </label>
            </div>
          ))}
        </div>

        <div 
          style={{ marginTop: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderRadius: '12px' }}
          className="bg-white dark:bg-[#1a1f35] border border-black/[0.08] dark:border-white/[0.08]"
        >
          <span style={{ fontSize: '13px' }} className="text-gray-500 dark:text-[#8892a4]">
            Storage used: {storageUsed} MB
          </span>
          <button 
            onClick={handleClearAll}
            style={{ 
              padding: '8px 16px', 
              borderRadius: '8px', 
              border: '1px solid rgba(239, 68, 68, 0.25)', 
              background: 'transparent', 
              color: 'rgb(239, 68, 68)', 
              fontSize: '12px', 
              fontWeight: 600, 
              cursor: 'pointer', 
              fontFamily: '"DM Sans", "Segoe UI", system-ui, -apple-system, sans-serif' 
            }}
            className="hover:bg-red-500/5 transition-colors"
          >
            Clear All DLD Data
          </button>
        </div>
      </div>
    </div>
  );
};

export default DLDDataManager;
