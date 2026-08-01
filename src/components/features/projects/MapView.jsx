import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { getCommunityCoordinates } from '../../../services/projectsApi';

// Dubai area coordinates for known communities (fallback)
const areaCoords = {
  'The Heights Country Club and Wellness': [25.0657, 55.1713],
  'DAMAC Islands 2': [24.9857, 55.0742],
  'Dubai Creek Harbour': [25.2048, 55.3708],
  'Dubai Hills Estate': [25.1124, 55.2708],
  'Business Bay': [25.1855, 55.2796],
  'Downtown Dubai': [25.1972, 55.2744],
  'Jumeirah Village Circle': [25.0600, 55.2102],
};

const DEFAULT_COORDS = [25.2048, 55.2708]; // Dubai center

const MapView = ({ projects, onProjectClick }) => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [leafletLoaded, setLeafletLoaded] = useState(false);
  const [selectedArea, setSelectedArea] = useState(null);
  const [dbAreaCoords, setDbAreaCoords] = useState({});

  // Fetch dynamic community coordinates centroids on mount
  useEffect(() => {
    const fetchCoords = async () => {
      try {
        const response = await getCommunityCoordinates();
        const coordsList = response?.data || [];
        const coordsMap = {};
        coordsList.forEach((item) => {
          if (item.name && item.coordinates && item.coordinates.length === 2) {
            coordsMap[item.name] = item.coordinates;
          }
        });
        setDbAreaCoords(coordsMap);
      } catch (err) {
        console.error('[MapView] Error loading dynamic community coordinates:', err);
      }
    };
    fetchCoords();
  }, []);

  // Dynamic coordinates precomputation based on project averages per community
  const communityCenters = useMemo(() => {
    const centers = {};
    const counts = {};

    projects.forEach((p) => {
      const comm = p.location?.community || p.c;
      const coords = p.location?.coordinates || p.coordinates || p._raw?.coordinates;
      if (comm && coords && coords.length === 2 && !isNaN(coords[0])) {
        if (!centers[comm]) {
          centers[comm] = [0, 0];
          counts[comm] = 0;
        }
        centers[comm][0] += coords[0];
        centers[comm][1] += coords[1];
        counts[comm] += 1;
      }
    });

    const finalCenters = {};
    Object.keys(centers).forEach((comm) => {
      finalCenters[comm] = [
        centers[comm][0] / counts[comm],
        centers[comm][1] / counts[comm],
      ];
    });

    return finalCenters;
  }, [projects]);

  // Coordinate lookup helper
  const getCoords = useCallback((project) => {
    const comm = project.location?.community || project.c || '';
    return communityCenters[comm] || dbAreaCoords[comm] || areaCoords[comm] || DEFAULT_COORDS;
  }, [communityCenters, dbAreaCoords]);

  // Dynamically compute the top communities based on currently active projects
  const dynamicTopAreas = useMemo(() => {
    const counts = {};
    projects.forEach((p) => {
      const comm = p.location?.community || p.c || '';
      if (comm && comm.trim()) {
        counts[comm] = (counts[comm] || 0) + 1;
      }
    });

    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15); // Show top 15 active areas
  }, [projects]);

  // Reset selectedArea if no projects belong to it after parent filtering
  useEffect(() => {
    if (selectedArea) {
      const hasProjectsInArea = projects.some(p => (p.location?.community || p.c) === selectedArea);
      if (!hasProjectsInArea) {
        setSelectedArea(null);
      }
    }
  }, [projects, selectedArea]);

  useEffect(() => {
    if (window.L && window.L.MarkerClusterGroup) {
      setLeafletLoaded(true);
      return;
    }

    const loadScript = (src) => new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });

    const loadStyle = (href) => {
      const l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = href;
      document.head.appendChild(l);
    };

    const startLoading = async () => {
      try {
        // 1. Load Leaflet CSS and JS
        loadStyle('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css');
        await loadScript('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js');
        
        // 2. Load MarkerCluster CSS and JS (depends on Leaflet)
        loadStyle('https://unpkg.com/leaflet.markercluster@1.4.1/dist/MarkerCluster.css');
        loadStyle('https://unpkg.com/leaflet.markercluster@1.4.1/dist/MarkerCluster.Default.css');
        await loadScript('https://unpkg.com/leaflet.markercluster@1.4.1/dist/leaflet.markercluster.js');
        
        setLeafletLoaded(true);
      } catch (err) {
        console.error('Failed to load map libraries:', err);
      }
    };

    startLoading();
  }, []);

  useEffect(() => {
    if (!leafletLoaded || !mapRef.current || !projects.length) return;

    // Clean up previous instance
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const L = window.L;
    if (!L || !L.MarkerClusterGroup) return; // double check for race conditions
    const map = L.map(mapRef.current, {
      center: [25.2, 55.27],
      zoom: 11,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    // Custom gold div icon
    const goldIcon = L.divIcon({
      html: `<div style="width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 35%, #f0d080, #b89146);border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,0.3);"></div>`,
      className: '',
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });

    // Create Cluster Group
    const markers = L.markerClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 40,
    });
    
    const bounds = L.latLngBounds();
    let hasValidMarkers = false;

    // Filter projects dynamically if a community pill is clicked
    const visibleProjects = selectedArea
      ? projects.filter(p => (p.location?.community || p.c) === selectedArea)
      : projects;

    // Add markers
    visibleProjects.forEach((project) => {
      const coords = project.location?.coordinates || project.coordinates || project._raw?.coordinates || getCoords(project);
      if (coords && coords.length === 2 && !isNaN(coords[0])) {
        const marker = L.marker(coords, { icon: goldIcon });
        
        const title = project.title || project.t || 'Unnamed Project';
        const coverImage = project.media?.coverImage || project.cv || 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=200';
        const priceText = project.price ? 'AED ' + (project.price / 1e6).toFixed(1) + 'M' : (project.p ? 'AED ' + (project.p / 1e6).toFixed(1) + 'M' : 'TBD');
        const developerName = project.developer?.name || project.d || 'Unknown Developer';
        const id = project.id || project.i;

        marker.bindPopup(`
          <div style="font-family:sans-serif;min-width:180px;padding:4px;">
            <div style="height:100px;margin-bottom:8px;border-radius:6px;overflow:hidden;background:#f8f6f0;">
              <img src="${coverImage}" style="width:100%;height:100%;object-fit:cover;" onerror="this.src='https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=200'"/>
            </div>
            <strong style="font-size:14px;color:#1e293b;display:block;margin-bottom:2px;">${title}</strong>
            <div style="color:#b89146;font-weight:700;font-size:13px;margin-bottom:4px;">${priceText}</div>
            <div style="font-size:11px;color:#64748b;margin-bottom:8px;">by ${developerName}</div>
            <button id="marker-btn-${id}" style="width:100%;background:#ccab59;color:#fff;border:none;padding:6px;border-radius:4px;font-weight:bold;cursor:pointer;font-size:11px;">View Project Details</button>
          </div>
        `, { closeButton: false, offset: [0, -5] });

        marker.on('popupopen', () => {
          const btn = document.getElementById(`marker-btn-${id}`);
          if (btn) btn.onclick = () => onProjectClick(project);
        });

        markers.addLayer(marker);
        bounds.extend(coords);
        hasValidMarkers = true;
      }
    });

    map.addLayer(markers);
    
    if (hasValidMarkers) {
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
    }

    mapInstanceRef.current = map;
    return () => { 
      if (mapInstanceRef.current) mapInstanceRef.current.remove(); 
      mapInstanceRef.current = null; 
    };
  }, [leafletLoaded, projects, selectedArea, getCoords]);

  return (
    <div>
      {/* Map Container */}
      <div
        ref={mapRef}
        className="w-full rounded-2xl overflow-hidden border border-[#ece7d9] dark:border-slate-800 relative z-0"
        style={{ height: '480px' }}
      >
        {!leafletLoaded && (
          <div className="w-full h-full flex items-center justify-center bg-slate-100 dark:bg-slate-800">
            <p className="text-slate-400 text-sm">Loading map…</p>
          </div>
        )}
      </div>

      {/* Dynamic Community Filters (Area Pills) */}
      {dynamicTopAreas.length > 0 && (
        <div className="mt-4">
          <p className="text-[12px] font-semibold text-slate-500 dark:text-slate-400 mb-2">
            Active Communities ({dynamicTopAreas.length}):
          </p>
          <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto pr-1">
            {dynamicTopAreas.map((area) => {
              const isSelected = selectedArea === area.name;
              return (
                <button
                  key={area.name}
                  onClick={() => setSelectedArea(isSelected ? null : area.name)}
                  className={`px-3 py-1.5 rounded-full border text-[11px] font-[600] transition-all duration-200 whitespace-nowrap ${
                    isSelected
                      ? 'bg-brand-primary text-black border-brand-primary font-bold shadow-md shadow-brand-primary/10'
                      : 'border-[#ece7d9] dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-600 dark:text-slate-300 hover:border-[#ccab59] hover:text-[#a38847]'
                  }`}
                >
                  {area.name} ({area.count})
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Info footer */}
      <div className="mt-3 flex items-center justify-between text-[12px] text-slate-400 dark:text-slate-500">
        <p>
          Showing {selectedArea ? projects.filter(p => (p.location?.community || p.c) === selectedArea).length : projects.length} of {projects.length} projects.
        </p>
        {selectedArea && (
          <button 
            onClick={() => setSelectedArea(null)}
            className="text-brand-primary font-semibold hover:underline"
          >
            Clear Community Filter
          </button>
        )}
      </div>
    </div>
  );
};

export default MapView;

