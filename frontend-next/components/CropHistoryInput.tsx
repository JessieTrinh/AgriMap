import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, X, Trash2 } from 'lucide-react';

export interface CropEntry {
  crop_type: string;
  year: number;
  planting_date?: string;
  harvest_date?: string;
  yield_amount?: number;
  notes?: string;
}

interface CropHistoryInputProps {
  crops: CropEntry[];
  onChange: (crops: CropEntry[]) => void;
  isNewField?: boolean;
}

const CROP_TYPES = [
  { value: 'wheat', label: 'Wheat' },
  { value: 'barley', label: 'Barley' },
  { value: 'oats', label: 'Oats' },
  { value: 'rye', label: 'Rye' },
  { value: 'triticale', label: 'Triticale' },
  { value: 'canola', label: 'Canola' },
  { value: 'flax', label: 'Flax' },
  { value: 'sunflower', label: 'Sunflower' },
  { value: 'camelina', label: 'Camelina' },
  { value: 'peas', label: 'Field Peas' },
  { value: 'lentils', label: 'Lentils' },
  { value: 'chickpeas', label: 'Chickpeas' },
  { value: 'faba_beans', label: 'Faba Beans' },
  { value: 'dry_beans', label: 'Dry Beans' },
  { value: 'corn', label: 'Corn' },
  { value: 'soybeans', label: 'Soybeans' },
  { value: 'mustard', label: 'Mustard' },
  { value: 'canaryseed', label: 'Canaryseed' },
  { value: 'fallow', label: 'Fallow' },
  { value: 'other', label: 'Other' },
];

export default function CropHistoryInput({ crops, onChange, isNewField = false }: CropHistoryInputProps) {
  const currentYear = new Date().getFullYear();

  const addCrop = () => {
    onChange([...crops, { crop_type: '', year: currentYear }]);
  };

  const removeCrop = (index: number) => {
    onChange(crops.filter((_, i) => i !== index));
  };

  const updateCrop = (index: number, field: keyof CropEntry, value: any) => {
    const updated = [...crops];
    updated[index] = { ...updated[index], [field]: value };
    onChange(updated);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium text-white">
          {isNewField ? 'Current Crop (Optional)' : 'Crop History'}
        </Label>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={addCrop}
          className="text-xs bg-white/20 text-white border-gray-400/50 hover:bg-white/30"
        >
          <Plus className="h-3 w-3 mr-1" />
          Add {crops.length > 0 && 'Another'}
        </Button>
      </div>

      {crops.length === 0 && isNewField && (
        <p className="text-xs text-gray-200 italic">
          Add crop history to help with rotation planning
        </p>
      )}

      <div className="space-y-2 max-h-60 overflow-y-auto">
        {crops.map((crop, index) => (
          <div key={index} className="border border-gray-400/50 rounded-lg p-3 bg-white/10 backdrop-blur-sm space-y-2">
            <div className="flex items-start gap-2">
              <div className="flex-1 grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs text-gray-200">Crop Type *</Label>
                  <Select
                    value={crop.crop_type}
                    onValueChange={(value) => updateCrop(index, 'crop_type', value)}
                  >
                    <SelectTrigger className="h-8 text-sm bg-white/90 text-gray-900">
                      <SelectValue placeholder="Select crop" />
                    </SelectTrigger>
                    <SelectContent>
                      {CROP_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-xs text-gray-200">Year *</Label>
                  <Input
                    type="number"
                    value={crop.year}
                    onChange={(e) => updateCrop(index, 'year', parseInt(e.target.value))}
                    min={1900}
                    max={currentYear + 1}
                    className="h-8 text-sm bg-white/90 text-gray-900"
                  />
                </div>
              </div>

              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => removeCrop(index)}
                className="h-8 w-8 p-0 text-red-400 hover:text-red-300 hover:bg-red-500/20"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs text-gray-200">Planting Date</Label>
                <Input
                  type="date"
                  value={crop.planting_date || ''}
                  onChange={(e) => updateCrop(index, 'planting_date', e.target.value)}
                  className="h-8 text-sm bg-white/90 text-gray-900"
                />
              </div>

              <div>
                <Label className="text-xs text-gray-200">Harvest Date</Label>
                <Input
                  type="date"
                  value={crop.harvest_date || ''}
                  onChange={(e) => updateCrop(index, 'harvest_date', e.target.value)}
                  className="h-8 text-sm bg-white/90 text-gray-900"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs text-gray-200">Yield (bu/ac or t/ha)</Label>
              <Input
                type="number"
                step="0.01"
                value={crop.yield_amount || ''}
                onChange={(e) => updateCrop(index, 'yield_amount', parseFloat(e.target.value))}
                placeholder="Optional"
                className="h-8 text-sm bg-white/90 text-gray-900 placeholder:text-gray-500"
              />
            </div>

            <div>
              <Label className="text-xs text-gray-200">Notes</Label>
              <Input
                type="text"
                value={crop.notes || ''}
                onChange={(e) => updateCrop(index, 'notes', e.target.value)}
                placeholder="Optional notes..."
                className="h-8 text-sm bg-white/90 text-gray-900 placeholder:text-gray-500"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
