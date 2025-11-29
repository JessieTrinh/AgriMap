import React from 'react';
import { Card } from '@/components/ui/card';

interface LegendItem {
  label: string;
  color: string;
}

const legendItems: LegendItem[] = [
  { label: 'Blight', color: 'bg-disease-blight' },
  { label: 'Rust', color: 'bg-disease-rust' },
  { label: 'Wilt', color: 'bg-disease-wilt' },
  { label: 'Mosaic Virus', color: 'bg-disease-virus' },
];

const DiseaseLegend: React.FC<{ selectedWeather?: string[] }> = ({ selectedWeather = [] }) => {
  const weatherLegend = [
    { id: 'temperature', label: 'Temperature (°C)', color: 'bg-gradient-to-r from-yellow-400 via-orange-500 to-red-600' },
    { id: 'precipitation', label: 'Precipitation (mm)', color: 'bg-gradient-to-r from-blue-300 to-blue-700' },
    { id: 'wind', label: 'Wind Speed (m/s)', color: 'bg-gradient-to-r from-purple-400 to-indigo-700' },
  ];

  return (
    <Card className="absolute bottom-6 right-6 z-10 p-4 bg-gray-500/30 backdrop-blur-sm border border-gray-400/50 shadow-2xl">
      {selectedWeather.length > 0 && (
        <div className="mb-3">
          <h4 className="text-xs font-semibold mb-2 text-white">Weather Heatmap Legend</h4>
          <div className="space-y-2">
            {weatherLegend
              .filter((w) => selectedWeather.includes(w.id))
              .map((w) => (
                <div key={w.id} className="flex items-center gap-3">
                  <div className={`w-8 h-3 rounded ${w.color} shadow-sm`} />
                  <span className="text-sm text-gray-200">{w.label}</span>
                </div>
              ))}
          </div>
          <div className="my-2 border-t border-gray-400/50" />
        </div>
      )}

      <h3 className="text-sm font-bold mb-3 text-white">Disease Heatmap Legend</h3>
      <div className="space-y-2">
        {legendItems.map((item) => (
          <div key={item.label} className="flex items-center gap-3">
            <div className={`w-8 h-3 rounded ${item.color} shadow-sm`} />
            <span className="text-sm text-gray-200">{item.label}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 pt-3 border-t border-gray-400/50">
        <div className="text-xs text-gray-200">
          <p className="font-medium mb-1 text-white">Intensity Scale</p>
          <div className="flex items-center gap-2">
            <span>Low</span>
            <div className="flex-1 h-2 rounded bg-gradient-to-r from-blue-500 via-green-500 via-yellow-500 via-orange-500 to-red-500" />
            <span>High</span>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default DiseaseLegend;
