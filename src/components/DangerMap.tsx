'use client';

import React, { useEffect, useRef } from 'react';
import { SafetyAlert, ALERT_TYPES, ALERT_COLORS } from '../lib/types';

interface MapProps {
  alerts: SafetyAlert[];
  center: [number, number];
  zoom?: number;
  activeFilter: string | 'all';
  onMapClick?: (lat: number, lng: number) => void;
}

export default function DangerMap({ alerts, center, zoom = 14, activeFilter, onMapClick }: MapProps) {
  const mapRef = useRef<any>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersLayerRef = useRef<any>(null);
  const heatLayerRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const L = (window as any).L;
    if (!L || mapInstanceRef.current) return;

    // Initialize map
    const map = L.map(mapRef.current!, {
      center,
      zoom,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
      maxZoom: 18,
    }).addTo(map);

    if (onMapClick) {
      map.on('click', (e: any) => {
        onMapClick(e.latlng.lat, e.latlng.lng);
      });
    }

    mapInstanceRef.current = map;
    markersLayerRef.current = L.layerGroup().addTo(map);
  }, []);

  // Update markers and heatmap when alerts change
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const L = (window as any).L;
    if (!L || !mapInstanceRef.current) return;

    const map = mapInstanceRef.current;
    markersLayerRef.current?.clearLayers();

    const filtered = activeFilter === 'all'
      ? alerts
      : alerts.filter(a => a.type === activeFilter);

    filtered.forEach(alert => {
      const alertType = ALERT_TYPES.find(t => t.value === alert.type);
      const color = ALERT_COLORS[alert.type] || '#64748b';
      const icon = alertType?.icon || '🚨';

      // Create custom div icon
      const divIcon = L.divIcon({
        className: '',
        html: `
          <div style="
            width: 36px; height: 36px;
            background: ${color};
            border: 3px solid white;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            box-shadow: 0 4px 12px ${color}80;
            display: flex; align-items: center; justify-content: center;
          ">
            <span style="transform: rotate(45deg); font-size: 14px;">${icon}</span>
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 36],
        popupAnchor: [0, -36],
      });

      const minutesAgo = Math.floor((Date.now() - new Date(alert.created_at).getTime()) / 60000);
      const timeLabel = minutesAgo < 60
        ? `il y a ${minutesAgo} min`
        : `il y a ${Math.floor(minutesAgo / 60)}h`;

      const marker = L.marker([alert.latitude, alert.longitude], { icon: divIcon });
      marker.bindPopup(`
        <div style="min-width: 200px; font-family: Inter, system-ui, sans-serif;">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 10px;">
            <span style="font-size: 20px;">${icon}</span>
            <strong style="font-size: 14px;">${alertType?.label || 'Danger'}</strong>
          </div>
          ${alert.description ? `<p style="font-size: 13px; color: #94a3b8; margin-bottom: 8px; line-height: 1.5;">${alert.description}</p>` : ''}
          <div style="display: flex; justify-content: space-between; font-size: 11px; color: #64748b;">
            <span>${alert.reporter_name || 'Étudiante'}</span>
            <span>${timeLabel}</span>
          </div>
        </div>
      `);

      markersLayerRef.current.addLayer(marker);
    });
  }, [alerts, activeFilter]);

  return (
    <div
      ref={mapRef}
      style={{ width: '100%', height: '100%', borderRadius: 'inherit', zIndex: 1 }}
    />
  );
}
