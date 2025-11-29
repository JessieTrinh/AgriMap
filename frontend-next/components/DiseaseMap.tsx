import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

// Adapted from existing Vite app; uses NEXT_PUBLIC_MAPBOX_TOKEN
const DiseaseMap: React.FC = () => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const initialToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';
  const [mapboxToken] = useState<string>(initialToken);

  useEffect(() => {
    if (!mapContainer.current) return;
    if (!mapboxToken) {
      console.warn('Mapbox token not set in NEXT_PUBLIC_MAPBOX_TOKEN');
      return;
    }
    mapboxgl.accessToken = mapboxToken;
    const mapStyles = 'mapbox://styles/mapbox/satellite-streets-v12';
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: mapStyles,
      center: [-106.0, 52.0],
      zoom: 5,
    });

    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

    map.current.on('load', () => {
      // Add simple placeholder layers (disease heat + NDVI tile placeholder)
      const diseaseData: GeoJSON.FeatureCollection = { type: 'FeatureCollection', features: [] };
      map.current?.addSource('diseases', { type: 'geojson', data: diseaseData });
      map.current?.addLayer({ id: 'disease-heat', type: 'heatmap', source: 'diseases', paint: { 'heatmap-radius': 50 } });

      // NDVI raster tile placeholder (configurable via env)
      const tileUrl = process.env.NEXT_PUBLIC_NDVI_TILE_URL || 'https://tiles.example.com/ndvi/{z}/{x}/{y}.png';
      map.current?.addSource('ndvi-tiles', { type: 'raster', tiles: [tileUrl], tileSize: 256 });
      map.current?.addLayer({ id: 'ndvi', type: 'raster', source: 'ndvi-tiles', paint: { 'raster-opacity': 0.7 } });
    });

    return () => { map.current?.remove(); };
  }, [mapboxToken]);

  return <div ref={mapContainer} className="w-full h-full" />;
};

export default DiseaseMap;
