import React from 'react';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Leaf, Bug, Droplets, Thermometer, CloudRain, Wind } from 'lucide-react';

interface Disease {
  id: string;
  name: string;
  color: string;
  icon: React.ReactNode;
}

const diseases: Disease[] = [
  { id: 'blight', name: 'Blight', color: 'disease-blight', icon: <AlertTriangle className="w-4 h-4" /> },
  { id: 'rust', name: 'Rust', color: 'disease-rust', icon: <Leaf className="w-4 h-4" /> },
  { id: 'wilt', name: 'Wilt', color: 'disease-wilt', icon: <Droplets className="w-4 h-4" /> },
  { id: 'virus', name: 'Mosaic Virus', color: 'disease-virus', icon: <Bug className="w-4 h-4" /> },
];

interface DiseaseControlsProps {
  selectedDiseases: string[];
  onToggleDisease: (diseaseId: string) => void;
}

interface WeatherControlsProps {
  selectedWeather: string[];
  onToggleWeather: (weatherId: string) => void;
}

const DiseaseControls: React.FC<DiseaseControlsProps & WeatherControlsProps> = ({
  selectedDiseases,
  onToggleDisease,
  selectedWeather,
  onToggleWeather,
}) => {
  const weatherLayers = [
    { id: 'temperature', name: 'Temperature', icon: <Thermometer className="w-4 h-4" /> },
    { id: 'precipitation', name: 'Precipitation', icon: <CloudRain className="w-4 h-4" /> },
    { id: 'wind', name: 'Wind', icon: <Wind className="w-4 h-4" /> },
  ];

  return (
    <div className="absolute top-6 left-6 z-10 space-y-3">
      {diseases.map((disease) => {
        const isSelected = selectedDiseases.includes(disease.id);
        const gradientClass =
          disease.id === 'blight'
            ? 'from-amber-400 to-red-600'
            : disease.id === 'rust'
            ? 'from-orange-400 to-amber-600'
            : disease.id === 'wilt'
            ? 'from-emerald-400 to-green-700'
            : 'from-fuchsia-500 to-pink-600';

        return (
          <Button
            key={disease.id}
            variant="ghost"
            size="lg"
            onClick={() => onToggleDisease(disease.id)}
            className={`flex items-center gap-2 font-medium shadow-md transition-all hover:scale-105 bg-gray-500/30 backdrop-blur-sm border border-gray-400/50 text-white hover:bg-gray-400/40 ${
              isSelected ? 'bg-gray-600/50 border-gray-300/70' : ''
            }`}
          >
            {disease.icon}
            {disease.name}
          </Button>
        );
      })}

      <div className="pt-2" />
      {weatherLayers.map((w) => {
        const isSelected = selectedWeather?.includes(w.id);
        return (
          <Button
            key={w.id}
            variant="ghost"
            size="lg"
            onClick={() => onToggleWeather(w.id)}
            className={`flex items-center gap-2 font-medium shadow-md transition-all hover:scale-105 bg-gray-500/30 backdrop-blur-sm border border-gray-400/50 text-white hover:bg-gray-400/40 ${
              isSelected ? 'bg-gray-600/50 border-gray-300/70' : ''
            }`}
          >
            {w.icon}
            {w.name}
          </Button>
        );
      })}
    </div>
  );
};

export default DiseaseControls;
