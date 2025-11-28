import React, { useState } from 'react';
import DiseaseMap from '@/components/DiseaseMap';
import DiseaseControls from '@/components/DiseaseControls';
import DiseaseLegend from '@/components/DiseaseLegend';

const Index = () => {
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
      
      {/* Header */}
      <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-10">
        {/* <h1 className="text-2xl md:text-3xl font-bold text-foreground drop-shadow-lg">
          Agricultural Disease Monitor
        </h1> */}
      </div>
    </div>
  );
};

export default Index;
