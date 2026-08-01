import React from 'react';
import { 
  FileText, Share2, FileSpreadsheet 
} from 'lucide-react';
import { useToast } from '../../../../context/ToastContext';
import { TABLE_METRICS } from './CompareHelpers';

const ExportTab = ({ projects }) => {
  const { addToast } = useToast();

  const handleCSV = () => {
    const headers = ["Metric", ...projects.map(p => p.t)].join(",");
    const rows = TABLE_METRICS.map(({ key, fn }) => {
      const vals = projects.map(p => {
        let v = fn(p);
        return `"${String(v).replace(/"/g, '""')}"`;
      });
      return [key, ...vals].join(",");
    });
    const csv = [headers, ...rows].join("\n");
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Project_Comparison_${new Date().toLocaleDateString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast("CSV export started!", "success");
  };

  const fallbackCopyText = (text) => {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-999999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      addToast("Comparison link copied to clipboard!", "success");
    } catch (err) {
      console.error('Fallback copy failed', err);
      addToast("Failed to copy link.", "error");
    }
    document.body.removeChild(textArea);
  };

  const handleCopyLink = () => {
    const ids = projects.map(p => p.i).join(',');
    const url = `${window.location.origin}/projects/compare?compare=${ids}`;
    
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(url)
        .then(() => addToast("Comparison link copied to clipboard!", "success"))
        .catch(() => fallbackCopyText(url));
    } else {
      fallbackCopyText(url);
    }
  };

  const exports = [
    { 
      icon: FileText, 
      label: 'PDF Report',  
      sub: 'Download PDF',  
      desc: 'Export a branded comparison report with all metrics', 
      accent: '#3b82f6',
      bgLight: 'rgba(59, 130, 246, 0.04)',
      bgDark: 'rgba(59, 130, 246, 0.02)',
      borderLight: 'rgba(59, 130, 246, 0.15)',
      borderDark: 'rgba(59, 130, 246, 0.1)',
      onClick: () => window.print() 
    },
    { 
      icon: Share2, 
      label: 'Shareable Link', 
      sub: 'Copy URL',    
      desc: 'Generate a unique link to share this comparison with clients', 
      accent: '#ccab59',
      bgLight: 'rgba(204, 171, 89, 0.04)',
      bgDark: 'rgba(204, 171, 89, 0.02)',
      borderLight: 'rgba(204, 171, 89, 0.15)',
      borderDark: 'rgba(204, 171, 89, 0.1)',
      onClick: handleCopyLink 
    },
    { 
      icon: FileSpreadsheet, 
      label: 'Data Export',  
      sub: 'Download CSV',  
      desc: 'Download all comparison data as a spreadsheet for Excel', 
      accent: '#10b981',
      bgLight: 'rgba(16, 185, 129, 0.04)',
      bgDark: 'rgba(16, 185, 129, 0.02)',
      borderLight: 'rgba(16, 185, 129, 0.15)',
      borderDark: 'rgba(16, 185, 129, 0.1)',
      onClick: handleCSV 
    },
  ];

  return (
    <div className="export-tab-container animate-in fade-in duration-500">
      <style dangerouslySetInnerHTML={{ __html: `
        .export-tab-container {
          display: grid;
          gap: 1rem;
          padding: 1.25rem;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        }
 
        .export-card {
          border-radius: 16px;
          border: 1px solid;
          padding: 1.75rem 1.25rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          cursor: pointer;
          position: relative;
          overflow: hidden;
          transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
          box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.02);
        }
 
        .dark .export-card {
          box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.3);
        }
 
        .export-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 24px 48px -15px rgba(0, 0, 0, 0.08);
          background: rgba(255, 255, 255, 0.95);
        }
 
        .dark .export-card:hover {
          box-shadow: 0 24px 48px -15px rgba(0, 0, 0, 0.5);
          background: rgba(15, 23, 42, 0.4);
        }
 
        /* Ambient glowing circles */
        .ambient-glow {
          position: absolute;
          top: -24px;
          right: -24px;
          width: 96px;
          height: 96px;
          border-radius: 50%;
          opacity: 0.04;
          filter: blur(10px);
          transition: all 0.5s;
        }
 
        .export-card:hover .ambient-glow {
          opacity: 0.15;
          transform: scale(2.2);
        }
 
        .export-icon-container {
          width: 52px;
          height: 52px;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1rem;
          transition: all 0.3s;
        }
 
        .export-card:hover .export-icon-container {
          transform: scale(1.1) rotate(2deg);
        }
 
        .export-button {
          margin-top: 1.25rem;
          padding: 0.45rem 1rem;
          border-radius: 99px;
          background: #ffffff;
          border: 1px solid rgba(226, 232, 240, 0.8);
          font-size: 9.5px;
          font-weight: 900;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #64748b;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
 
        .dark .export-button {
          background: #1e293b;
          border-color: rgba(71, 85, 105, 0.3);
          color: #94a3b8;
        }
 
        .export-card:hover .export-button {
          color: #ffffff;
          border-color: transparent;
        }
      `}} />
 
      {exports.map(exp => (
        <button
          key={exp.label}
          onClick={exp.onClick}
          className="export-card"
          style={{
            borderColor: exp.borderLight,
            backgroundColor: exp.bgLight,
            color: exp.accent,
            '--card-accent': exp.accent
          }}
        >
          {/* Ambient Glow */}
          <div className="ambient-glow" style={{ backgroundColor: exp.accent }} />
 
          {/* Styled Icon */}
          <div 
            className="export-icon-container" 
            style={{ 
              backgroundColor: `${exp.accent}12`,
              color: exp.accent
            }}
          >
            <exp.icon size={26} strokeWidth={1.75} />
          </div>
 
          <p className="text-[16px] font-black text-slate-800 dark:text-white mb-1.5 tracking-tight">
            {exp.label}
          </p>
          
          <p className="text-[9.5px] font-black uppercase tracking-widest mb-2.5 opacity-80" style={{ color: exp.accent }}>
            {exp.sub}
          </p>
 
          <p className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-relaxed px-2">
            {exp.desc}
          </p>
 
          <div 
            className="export-button"
            style={{
              '--hover-bg': exp.accent
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = exp.accent;
              e.currentTarget.style.color = '#ffffff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '';
              e.currentTarget.style.color = '';
            }}
          >
            Generate Now <span className="translate-x-0 group-hover:translate-x-1 transition-transform">→</span>
          </div>
        </button>
      ))}
    </div>
  );
};

export default ExportTab;

