import React, { useEffect, useRef, useState, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

// Debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// Adapted from existing Vite app; uses NEXT_PUBLIC_MAPBOX_TOKEN
const DiseaseMap: React.FC = () => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const initialToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';
  const [mapboxToken] = useState<string>(initialToken);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchMarker = useRef<mapboxgl.Marker | null>(null);
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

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
      const diseaseData = { type: 'FeatureCollection' as const, features: [] };
      map.current?.addSource('diseases', { type: 'geojson', data: diseaseData });
      map.current?.addLayer({ id: 'disease-heat', type: 'heatmap', source: 'diseases', paint: { 'heatmap-radius': 50 } });

      // NDVI raster tile placeholder (configurable via env)
      const tileUrl = process.env.NEXT_PUBLIC_NDVI_TILE_URL || 'https://tiles.example.com/ndvi/{z}/{x}/{y}.png';
      map.current?.addSource('ndvi-tiles', { type: 'raster', tiles: [tileUrl], tileSize: 256 });
      map.current?.addLayer({ id: 'ndvi', type: 'raster', source: 'ndvi-tiles', paint: { 'raster-opacity': 0.7 } });
    });

    return () => { 
      searchMarker.current?.remove();
      map.current?.remove(); 
    };
  }, [mapboxToken]);

  // Auto-search when user types (debounced)
  useEffect(() => {
    if (debouncedSearchQuery.trim().length >= 3 && mapboxToken) {
      performSearch(debouncedSearchQuery);
    } else {
      setSearchResults([]);
    }
  }, [debouncedSearchQuery, mapboxToken]);

  const performSearch = async (query: string) => {
    if (!query.trim()) return;
    
    setIsSearching(true);
    try {
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${mapboxToken}&proximity=-106,52&limit=5`
      );
      const data = await response.json();
      setSearchResults(data.features || []);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectResult = (result: any) => {
    if (!map.current) return;
    
    const [lng, lat] = result.center;
    
    // Fly to location
    map.current.flyTo({
      center: [lng, lat],
      zoom: result.place_type[0] === 'address' ? 15 : 12,
      duration: 2000
    });
    
    // Remove old marker if exists
    searchMarker.current?.remove();
    
    // Add marker
    searchMarker.current = new mapboxgl.Marker({ color: '#ef4444' })
      .setLngLat([lng, lat])
      .setPopup(
        new mapboxgl.Popup({ offset: 25 })
          .setHTML(`<h3 class="font-semibold">${result.place_name}</h3>`)
      )
      .addTo(map.current);
    
    // Clear search
    setSearchResults([]);
    setSearchQuery('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && searchResults.length > 0) {
      handleSelectResult(searchResults[0]);
    } else if (e.key === 'Escape') {
      setSearchResults([]);
    }
  };

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainer} className="w-full h-full" />
      
      {/* Search Box - Centered at top */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10 w-96">
        <div className="relative">
          <div className="flex gap-2 bg-white rounded-lg shadow-lg p-2">
            <Input
              type="text"
              placeholder="Search for a place..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleKeyPress}
              className="flex-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500 text-gray-500"
            />
            <Button 
              size="icon"
              variant="ghost"
              className={isSearching ? 'animate-pulse' : ''}
            >
              <Search className="h-4 w-4" />
            </Button>
          </div>
          
          {/* Search Results Dropdown */}
          {searchResults.length > 0 && (
            <div className="absolute top-full mt-2 w-full bg-white rounded-lg shadow-lg max-h-64 overflow-y-auto">
              {searchResults.map((result, index) => (
                <button
                  key={index}
                  onClick={() => handleSelectResult(result)}
                  className="w-full text-left px-4 py-3 hover:bg-gray-100 border-b last:border-b-0 transition-colors"
                >
                  <div className="font-medium text-sm">{result.text}</div>
                  <div className="text-xs text-gray-500">{result.place_name}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DiseaseMap;
