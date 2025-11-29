"use client";
import { useState } from 'react';
import DiseaseMap from '@/components/DiseaseMap';
import DiseaseControls from '@/components/DiseaseControls';
import DiseaseLegend from '@/components/DiseaseLegend';
import UserMenu from '@/components/UserMenu';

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
      {/* Header */}
      {/* <div className="absolute top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <h1 className="text-xl font-bold">Disease & Weather Map</h1>
          <UserMenu />
        </div>
      </div> */}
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
