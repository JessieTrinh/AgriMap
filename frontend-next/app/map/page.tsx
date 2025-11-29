"use client";
import { useState } from 'react';
import DiseaseMap from '@/components/DiseaseMap';
import DiseaseControls from '@/components/DiseaseControls';
import DiseaseLegend from '@/components/DiseaseLegend';

export default function MapPage() {
  const [selectedDiseases, setSelectedDiseases] = useState<string[]>([]);
  const [selectedWeather, setSelectedWeather] = useState<string[]>([]);

  const handleToggleDisease = (diseaseId: string) => {
    setSelectedDiseases((prev) =>
      prev.includes(diseaseId)
        ? prev.filter((id) => id !== diseaseId)
        : [...prev, diseaseId]
    );
  };

  const handleToggleWeather = (weatherId: string) => {
    setSelectedWeather((prev) =>
      prev.includes(weatherId) ? prev.filter((id) => id !== weatherId) : [...prev, weatherId]
    );
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-background">
      <DiseaseMap selectedDiseases={selectedDiseases} selectedWeather={selectedWeather} />
      <DiseaseControls
        selectedDiseases={selectedDiseases}
        onToggleDisease={handleToggleDisease}
        selectedWeather={selectedWeather}
        onToggleWeather={handleToggleWeather}
      />
      <DiseaseLegend selectedWeather={selectedWeather} />
    </div>
  );
}
