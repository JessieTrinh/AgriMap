import React, { useEffect, useRef, useState, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import MapboxDraw from '@mapbox/mapbox-gl-draw';
import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css';
import { Search, Edit3, Save, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useSearchParams } from 'next/navigation';
import CropHistoryInput, { CropEntry } from '@/components/CropHistoryInput';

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
  const draw = useRef<MapboxDraw | null>(null);
  const initialToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';
  const [mapboxToken] = useState<string>(initialToken);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchMarker = useRef<mapboxgl.Marker | null>(null);
  const debouncedSearchQuery = useDebounce(searchQuery, 500);
  
  // Projection switching
  type MapProjection = 'globe' | 'mercator';
  const [currentProjection, setCurrentProjection] = useState<MapProjection>(() => {
    if (typeof window !== 'undefined') return (localStorage.getItem('mapProjection') as MapProjection) || 'globe';
    return 'globe';
  });

  // Style switching
  type MapStyle = { id: string; name: string; url: string };
  const mapStylesList: MapStyle[] = [
    { id: 'satellite', name: 'Satellite', url: 'mapbox://styles/mapbox/satellite-streets-v12' },
    { id: 'streets', name: 'Streets', url: 'mapbox://styles/mapbox/streets-v12' },
    { id: 'outdoors', name: 'Outdoors', url: 'mapbox://styles/mapbox/outdoors-v12' },
    { id: 'light', name: 'Light', url: 'mapbox://styles/mapbox/light-v11' },
    { id: 'dark', name: 'Dark', url: 'mapbox://styles/mapbox/dark-v11' },
    { id: 'navigation-day', name: 'Navigation Day', url: 'mapbox://styles/mapbox/navigation-day-v1' },
    { id: 'navigation-night', name: 'Navigation Night', url: 'mapbox://styles/mapbox/navigation-night-v1' },
  ];
  const [currentStyle, setCurrentStyle] = useState<string>(() => {
    if (typeof window !== 'undefined') return localStorage.getItem('mapStyle') || 'satellite';
    return 'satellite';
  });

  // Drawing states
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawnPolygon, setDrawnPolygon] = useState<any>(null);
  const [fieldName, setFieldName] = useState('');
  const [cropHistory, setCropHistory] = useState<CropEntry[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const { user } = useAuth();
  const searchParams = useSearchParams();

  const handleDrawCreate = useCallback((e: any) => {
    const feature = e.features[0];
    setDrawnPolygon(feature);
  }, []);

  const handleDrawUpdate = useCallback((e: any) => {
    const feature = e.features[0];
    setDrawnPolygon(feature);
  }, []);

  useEffect(() => {
    if (!mapContainer.current) return;
    if (!mapboxToken) {
      console.warn('Mapbox token not set in NEXT_PUBLIC_MAPBOX_TOKEN');
      return;
    }
    mapboxgl.accessToken = mapboxToken;
    const selectedStyleUrl = mapStylesList.find(s => s.id === currentStyle)?.url || mapStylesList[0].url;
    
    // Check for center and zoom from URL params
    const centerParam = searchParams.get('center');
    const zoomParam = searchParams.get('zoom');
    
    let initialCenter: [number, number] = [-106.0, 52.0];
    let initialZoom = 5;
    
    if (centerParam) {
      const [lng, lat] = centerParam.split(',').map(Number);
      // Validate coordinates: lng between -180 and 180, lat between -90 and 90
      if (!isNaN(lng) && !isNaN(lat) && lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90) {
        initialCenter = [lng, lat];
      }
    }
    
    if (zoomParam) {
      const zoom = Number(zoomParam);
      if (!isNaN(zoom) && zoom >= 0 && zoom <= 22) {
        initialZoom = zoom;
      }
    }
    
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: selectedStyleUrl,
      center: initialCenter,
      zoom: initialZoom,
      projection: currentProjection as any,
    });

    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

    // Initialize Mapbox Draw
    draw.current = new MapboxDraw({
      displayControlsDefault: false,
      controls: {},
      styles: [
        // Polygon fill
        {
          'id': 'gl-draw-polygon-fill',
          'type': 'fill',
          'filter': ['all', ['==', '$type', 'Polygon'], ['!=', 'mode', 'static']],
          'paint': {
            'fill-color': '#3b82f6',
            'fill-opacity': 0.2
          }
        },
        // Polygon outline
        {
          'id': 'gl-draw-polygon-stroke-active',
          'type': 'line',
          'filter': ['all', ['==', '$type', 'Polygon'], ['!=', 'mode', 'static']],
          'paint': {
            'line-color': '#3b82f6',
            'line-width': 3
          }
        },
        // Vertex points
        {
          'id': 'gl-draw-polygon-and-line-vertex-active',
          'type': 'circle',
          'filter': ['all', ['==', 'meta', 'vertex'], ['==', '$type', 'Point']],
          'paint': {
            'circle-radius': 6,
            'circle-color': '#3b82f6'
          }
        }
      ]
    });
    map.current.addControl(draw.current);

    // Handle draw events
    map.current.on('draw.create', handleDrawCreate);
    map.current.on('draw.update', handleDrawUpdate);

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
      if (map.current) {
        map.current.off('draw.create', handleDrawCreate);
        map.current.off('draw.update', handleDrawUpdate);
      }
      searchMarker.current?.remove();
      map.current?.remove(); 
    };
  }, [mapboxToken, handleDrawCreate, handleDrawUpdate, searchParams]);

  const handleProjectionChange = (projection: MapProjection) => {
    setCurrentProjection(projection);
    if (typeof window !== 'undefined') localStorage.setItem('mapProjection', projection);
    if (map.current) {
      map.current.setProjection(projection as any);
    }
  };

  const handleStyleChange = (styleId: string) => {
    setCurrentStyle(styleId);
    if (typeof window !== 'undefined') localStorage.setItem('mapStyle', styleId);
    const styleUrl = mapStylesList.find(s => s.id === styleId)?.url;
    if (map.current && styleUrl) {
      // Completely reinitialize to avoid GL state issues
      const currentCenter = map.current.getCenter();
      const currentZoom = map.current.getZoom();
      const drawFeatures = draw.current ? draw.current.getAll() : null;
      
      // Clean up existing map
      if (draw.current) {
        try { map.current.removeControl(draw.current); } catch (e) { /* ignore */ }
      }
      map.current.remove();
      
      // Recreate map with new style
      if (mapContainer.current) {
        mapboxgl.accessToken = mapboxToken;
        map.current = new mapboxgl.Map({
          container: mapContainer.current,
          style: styleUrl,
          center: currentCenter,
          zoom: currentZoom,
          projection: currentProjection as any,
        });

        map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

        // Reinitialize Draw
        draw.current = new MapboxDraw({
          displayControlsDefault: false,
          controls: {},
          styles: [
            {
              'id': 'gl-draw-polygon-fill',
              'type': 'fill',
              'filter': ['all', ['==', '$type', 'Polygon'], ['!=', 'mode', 'static']],
              'paint': { 'fill-color': '#3b82f6', 'fill-opacity': 0.2 }
            },
            {
              'id': 'gl-draw-polygon-stroke-active',
              'type': 'line',
              'filter': ['all', ['==', '$type', 'Polygon'], ['!=', 'mode', 'static']],
              'paint': { 'line-color': '#3b82f6', 'line-width': 3 }
            },
            {
              'id': 'gl-draw-polygon-and-line-vertex-active',
              'type': 'circle',
              'filter': ['all', ['==', 'meta', 'vertex'], ['==', '$type', 'Point']],
              'paint': { 'circle-radius': 6, 'circle-color': '#3b82f6' }
            }
          ]
        });
        map.current.addControl(draw.current);

        // Restore draw features
        if (drawFeatures && drawFeatures.features && drawFeatures.features.length > 0) {
          map.current.once('load', () => {
            try {
              draw.current?.set(drawFeatures);
            } catch (e) { /* ignore */ }
          });
        }

        // Re-attach event handlers
        map.current.on('draw.create', handleDrawCreate);
        map.current.on('draw.update', handleDrawUpdate);

        // Re-add layers
        map.current.on('load', () => {
          const diseaseData = { type: 'FeatureCollection' as const, features: [] };
          map.current?.addSource('diseases', { type: 'geojson', data: diseaseData });
          map.current?.addLayer({ id: 'disease-heat', type: 'heatmap', source: 'diseases', paint: { 'heatmap-radius': 50 } });

          const tileUrl = process.env.NEXT_PUBLIC_NDVI_TILE_URL || 'https://tiles.example.com/ndvi/{z}/{x}/{y}.png';
          map.current?.addSource('ndvi-tiles', { type: 'raster', tiles: [tileUrl], tileSize: 256 });
          map.current?.addLayer({ id: 'ndvi', type: 'raster', source: 'ndvi-tiles', paint: { 'raster-opacity': 0.7 } });
          
          // Reload user fields if authenticated
          if (user) loadUserFields();
        });
      }
    }
  };

  const startDrawing = () => {
    if (!user) {
      alert('Please log in to draw field boundaries');
      return;
    }
    if (draw.current) {
      draw.current.changeMode('draw_polygon');
      setIsDrawing(true);
      setDrawnPolygon(null);
      setFieldName('');
      setCropHistory([]);
    }
  };

  const cancelDrawing = () => {
    if (draw.current) {
      draw.current.deleteAll();
      draw.current.changeMode('simple_select');
    }
    setIsDrawing(false);
    setDrawnPolygon(null);
    setFieldName('');
    setCropHistory([]);
  };

  const saveField = async () => {
    if (!drawnPolygon || !fieldName.trim()) {
      alert('Please draw a field boundary and enter a name');
      return;
    }

    // Validate crop history entries
    const validCrops = cropHistory.filter(c => c.crop_type && c.year);
    if (cropHistory.length > 0 && validCrops.length === 0) {
      alert('Please complete crop type and year for all crop entries');
      return;
    }

    setIsSaving(true);
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        alert('Please log in to save fields');
        return;
      }

      // Save field
      const response = await fetch('http://localhost:8000/api/fields/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: fieldName,
          polygon: drawnPolygon.geometry
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to save field');
      }

      const savedField = await response.json();
      const fieldId = savedField.id;

      // Save crop history if provided
      if (validCrops.length > 0) {
        for (const crop of validCrops) {
          const cropResponse = await fetch(`http://localhost:8000/api/fields/${fieldId}/add-crop/`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              ...crop,
              field: fieldId
            })
          });

          if (!cropResponse.ok) {
            console.error('Failed to save crop history entry');
          }
        }
      }

      alert(`Field "${fieldName}" saved successfully!`);
      
      // Reset drawing state
      cancelDrawing();
      
      // Reload fields to display them on the map
      loadUserFields();
    } catch (error) {
      console.error('Error saving field:', error);
      alert(error instanceof Error ? error.message : 'Failed to save field');
    } finally {
      setIsSaving(false);
    }
  };

  const loadUserFields = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) return;

      const response = await fetch('http://localhost:8000/api/fields/', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        
        // Add user's fields to the map
        if (map.current && data.features) {
          if (map.current.getSource('user-fields')) {
            (map.current.getSource('user-fields') as mapboxgl.GeoJSONSource).setData(data);
          } else {
            map.current.addSource('user-fields', {
              type: 'geojson',
              data: data
            });

            map.current.addLayer({
              id: 'user-fields-fill',
              type: 'fill',
              source: 'user-fields',
              paint: {
                'fill-color': '#10b981',
                'fill-opacity': 0.3
              }
            });

            map.current.addLayer({
              id: 'user-fields-outline',
              type: 'line',
              source: 'user-fields',
              paint: {
                'line-color': '#10b981',
                'line-width': 2
              }
            });

            // Add click handler to show field info
            map.current.on('click', 'user-fields-fill', (e) => {
              if (e.features && e.features.length > 0) {
                const feature = e.features[0];
                const props = feature.properties;
                new mapboxgl.Popup()
                  .setLngLat(e.lngLat)
                  .setHTML(`
                    <div class="p-2">
                      <h3 class="font-semibold">${props?.name || 'Field'}</h3>
                      <p class="text-sm text-gray-600">Size: ${props?.size_ha?.toFixed(2) || 'N/A'} ha</p>
                    </div>
                  `)
                  .addTo(map.current!);
              }
            });

            // Change cursor on hover
            map.current.on('mouseenter', 'user-fields-fill', () => {
              if (map.current) map.current.getCanvas().style.cursor = 'pointer';
            });
            map.current.on('mouseleave', 'user-fields-fill', () => {
              if (map.current) map.current.getCanvas().style.cursor = '';
            });
          }
        }
      }
    } catch (error) {
      console.error('Error loading fields:', error);
    }
  };

  // Load user fields when component mounts and user is logged in
  useEffect(() => {
    if (user && map.current) {
      const checkMapLoaded = () => {
        if (map.current?.loaded()) {
          loadUserFields();
        } else {
          map.current?.once('load', loadUserFields);
        }
      };
      checkMapLoaded();
    }
  }, [user]);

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
      
      {/* Draw Field Button */}
      {!isDrawing && user && (
        <div className="absolute top-3 right-11 z-10">
          <Button
            onClick={startDrawing}
            className="bg-green-600 hover:bg-green-700 text-white shadow-lg"
          >
            <Edit3 className="h-4 w-4 mr-2" />
            Draw Field
          </Button>
        </div>
      )}

      {/* Drawing Controls */}
      {isDrawing && (
        <div className="absolute top-4 right-4 z-10 bg-gray-500/30 backdrop-blur-sm border border-gray-400/50 rounded-lg shadow-lg p-4 w-96 max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-white">Draw Field Boundary</h3>
            <Button
              size="sm"
              variant="ghost"
              onClick={cancelDrawing}
              className="text-white hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          
          <p className="text-sm text-gray-200 mb-4">
            Click on the map to draw your field boundary. Double-click to finish.
          </p>

          {drawnPolygon && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-white mb-1">
                  Field Name *
                </label>
                <Input
                  type="text"
                  placeholder="e.g., North Field, Quarter Section 12"
                  value={fieldName}
                  onChange={(e) => setFieldName(e.target.value)}
                  className="w-full bg-white/90 text-gray-900 placeholder:text-gray-500"
                />
              </div>

              <CropHistoryInput 
                crops={cropHistory}
                onChange={setCropHistory}
                isNewField={true}
              />

              <div className="flex gap-2 pt-2">
                <Button
                  onClick={saveField}
                  disabled={isSaving || !fieldName.trim()}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {isSaving ? (
                    <>Saving...</>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Save Field
                    </>
                  )}
                </Button>
                <Button
                  onClick={cancelDrawing}
                  variant="outline"
                  disabled={isSaving}
                  className="bg-white/20 text-white border-gray-400/50 hover:bg-white/30"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
      
      {/* Search Box - Centered at top */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10 w-96">
        <div className="relative">
          <div className="flex gap-2 bg-gray-500/30 backdrop-blur-sm border border-gray-400/50 rounded-lg shadow-lg p-2">
            <Input
              type="text"
              placeholder="Search for a place..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleKeyPress}
              className="flex-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500 bg-white/90 text-gray-900 placeholder:text-gray-500"
            />
            <Button 
              size="icon"
              variant="ghost"
              className={isSearching ? 'animate-pulse' : ''}
            >
              <Search className="h-4 w-4 text-white" />
            </Button>
          </div>
          
          {/* Search Results Dropdown */}
          {searchResults.length > 0 && (
            <div className="absolute top-full mt-2 w-full bg-gray-500/30 backdrop-blur-sm border border-gray-400/50 rounded-lg shadow-lg max-h-64 overflow-y-auto">
              {searchResults.map((result, index) => (
                <button
                  key={index}
                  onClick={() => handleSelectResult(result)}
                  className="w-full text-left px-4 py-3 hover:bg-white/20 border-b border-gray-400/30 last:border-b-0 transition-colors text-white"
                >
                  <div className="font-medium text-sm">{result.text}</div>
                  <div className="text-xs text-gray-300">{result.place_name}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Map Controls - bottom left */}
      <Card className="absolute bottom-2 left-1 z-10 bg-gray-500/30 backdrop-blur-sm border border-gray-400/50 p-3 space-y-4 w-64 shadow-lg">
        <div className="space-y-2">
          <Label htmlFor="style-select" className="text-sm font-semibold text-white">Map Style</Label>
          <Select value={currentStyle} onValueChange={handleStyleChange}>
            <SelectTrigger id="style-select" className="w-full">
              <SelectValue placeholder="Select style" />
            </SelectTrigger>
            <SelectContent>
              {mapStylesList.map((style) => (
                <SelectItem key={style.id} value={style.id}>
                  {style.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="projection-select" className="text-sm font-semibold text-white">Projection</Label>
          <Select value={currentProjection} onValueChange={(value) => handleProjectionChange(value as MapProjection)}>
            <SelectTrigger id="projection-select" className="w-full">
              <SelectValue placeholder="Select projection" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="globe">Globe</SelectItem>
              <SelectItem value="mercator">Mercator</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>
    </div>
  );
};

export default DiseaseMap;
