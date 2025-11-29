import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { ChevronDown } from 'lucide-react';

interface DiseaseMapProps {
  apiKey?: string;
  selectedDiseases?: string[];
  selectedWeather?: string[];
}

type MapStyle = {
  id: string;
  name: string;
  url: string;
};

type MapProjection = 'globe' | 'mercator';

type DiseaseType = 'blight' | 'rust' | 'wilt' | 'virus';
type WeatherType = 'temperature' | 'precipitation' | 'wind';

const DiseaseMap: React.FC<DiseaseMapProps> = ({ apiKey, selectedDiseases = [], selectedWeather = [] }) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  // Prefer explicit prop, then Vite env var `VITE_MAPBOX_TOKEN`, otherwise prompt
  const envToken = (import.meta.env as any).VITE_MAPBOX_TOKEN || '';
  const initialToken = apiKey || envToken || '';
  const [mapboxToken, setMapboxToken] = useState<string>(initialToken);
  const [showTokenInput, setShowTokenInput] = useState<boolean>(!initialToken);
  const [locating, setLocating] = useState<boolean>(false);

  // Disease and Weather selections
  const [activeDiseases, setActiveDiseases] = useState<DiseaseType[]>(['blight', 'rust', 'wilt', 'virus']);
  const [activeWeather, setActiveWeather] = useState<WeatherType[]>([]);

  const diseaseOptions: { id: DiseaseType; label: string }[] = [
    { id: 'blight', label: 'Blight' },
    { id: 'rust', label: 'Rust' },
    { id: 'wilt', label: 'Wilt' },
    { id: 'virus', label: 'Mosaic Virus' },
  ];

  const weatherOptions: { id: WeatherType; label: string }[] = [
    { id: 'temperature', label: 'Temperature' },
    { id: 'precipitation', label: 'Precipitation' },
    { id: 'wind', label: 'Wind' },
  ];

  // Available map styles
  const mapStyles: MapStyle[] = [
    { id: 'satellite', name: 'Satellite', url: 'mapbox://styles/mapbox/standard-satellite' },
    { id: 'streets', name: 'Streets', url: 'mapbox://styles/mapbox/streets-v12' },
    { id: 'outdoors', name: 'Outdoors', url: 'mapbox://styles/mapbox/outdoors-v12' },
    { id: 'light', name: 'Light', url: 'mapbox://styles/mapbox/light-v11' },
    { id: 'dark', name: 'Dark', url: 'mapbox://styles/mapbox/dark-v11' },
    { id: 'navigation-day', name: 'Navigation Day', url: 'mapbox://styles/mapbox/navigation-day-v1' },
    { id: 'navigation-night', name: 'Navigation Night', url: 'mapbox://styles/mapbox/navigation-night-v1' },
  ];

  const [currentStyle, setCurrentStyle] = useState<string>(() => {
    return localStorage.getItem('mapStyle') || 'satellite';
  });
  const [currentProjection, setCurrentProjection] = useState<MapProjection>(() => {
    return (localStorage.getItem('mapProjection') as MapProjection) || 'globe';
  });

  // Selected country and its weather info shown after clicking the map
  const [selectedCountry, setSelectedCountry] = useState<{
    name: string;
    lat?: number;
    lon?: number;
    loading?: boolean;
    weather?: { temperature?: number | null; precipitation?: number | null; wind?: number | null };
  } | null>(null);

  useEffect(() => {
    if (!mapboxToken || showTokenInput) {
      return;
    }

    if (!mapContainer.current) {
      console.log('Container not ready, will retry...');
      return;
    }

    console.log('Container ready, initializing map...');

    console.log('Initializing map with token:', mapboxToken.substring(0, 20) + '...');
    
    try {
      mapboxgl.accessToken = mapboxToken;
    
      const selectedStyleUrl = mapStyles.find(s => s.id === currentStyle)?.url || mapStyles[0].url;

      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: selectedStyleUrl,
        projection: currentProjection as any,
        zoom: 2.5,
        center: [30, 15],
        pitch: 0,
        bearing: 0 //Its like up vector of the camera. 0 means straight up (just notice the compass)
      });

      map.current.addControl(
        new mapboxgl.NavigationControl({
          visualizePitch: true,
          showCompass: true
        }),
        'top-right'
      );

      // Add Mapbox Geolocate control (places a button that requests location)
      try {
        const geolocateControl = new mapboxgl.GeolocateControl({
          positionOptions: { enableHighAccuracy: true },
          trackUserLocation: false,
          showUserHeading: true,
          fitBoundsOptions: { maxZoom: 14 },
        } as any);

        map.current.addControl(geolocateControl, 'top-right');

        // When the browser returns a position, zoom to it (override default fitBounds zoom)
        map.current.on('geolocate', (e: any) => {
          try {
            const coords = e?.coords || (e as GeolocationPosition)?.coords;
            if (!coords) return;
            const lng = coords.longitude;
            const lat = coords.latitude;
            map.current?.easeTo({ center: [lng, lat], zoom: 12, duration: 1000 });
          } catch (err) {
            console.error('Error handling geolocate event', err);
          }
        });
      } catch (err) {
        // Geolocate control may not be available in some mapbox-gl builds/types — fail gracefully
        console.warn('Could not add GeolocateControl', err);
      }

      // map.current.scrollZoom.disable();

      map.current.on('style.load', () => {
        // map.current?.setFog({
        //   color: 'rgba(7, 55, 139, 1)',
        //   'high-color': 'rgba(243, 4, 4, 1)',
        //   'horizon-blend': 0.4,
        // });

        // Add sample disease data points
        let diseaseData: GeoJSON.FeatureCollection = {
          type: 'FeatureCollection',
          features: [
            // Blight hotspots
            { type: 'Feature', properties: { disease: 'blight', intensity: 0.9 }, geometry: { type: 'Point', coordinates: [-95, 40] } },
            { type: 'Feature', properties: { disease: 'blight', intensity: 0.7 }, geometry: { type: 'Point', coordinates: [-100, 35] } },
            { type: 'Feature', properties: { disease: 'blight', intensity: 0.8 }, geometry: { type: 'Point', coordinates: [5, 50] } },
            
            // Rust hotspots
            { type: 'Feature', properties: { disease: 'rust', intensity: 0.8 }, geometry: { type: 'Point', coordinates: [-75, 10] } },
            { type: 'Feature', properties: { disease: 'rust', intensity: 0.6 }, geometry: { type: 'Point', coordinates: [25, -10] } },
            { type: 'Feature', properties: { disease: 'rust', intensity: 0.9 }, geometry: { type: 'Point', coordinates: [80, 25] } },
            
            // Wilt hotspots
            { type: 'Feature', properties: { disease: 'wilt', intensity: 0.7 }, geometry: { type: 'Point', coordinates: [120, -25] } },
            { type: 'Feature', properties: { disease: 'wilt', intensity: 0.85 }, geometry: { type: 'Point', coordinates: [135, -30] } },
            { type: 'Feature', properties: { disease: 'wilt', intensity: 0.6 }, geometry: { type: 'Point', coordinates: [-60, -15] } },
            
            // Virus hotspots
            { type: 'Feature', properties: { disease: 'virus', intensity: 0.75 }, geometry: { type: 'Point', coordinates: [15, 10] } },
            { type: 'Feature', properties: { disease: 'virus', intensity: 0.9 }, geometry: { type: 'Point', coordinates: [75, 30] } },
            { type: 'Feature', properties: { disease: 'virus', intensity: 0.65 }, geometry: { type: 'Point', coordinates: [-120, 50] } },
          ],
        };

        // Filter disease features based on selectedDiseases prop if provided
        if (activeDiseases && activeDiseases.length > 0) {
          diseaseData = {
            type: 'FeatureCollection',
            features: diseaseData.features.filter((f: any) => activeDiseases.includes(f.properties.disease)),
          };
        }

        map.current?.addSource('diseases', {
          type: 'geojson',
          data: diseaseData,
        });

        // Add disease heatmap layer
        map.current?.addLayer({
          id: 'disease-heat',
          type: 'heatmap',
          source: 'diseases',
          paint: {
            'heatmap-weight': ['get', 'intensity'],
            'heatmap-intensity': 1.5,
            'heatmap-color': [
              'interpolate',
              ['linear'],
              ['heatmap-density'],
              0, 'rgba(0, 0, 0, 0)',
              0.2, 'rgba(65, 105, 225, 0.5)',
              0.4, 'rgba(0, 255, 127, 0.6)',
              0.6, 'rgba(255, 255, 0, 0.7)',
              0.8, 'rgba(255, 165, 0, 0.8)',
              1, 'rgba(255, 0, 0, 0.9)',
            ],
            'heatmap-radius': 50,
            'heatmap-opacity': 0.8,
          },
        });

        // Helper to fetch weather grid data from Open-Meteo
        async function fetchWeatherGrid(type: string) {
          const lats = [-60, -30, 0, 30, 60];
          const lons = [-150, -90, -30, 30, 90, 150];
          const points: Array<{lat:number,lon:number}> = [];
          lats.forEach((lat) => lons.forEach((lon) => points.push({lat, lon})));

          const results: Array<{lat:number, lon:number, value:number | null}> = [];

          const today = new Date();
          const yyyy = today.getUTCFullYear();
          const mm = String(today.getUTCMonth()+1).padStart(2,'0');
          const dd = String(today.getUTCDate()).padStart(2,'0');
          const dateStr = `${yyyy}-${mm}-${dd}`;

          await Promise.all(points.map(async (p) => {
            try {
              if (type === 'temperature' || type === 'wind') {
                const url = `https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current_weather=true`;
                const r = await fetch(url);
                const j = await r.json();
                if (j && j.current_weather) {
                  const value = type === 'temperature' ? j.current_weather.temperature : j.current_weather.windspeed;
                  results.push({lat: p.lat, lon: p.lon, value});
                } else {
                  results.push({lat: p.lat, lon: p.lon, value: null});
                }
              } else if (type === 'precipitation') {
                const url = `https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&hourly=precipitation&start_date=${dateStr}&end_date=${dateStr}&timezone=UTC`;
                const r = await fetch(url);
                const j = await r.json();
                if (j && j.hourly && Array.isArray(j.hourly.precipitation)) {
                  const arr = j.hourly.precipitation;
                  const value = arr.length ? arr[arr.length - 1] : null;
                  results.push({lat: p.lat, lon: p.lon, value});
                } else {
                  results.push({lat: p.lat, lon: p.lon, value: null});
                }
              }
            } catch (e) {
              console.error('Weather fetch error', e);
              results.push({lat: p.lat, lon: p.lon, value: null});
            }
          }));

          const features = results
            .filter((r) => r.value !== null)
            .map((r) => ({ type: 'Feature', properties: { value: r.value }, geometry: { type: 'Point', coordinates: [r.lon, r.lat] } }));

          return {
            type: 'FeatureCollection',
            features,
          } as GeoJSON.FeatureCollection;
        }

        // Add or update weather layers based on selectedWeather prop
        async function ensureWeatherLayers() {
          const types = activeWeather || [];
          const available: WeatherType[] = ['temperature','precipitation','wind'];

          for (const t of available) {
            const srcId = `weather-${t}`;
            const layerId = `weather-heat-${t}`;

            if (types.includes(t)) {
              // add or update
              const data = await fetchWeatherGrid(t);
              const values = data.features.map((f: any) => f.properties.value as number);
              const min = Math.min(...values);
              const max = Math.max(...values);

              if (map.current?.getSource(srcId)) {
                const src = map.current.getSource(srcId) as mapboxgl.GeoJSONSource;
                src.setData(data as any);
              } else {
                map.current?.addSource(srcId, { type: 'geojson', data });
                // paint color ramps for each type
                const colorRamp = t === 'temperature'
                  ? ['interpolate', ['linear'], ['heatmap-density'], 0, 'rgba(0,0,0,0)', 0.2, 'rgba(255,255,0,0.5)', 0.5, 'rgba(255,165,0,0.6)', 1, 'rgba(255,0,0,0.9)']
                  : t === 'precipitation'
                  ? ['interpolate', ['linear'], ['heatmap-density'], 0, 'rgba(0,0,0,0)', 0.2, 'rgba(173,216,230,0.5)', 0.6, 'rgba(30,144,255,0.7)', 1, 'rgba(0,0,139,0.9)']
                  : ['interpolate', ['linear'], ['heatmap-density'], 0, 'rgba(0,0,0,0)', 0.2, 'rgba(200,160,255,0.5)', 0.6, 'rgba(140,80,255,0.7)', 1, 'rgba(80,0,200,0.9)'];

                map.current?.addLayer({
                  id: layerId,
                  type: 'heatmap',
                  source: srcId,
                  paint: {
                    'heatmap-weight': ['interpolate', ['linear'], ['get', 'value'], min, 0, max, 1],
                    'heatmap-intensity': 1.8,
                    'heatmap-color': colorRamp as any,
                    'heatmap-radius': 40,
                    'heatmap-opacity': 0.85,
                  },
                });
              }
            } else {
              // remove if exists
              if (map.current?.getLayer(layerId)) {
                try { map.current.removeLayer(layerId); } catch (e) { console.warn(e); }
              }
              if (map.current?.getSource(srcId)) {
                try { map.current.removeSource(srcId); } catch (e) { console.warn(e); }
              }
            }
          }
        }

        ensureWeatherLayers().catch((e) => console.error('ensureWeatherLayers error', e));
      });

      // Rotation animation
      const secondsPerRevolution = 240;
      const maxSpinZoom = 5;
      const slowSpinZoom = 3;
      let userInteracting = false;
      let spinEnabled = true;

      function spinGlobe() {
        if (!map.current) return;
        
        const zoom = map.current.getZoom();
        if (spinEnabled && !userInteracting && zoom < maxSpinZoom) {
          let distancePerSecond = 360 / secondsPerRevolution;
          if (zoom > slowSpinZoom) {
            const zoomDif = (maxSpinZoom - zoom) / (maxSpinZoom - slowSpinZoom);
            distancePerSecond *= zoomDif;
          }
          const center = map.current.getCenter();
          center.lng -= distancePerSecond;
          map.current.easeTo({ center, duration: 1000, easing: (n) => n });
        }
      }

      map.current.on('mousedown', () => { userInteracting = true; });
      map.current.on('dragstart', () => { userInteracting = true; });
      map.current.on('mouseup', () => { userInteracting = false; spinGlobe(); });
      map.current.on('touchend', () => { userInteracting = false; spinGlobe(); });
      map.current.on('moveend', () => { spinGlobe(); });

      spinGlobe();
      
      // Click handler: reverse-geocode the clicked point to a country and fetch weather
      const onMapClick = async (e: any) => {
        try {
          const { lng, lat } = e.lngLat || { lng: e.lng, lat: e.lat };
          setSelectedCountry({ name: 'Loading...', loading: true });

          // Reverse geocode to discover country name (Nominatim)
          const resp = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}` , { headers: { Accept: 'application/json' } });
          const js = await resp.json();
          const countryName = js?.address?.country;

          if (!countryName) {
            setSelectedCountry({ name: 'Unknown country', loading: false });
            return;
          }

          // Try to get a country centroid from Rest Countries API
          let centroidLat = lat;
          let centroidLon = lng;
          try {
            const rc = await fetch(`https://restcountries.com/v3.1/name/${encodeURIComponent(countryName)}?fullText=true`);
            if (rc.ok) {
              const rcj = await rc.json();
              if (Array.isArray(rcj) && rcj.length > 0 && Array.isArray(rcj[0].latlng)) {
                centroidLat = rcj[0].latlng[0];
                centroidLon = rcj[0].latlng[1];
              }
            }
          } catch (err) {
            console.warn('RestCountries lookup failed, using click point', err);
          }

          // Fetch weather (current + precipitation) from Open-Meteo
          try {
            const today = new Date();
            const yyyy = today.getUTCFullYear();
            const mm = String(today.getUTCMonth() + 1).padStart(2, '0');
            const dd = String(today.getUTCDate()).padStart(2, '0');
            const dateStr = `${yyyy}-${mm}-${dd}`;

            const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${centroidLat}&longitude=${centroidLon}&current_weather=true&hourly=precipitation&start_date=${dateStr}&end_date=${dateStr}&timezone=UTC`;
            const wr = await fetch(weatherUrl);
            const wj = await wr.json();

            const temp = wj?.current_weather?.temperature ?? null;
            const wind = wj?.current_weather?.windspeed ?? null;
            let precipitation: number | null = null;
            if (wj?.hourly && Array.isArray(wj.hourly.precipitation)) {
              const arr = wj.hourly.precipitation;
              precipitation = arr.length ? arr[arr.length - 1] : null;
            }

            setSelectedCountry({
              name: countryName,
              lat: centroidLat,
              lon: centroidLon,
              loading: false,
              weather: { temperature: temp, precipitation, wind },
            });
          } catch (err) {
            console.error('Weather fetch failed', err);
            setSelectedCountry({ name: countryName, loading: false });
          }
        } catch (err) {
          console.error('onMapClick error', err);
          setSelectedCountry({ name: 'Error', loading: false });
        }
      };

      map.current.on('click', onMapClick);
      
      console.log('Map initialized successfully');
    } catch (error) {
      console.error('Error initializing map:', error);
    }

    return () => {
      console.log('Cleaning up map');
      map.current?.remove();
    };
  }, [mapboxToken, showTokenInput, activeDiseases, activeWeather, currentStyle, currentProjection]);

  // Handle style change
  const handleStyleChange = (styleId: string) => {
    setCurrentStyle(styleId);
    localStorage.setItem('mapStyle', styleId);
    const styleUrl = mapStyles.find(s => s.id === styleId)?.url;
    if (map.current && styleUrl) {
      map.current.setStyle(styleUrl);
    }
  };

  // Handle projection change
  const handleProjectionChange = (projection: MapProjection) => {
    setCurrentProjection(projection);
    localStorage.setItem('mapProjection', projection);
    if (map.current) {
      map.current.setProjection(projection as any);
    }
  };

  // Toggle disease selection
  const toggleDisease = (disease: DiseaseType) => {
    setActiveDiseases(prev => 
      prev.includes(disease) 
        ? prev.filter(d => d !== disease)
        : [...prev, disease]
    );
  };

  // Toggle weather selection
  const toggleWeather = (weather: WeatherType) => {
    setActiveWeather(prev => 
      prev.includes(weather) 
        ? prev.filter(w => w !== weather)
        : [...prev, weather]
    );
  };

  // // Trigger browser geolocation and center the map on the user's location
  // function locateUser() {
  //   if (!map.current) return;
  //   if (!('geolocation' in navigator)) {
  //     console.warn('Geolocation is not available in this browser');
  //     return;
  //   }

  //   setLocating(true);
  //   navigator.geolocation.getCurrentPosition(
  //     (pos) => {
  //       const { latitude, longitude } = pos.coords;
  //       map.current?.flyTo({ center: [longitude, latitude], zoom: 12, speed: 1.2 });
  //       setLocating(false);
  //     },
  //     (err) => {
  //       console.error('Geolocation error', err);
  //       setLocating(false);
  //     },
  //     { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
  //   );
  // }

  if (showTokenInput && !apiKey) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background p-8">
        <div className="w-full max-w-md space-y-4">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold text-foreground">Enter Mapbox Token</h2>
            <p className="text-sm text-muted-foreground">
              Get your free token at{' '}
              <a 
                href="https://account.mapbox.com/access-tokens/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                mapbox.com
              </a>
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="token">Mapbox Public Token</Label>
            <Input
              id="token"
              type="text"
              placeholder="pk.eyJ1..."
              value={mapboxToken}
              onChange={(e) => setMapboxToken(e.target.value)}
              className="bg-card"
            />
          </div>
          <button
            onClick={() => mapboxToken && setShowTokenInput(false)}
            disabled={!mapboxToken}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed py-2 px-4 rounded-md font-medium transition-colors"
          >
            Load Map
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <div ref={mapContainer} className="absolute inset-0" />
      
      {/* Map Controls Panel */}
      <Card className="absolute bottom-2 left-1 z-40 bg-gray-500/30 backdrop-blur-sm border border-gray-400/50 p-4 space-y-4 w-64 shadow-lg">
        <div className="space-y-2">
          <Label htmlFor="style-select" className="text-sm font-semibold text-white">Map Style</Label>
          <Select value={currentStyle} onValueChange={handleStyleChange}>
            <SelectTrigger id="style-select" className="w-full">
              <SelectValue placeholder="Select style" />
            </SelectTrigger>
            <SelectContent>
              {mapStyles.map((style) => (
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

        <div className="space-y-2">
          <Label className="text-sm font-semibold text-white">Layers</Label>
          <div className="flex gap-2">
            {/* Disease Filter */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="flex-1 justify-between">
                  Disease
                  <ChevronDown className="h-4 w-4 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-56 p-3">
                <div className="space-y-3">
                  <div className="font-semibold text-sm">Select Diseases</div>
                  {diseaseOptions.map((option) => (
                    <div key={option.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`disease-${option.id}`}
                        checked={activeDiseases.includes(option.id)}
                        onCheckedChange={() => toggleDisease(option.id)}
                      />
                      <label
                        htmlFor={`disease-${option.id}`}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                      >
                        {option.label}
                      </label>
                    </div>
                  ))}
                </div>
              </PopoverContent>
            </Popover>

            {/* Weather Filter */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="flex-1 justify-between">
                  Weather
                  <ChevronDown className="h-4 w-4 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-56 p-3">
                <div className="space-y-3">
                  <div className="font-semibold text-sm">Select Weather</div>
                  {weatherOptions.map((option) => (
                    <div key={option.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`weather-${option.id}`}
                        checked={activeWeather.includes(option.id)}
                        onCheckedChange={() => toggleWeather(option.id)}
                      />
                      <label
                        htmlFor={`weather-${option.id}`}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                      >
                        {option.label}
                      </label>
                    </div>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </Card>

      {selectedCountry && (
        <Card className="absolute top-24 right-6 z-50 p-4 bg-card/95 backdrop-blur-sm border-border w-64">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-sm font-semibold">{selectedCountry.name}</div>
              {selectedCountry.loading ? (
                <div className="text-xs text-muted-foreground">Loading weather...</div>
              ) : selectedCountry.weather ? (
                <div className="mt-2 text-sm space-y-1">
                  <div><strong>Temperature:</strong> {selectedCountry.weather.temperature ?? '—'} °C</div>
                  <div><strong>Precipitation:</strong> {selectedCountry.weather.precipitation ?? '—'} mm</div>
                  <div><strong>Wind:</strong> {selectedCountry.weather.wind ?? '—'} m/s</div>
                </div>
              ) : (
                <div className="mt-2 text-sm text-muted-foreground">Weather data not available.</div>
              )}
            </div>
            <div className="ml-3">
              <Button size="sm" variant="ghost" onClick={() => setSelectedCountry(null)}>Close</Button>
            </div>
          </div>
        </Card>
      )}

      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-background/20 via-transparent to-background/30" />
    </div>
  );
};

export default DiseaseMap;
