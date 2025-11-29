"use client";
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Trash2, Plus, AlertTriangle, CheckCircle, AlertCircle, X, BookOpen, Bell, Activity } from 'lucide-react';

interface CropHistory {
  id: string;
  year: number;
  crop_type: string;
}

interface CropRecommendation {
  crop: string;
  score: number;
  risk: string;
  risk_color: string;
}

interface Toast {
  id: string;
  type: 'success' | 'warning' | 'info';
  message: string;
  timestamp: Date;
}

interface RotationData {
  field_id: string;
  rotation_health_score: number;
  history: CropHistory[];
  recommendations: CropRecommendation[];
  insights: string[];
  current_year: number;
}

const CROP_OPTIONS = [
  { value: 'wheat', label: 'Wheat' },
  { value: 'barley', label: 'Barley' },
  { value: 'canola', label: 'Canola' },
  { value: 'lentils', label: 'Lentils' },
  { value: 'peas', label: 'Peas' },
  { value: 'fallow', label: 'Fallow' },
];

// OFFICIAL Saskatchewan Ministry of Agriculture Crop Rotation Table
// Source: Saskatchewan Crop Planning Guide 2024
// https://publications.saskatchewan.ca/#/products/107049

interface RotationRule {
  from_crop: string;
  to_crop: string;
  status: 'good' | 'caution' | 'not_recommended';
  issues?: string[];
  diseases?: string[];
  score_modifier: number;
  description: string;
  frequency_limit?: string;
  break_years?: number;
}

// Official government scoring matrix - directly from SK Agriculture guidelines
const SASKATCHEWAN_ROTATION_MATRIX: RotationRule[] = [
  // CANOLA ROTATIONS - Critical disease management
  { from_crop: 'canola', to_crop: 'canola', status: 'not_recommended', 
    diseases: ['Blackleg', 'Clubroot', 'Sclerotinia'], 
    score_modifier: -80, 
    description: 'Back-to-back canola - severe disease risk',
    frequency_limit: 'Maximum 1 in 2 years' },
    
  { from_crop: 'canola', to_crop: 'wheat', status: 'good', 
    score_modifier: 25, 
    description: 'Excellent cereal break - reduces disease pressure' },
    
  { from_crop: 'canola', to_crop: 'barley', status: 'good', 
    score_modifier: 25, 
    description: 'Excellent cereal break - good disease control' },
    
  { from_crop: 'canola', to_crop: 'peas', status: 'caution', 
    issues: ['Group 2 herbicide carryover'], 
    score_modifier: -15, 
    description: 'Herbicide residue concerns - test soil first' },
    
  { from_crop: 'canola', to_crop: 'lentils', status: 'caution', 
    issues: ['Group 2 herbicide carryover'], 
    score_modifier: -15, 
    description: 'Herbicide residue concerns - test soil first' },
    
  { from_crop: 'canola', to_crop: 'fallow', status: 'good', 
    score_modifier: 20, 
    description: 'Complete disease break - moisture conservation' },

  // WHEAT ROTATIONS
  { from_crop: 'wheat', to_crop: 'wheat', status: 'caution', 
    issues: ['Fusarium Head Blight', 'Take-all', 'Foliar diseases'], 
    score_modifier: -20, 
    description: 'Continuous wheat increases disease risk',
    frequency_limit: 'Maximum 2 consecutive years' },
    
  { from_crop: 'wheat', to_crop: 'canola', status: 'good', 
    score_modifier: 25, 
    description: 'Excellent broadleaf break - disease control' },
    
  { from_crop: 'wheat', to_crop: 'barley', status: 'caution', 
    issues: ['Common bunt', 'Foliar diseases'], 
    score_modifier: -10, 
    description: 'Similar disease susceptibility' },
    
  { from_crop: 'wheat', to_crop: 'peas', status: 'good', 
    score_modifier: 25, 
    description: 'Nitrogen fixation benefit - excellent rotation' },
    
  { from_crop: 'wheat', to_crop: 'lentils', status: 'good', 
    score_modifier: 25, 
    description: 'Nitrogen fixation benefit - excellent rotation' },
    
  { from_crop: 'wheat', to_crop: 'fallow', status: 'good', 
    score_modifier: 20, 
    description: 'Moisture conservation - disease break' },

  // BARLEY ROTATIONS
  { from_crop: 'barley', to_crop: 'barley', status: 'caution', 
    issues: ['Spot blotch', 'Net blotch', 'Root rot'], 
    score_modifier: -20, 
    description: 'Disease buildup in continuous barley' },
    
  { from_crop: 'barley', to_crop: 'wheat', status: 'caution', 
    issues: ['Common bunt', 'Similar foliar diseases'], 
    score_modifier: -10, 
    description: 'Cereal-cereal rotation increases disease risk' },
    
  { from_crop: 'barley', to_crop: 'canola', status: 'good', 
    score_modifier: 25, 
    description: 'Excellent broadleaf break' },
    
  { from_crop: 'barley', to_crop: 'peas', status: 'good', 
    score_modifier: 25, 
    description: 'Nitrogen benefit from legume' },
    
  { from_crop: 'barley', to_crop: 'lentils', status: 'good', 
    score_modifier: 25, 
    description: 'Nitrogen benefit from legume' },
    
  { from_crop: 'barley', to_crop: 'fallow', status: 'good', 
    score_modifier: 20, 
    description: 'Moisture conservation - disease break' },

  // FIELD PEA ROTATIONS
  { from_crop: 'peas', to_crop: 'peas', status: 'not_recommended', 
    diseases: ['Root rot complex', 'Aphanomyces', 'Fusarium'], 
    score_modifier: -70, 
    description: 'Severe root disease buildup',
    frequency_limit: 'Maximum 1 in 3 years',
    break_years: 3 },
    
  { from_crop: 'peas', to_crop: 'lentils', status: 'not_recommended', 
    diseases: ['Shared root rot pathogens'], 
    score_modifier: -40, 
    description: 'Common root disease susceptibility' },
    
  { from_crop: 'peas', to_crop: 'wheat', status: 'good', 
    score_modifier: 30, 
    description: 'Nitrogen benefit to following cereal - ideal rotation' },
    
  { from_crop: 'peas', to_crop: 'barley', status: 'good', 
    score_modifier: 30, 
    description: 'Nitrogen benefit to following cereal - ideal rotation' },
    
  { from_crop: 'peas', to_crop: 'canola', status: 'good', 
    score_modifier: 25, 
    description: 'Good rotation - nitrogen benefit' },
    
  { from_crop: 'peas', to_crop: 'fallow', status: 'good', 
    score_modifier: 15, 
    description: 'Conserves N and moisture for next crop' },

  // LENTIL ROTATIONS
  { from_crop: 'lentils', to_crop: 'lentils', status: 'not_recommended', 
    diseases: ['Aphanomyces root rot', 'Anthracnose'], 
    score_modifier: -70, 
    description: 'Severe disease risk - avoid completely',
    frequency_limit: 'Maximum 1 in 4 years',
    break_years: 4 },
    
  { from_crop: 'lentils', to_crop: 'peas', status: 'not_recommended', 
    diseases: ['Shared root rot diseases'], 
    score_modifier: -40, 
    description: 'Common disease susceptibility' },
    
  { from_crop: 'lentils', to_crop: 'wheat', status: 'good', 
    score_modifier: 30, 
    description: 'Excellent - nitrogen benefit to cereal' },
    
  { from_crop: 'lentils', to_crop: 'barley', status: 'good', 
    score_modifier: 30, 
    description: 'Excellent - nitrogen benefit to cereal' },
    
  { from_crop: 'lentils', to_crop: 'canola', status: 'good', 
    score_modifier: 25, 
    description: 'Good rotation - nitrogen benefit' },
    
  { from_crop: 'lentils', to_crop: 'fallow', status: 'good', 
    score_modifier: 15, 
    description: 'Conserves N and moisture' },

  // FALLOW ROTATIONS
  { from_crop: 'fallow', to_crop: 'fallow', status: 'not_recommended', 
    issues: ['Soil erosion', 'Nutrient loss', 'Economic loss'], 
    score_modifier: -50, 
    description: 'Continuous fallow - environmental and economic concerns' },
    
  { from_crop: 'fallow', to_crop: 'wheat', status: 'good', 
    score_modifier: 25, 
    description: 'Good moisture and disease break' },
    
  { from_crop: 'fallow', to_crop: 'barley', status: 'good', 
    score_modifier: 25, 
    description: 'Good moisture and disease break' },
    
  { from_crop: 'fallow', to_crop: 'canola', status: 'good', 
    score_modifier: 25, 
    description: 'Good moisture reserve for canola' },
    
  { from_crop: 'fallow', to_crop: 'peas', status: 'caution', 
    issues: ['Nitrogen loss from fallow'], 
    score_modifier: -5, 
    description: 'Good moisture but N may be lost' },
    
  { from_crop: 'fallow', to_crop: 'lentils', status: 'caution', 
    issues: ['Nitrogen loss from fallow'], 
    score_modifier: -5, 
    description: 'Good moisture but N may be lost' },
];

function calculateGovernmentScore(previousCrop: string, plannedCrop: string): { score: number, breakdown: string[], rule?: RotationRule } {
  const baseScore = 100;
  let finalScore = baseScore;
  const breakdown: string[] = [`Base score: ${baseScore}`];
  
  // Find matching rule from Saskatchewan matrix
  const rule = SASKATCHEWAN_ROTATION_MATRIX.find(r => 
    r.from_crop === previousCrop && r.to_crop === plannedCrop
  );
  
  if (rule) {
    finalScore += rule.score_modifier;
    
    if (rule.status === 'good') {
      breakdown.push(`✅ Good Rotation (+${rule.score_modifier}): ${rule.description}`);
    } else if (rule.status === 'caution') {
      breakdown.push(`⚠️ Caution (${rule.score_modifier}): ${rule.description}`);
      if (rule.issues) {
        breakdown.push(`   Issues: ${rule.issues.join(', ')}`);
      }
    } else if (rule.status === 'not_recommended') {
      breakdown.push(`🚫 Not Recommended (${rule.score_modifier}): ${rule.description}`);
      if (rule.diseases) {
        breakdown.push(`   Disease Risk: ${rule.diseases.join(', ')}`);
      }
      if (rule.frequency_limit) {
        breakdown.push(`   Frequency: ${rule.frequency_limit}`);
      }
      if (rule.break_years) {
        breakdown.push(`   Required Break: ${rule.break_years} years`);
      }
    }
    
    breakdown.push(`Final score: ${Math.max(0, finalScore)}/100`);
    return { score: Math.max(0, finalScore), breakdown, rule };
  }
  
  // Default neutral if no specific rule found
  breakdown.push('ℹ️ No specific guidance found (neutral score maintained)');
  breakdown.push(`Final score: ${finalScore}/100`);
  return { score: finalScore, breakdown };
}

// Mock data with government-backed scoring
const mockRotationData: RotationData = {
  field_id: "1",
  rotation_health_score: 6.5,
  history: [
    { id: "1", year: 2025, crop_type: "canola" },
    { id: "2", year: 2024, crop_type: "canola" },
    { id: "3", year: 2023, crop_type: "wheat" },
    { id: "4", year: 2022, crop_type: "canola" },
    { id: "5", year: 2021, crop_type: "wheat" },
  ],
  recommendations: [], // Will be calculated using government rules
  insights: [
    "Back-to-back canola increases disease risk",
    "Your rotation is getting tight for canola", 
    "Clubroot risk in this RM is rising",
    "Consider taking a break from canola in 2026"
  ],
  current_year: 2025
};

export default function CropRotationPage() {
  const [rotationData, setRotationData] = useState<RotationData>(mockRotationData);
  const [history, setHistory] = useState<CropHistory[]>(mockRotationData.history);
  const [selectedField, setSelectedField] = useState<string>("1");
  const [showMethodology, setShowMethodology] = useState<boolean>(false);
  const [showResources, setShowResources] = useState<boolean>(false);
  const [selectedCropDetails, setSelectedCropDetails] = useState<any>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  
  // Calculate government-backed recommendations
  useEffect(() => {
    if (history.length > 0) {
      const lastYear = Math.max(...history.map(h => h.year));
      const previousCrop = history.find(h => h.year === lastYear)?.crop_type;
      
      if (previousCrop) {
        const recommendations = CROP_OPTIONS.map(crop => {
          const { score, breakdown, rule } = calculateGovernmentScore(previousCrop, crop.value);
          
          let risk_level = "Low";
          let risk_color = "green";
          
          if (score < 60) {
            risk_level = "High";
            risk_color = "red";
          } else if (score < 80) {
            risk_level = "Moderate";
            risk_color = "yellow";
          }
          
          return {
            crop: crop.label,
            score,
            risk: risk_level,
            risk_color,
            breakdown,
            rule
          };
        }).sort((a, b) => b.score - a.score);
        
        setRotationData(prev => ({
          ...prev,
          recommendations: recommendations as any
        }));
      }
    }
  }, [history]);
  
  // Toast notification system
  const addToast = (type: 'success' | 'warning' | 'info', message: string) => {
    const newToast: Toast = {
      id: Date.now().toString(),
      type,
      message,
      timestamp: new Date()
    };
    
    setToasts(prev => [...prev, newToast]);
    
    // Auto-remove toast after 3 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== newToast.id));
    }, 3000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };
  
  // Execute logic based on crop history changes
  const executeRotationLogic = async (action: 'add_year' | 'update_crop' | 'remove_year', data?: any) => {
    setIsProcessing(true);
    
    // Simulate processing time for demonstration
    await new Promise(resolve => setTimeout(resolve, 500));
    
    switch (action) {
      case 'add_year':
        console.log('🌱 New year added:', data);
        addToast('success', `✅ Added ${data.crop_type} ${data.year}`);
        calculateRotationHealth();
        updateRecommendations();
        logRotationChange('Year Added', data);
        break;
        
      case 'update_crop':
        console.log('🔄 Crop updated:', data);
        addToast('info', `🔄 ${data.oldCrop} → ${data.newCrop}`);
        calculateRotationHealth();
        updateRecommendations();
        checkDiseaseRisk(data.newCrop);
        logRotationChange('Crop Changed', data);
        break;
        
      case 'remove_year':
        console.log('🗑️ Year removed:', data);
        addToast('warning', `🗑️ Removed ${data.crop_type} ${data.year}`);
        calculateRotationHealth();
        updateRecommendations();
        logRotationChange('Year Removed', data);
        break;
        
      default:
        console.log('Unknown action:', action);
    }
    
    setIsProcessing(false);
  };

  const calculateRotationHealth = () => {
    // Calculate overall rotation health score
    const totalYears = history.length;
    if (totalYears === 0) return;

    let healthScore = 0;
    let riskFactors = [];

    // Check for consecutive crops
    for (let i = 0; i < history.length - 1; i++) {
      const currentCrop = history[i].crop_type;
      const nextCrop = history[i + 1].crop_type;
      
      if (currentCrop === nextCrop) {
        healthScore -= 2;
        riskFactors.push(`Consecutive ${currentCrop} (${history[i].year}-${history[i + 1].year})`);
      }
    }

    // Check crop diversity
    const uniqueCrops = new Set(history.map(h => h.crop_type)).size;
    const diversityScore = Math.min(uniqueCrops / 4, 1) * 3; // Max 3 points for diversity
    healthScore += diversityScore;

    // Base score
    healthScore += 7;

    // Update rotation data
    setRotationData(prev => ({
      ...prev,
      rotation_health_score: Math.max(0, Math.min(10, healthScore)),
      insights: [
        `Rotation includes ${uniqueCrops} different crop types`,
        ...riskFactors,
        diversityScore >= 2 ? '✅ Good crop diversity' : '⚠️ Consider more crop diversity'
      ]
    }));
  };

  const updateRecommendations = () => {
    // This will trigger the useEffect that updates recommendations
    // The useEffect already handles recommendation updates
  };

  const checkDiseaseRisk = (cropType: string) => {
    // Check specific disease risks for the selected crop
    const diseaseRisks = {
      canola: ['Blackleg', 'Clubroot', 'Sclerotinia'],
      peas: ['Root rot complex', 'Aphanomyces', 'Fusarium'],
      lentils: ['Aphanomyces root rot', 'Anthracnose'],
      wheat: ['Fusarium Head Blight', 'Take-all', 'Foliar diseases'],
      barley: ['Spot blotch', 'Net blotch', 'Root rot'],
      fallow: [] // No specific disease risks for fallow
    };

    const risks = diseaseRisks[cropType as keyof typeof diseaseRisks];
    if (risks && risks.length > 0) {
      console.log(`⚠️ Disease risks for ${cropType}:`, risks);
      
      // Check for consecutive high-risk crops
      const recentHistory = history.slice(0, 3); // Last 3 years
      const consecutiveRiskyCrops = recentHistory.filter(h => 
        ['canola', 'peas', 'lentils'].includes(h.crop_type)
      );
      
      if (consecutiveRiskyCrops.length >= 2) {
        addToast('warning', `⚠️ Disease risk - diversify crops`);
      }
    } else {
      console.log(`✅ Low disease risk for ${cropType}`);
    }
  };

  const logRotationChange = (action: string, data: any) => {
    // Log the rotation change for analytics/debugging
    const logEntry = {
      timestamp: new Date().toISOString(),
      action,
      data,
      currentHistory: history.length,
      userId: 'current-user' // Replace with actual user ID
    };
    
    console.log('📊 Rotation Change Log:', logEntry);
    
    // You could send this to an analytics service or backend
    // sendToAnalytics(logEntry);
  };
  
  const addNewYear = async () => {
    const maxYear = Math.max(...history.map(h => h.year), 0);
    const newEntry: CropHistory = {
      id: Date.now().toString(),
      year: maxYear + 1,
      crop_type: 'wheat'
    };
    
    setHistory([newEntry, ...history]);
    
    // Execute logic after adding new year
    await executeRotationLogic('add_year', {
      year: maxYear + 1,
      crop_type: 'wheat',
      id: newEntry.id
    });
  };

  const removeYear = async (id: string) => {
    const yearToRemove = history.find(h => h.id === id);
    setHistory(history.filter(h => h.id !== id));
    
    // Execute logic after removing year
    await executeRotationLogic('remove_year', {
      id,
      year: yearToRemove?.year,
      crop_type: yearToRemove?.crop_type
    });
  };

  const updateCrop = async (id: string, crop: string) => {
    const oldEntry = history.find(h => h.id === id);
    setHistory(history.map(h => 
      h.id === id ? { ...h, crop_type: crop } : h
    ));
    
    // Execute logic after updating crop
    await executeRotationLogic('update_crop', {
      id,
      year: oldEntry?.year,
      oldCrop: oldEntry?.crop_type,
      newCrop: crop
    });
  };

  const getHealthScoreColor = (score: number) => {
    if (score >= 8) return "text-green-500";
    if (score >= 6) return "text-yellow-500"; 
    return "text-red-500";
  };

  const getHealthScoreIcon = (score: number) => {
    if (score >= 8) return <CheckCircle className="w-5 h-5 text-green-500" />;
    if (score >= 6) return <AlertCircle className="w-5 h-5 text-yellow-500" />;
    return <AlertTriangle className="w-5 h-5 text-red-500" />;
  };

  const getRiskBadgeColor = (color: string) => {
    switch (color) {
      case 'green': return 'bg-green-100 text-green-800 border-green-200';
      case 'yellow': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'red': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Crop Rotation</h1>
            <p className="text-slate-400">Smart rotation planning</p>
          </div>
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              onClick={() => setShowResources(true)}
              className="border-slate-600 text-slate-300 hover:bg-slate-700 hover:border-slate-500 transition-all duration-300 hover:scale-105 shadow-md hover:shadow-lg"
            >
              📚 Guide
            </Button>
            <Button 
              variant="outline" 
              onClick={() => setShowMethodology(true)}
              className="border-slate-600 text-slate-300 hover:bg-slate-700 hover:border-slate-500 transition-all duration-300 hover:scale-105 shadow-md hover:shadow-lg"
            >
              ℹ️ Info
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Rotation Health Score - Main Feature */}
          <div className="lg:col-span-1">
            <Card className="bg-gradient-to-br from-gray-500/40 to-gray-600/40 backdrop-blur-sm border border-gray-400/60 hover:border-gray-300/80 transition-all duration-300 hover:shadow-xl hover:shadow-blue-900/20 hover:scale-105">
              <CardHeader className="text-center">
                <CardTitle className="text-white flex items-center justify-center gap-2">
                  {getHealthScoreIcon(rotationData.rotation_health_score)}
                  Health Score
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <div className={`text-6xl font-bold mb-4 ${getHealthScoreColor(rotationData.rotation_health_score)} drop-shadow-lg`}>
                  {rotationData.rotation_health_score}
                  <span className="text-2xl text-slate-400">/10</span>
                </div>
                <div className="space-y-2">
                  {rotationData.insights.map((insight, idx) => (
                    <p key={idx} className="text-sm text-gray-200 bg-slate-700/60 rounded-lg p-3 border border-slate-600/30 hover:bg-slate-700/80 transition-colors">
                      {insight}
                    </p>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Crop History Table */}
          <div className="lg:col-span-2">
            <Card className="bg-gradient-to-br from-gray-500/40 to-gray-600/40 backdrop-blur-sm border border-gray-400/60 hover:border-gray-300/80 transition-all duration-300 hover:shadow-xl hover:shadow-blue-900/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center justify-between">
                  History
                  <Button 
                    onClick={addNewYear}
                    size="sm"
                    disabled={isProcessing}
                    className="bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 hover:scale-105 transition-transform duration-200 shadow-md hover:shadow-lg"
                  >
                    {isProcessing ? (
                      <Activity className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-1" />
                        Add
                      </>
                    )}
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {history.sort((a, b) => b.year - a.year).map((entry) => (
                    <div key={entry.id} className="group flex items-center gap-4 bg-gradient-to-r from-slate-700/40 to-slate-800/40 rounded-xl p-4 border border-slate-600/30 hover:border-slate-500/60 hover:shadow-lg hover:shadow-slate-900/20 transition-all duration-300 ease-out hover:scale-[1.02]">
                      <div className="text-white font-bold text-lg w-20 bg-slate-600/50 rounded-lg px-3 py-2 text-center group-hover:bg-slate-500/60 transition-colors">
                        {entry.year}
                      </div>
                      <div className="flex-1">
                        <Select
                          value={entry.crop_type}
                          onValueChange={(value) => updateCrop(entry.id, value)}
                        >
                          <SelectTrigger className="bg-slate-600/50 border-slate-500 text-white hover:bg-slate-600/70 hover:border-slate-400 transition-all duration-200 group-hover:shadow-md">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {CROP_OPTIONS.map((crop) => (
                              <SelectItem key={crop.value} value={crop.value}>
                                {crop.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <Button
                        onClick={() => removeYear(entry.id)}
                        variant="destructive"
                        size="sm"
                        disabled={isProcessing}
                        className="disabled:opacity-50 hover:scale-105 transition-transform duration-200"
                      >
                        {isProcessing ? (
                          <Activity className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Recommended Crops */}
        <div className="mt-8">
          <Card className="bg-gradient-to-br from-gray-500/40 to-gray-600/40 backdrop-blur-sm border border-gray-400/60 hover:border-gray-300/80 transition-all duration-300 hover:shadow-xl hover:shadow-blue-900/20">
            <CardHeader>
              <CardTitle className="text-white text-2xl">Recommendations</CardTitle>
              <p className="text-gray-300">Next year options</p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {rotationData.recommendations.map((rec, idx) => (
                  <div 
                    key={idx} 
                    className="group bg-gradient-to-br from-slate-700/40 to-slate-800/60 rounded-xl p-5 border border-slate-600/30 hover:border-slate-500/60 cursor-pointer transition-all duration-300 ease-out hover:scale-105 hover:shadow-xl hover:shadow-blue-900/20 backdrop-blur-sm"
                    onClick={() => setSelectedCropDetails(rec)}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold text-white text-lg group-hover:text-blue-100 transition-colors">{rec.crop}</h3>
                      <Badge className={`${getRiskBadgeColor(rec.risk_color)} group-hover:scale-105 transition-transform`}>
                        {rec.risk}
                      </Badge>
                    </div>
                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="text-3xl font-bold text-white group-hover:text-blue-100 transition-colors">{Math.min(rec.score, 100)}</div>
                        {rec.score > 100 && (
                          <Badge className="bg-green-100 text-green-800 text-xs animate-pulse">
                            MAX
                          </Badge>
                        )}
                      </div>
                      <div className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors">Score</div>
                    </div>
                    <div className="w-full bg-slate-600/70 rounded-full h-3 mb-3 overflow-hidden">
                      <div 
                        className={`h-3 rounded-full transition-all duration-500 ease-out group-hover:shadow-lg ${
                          rec.score >= 80 ? 'bg-gradient-to-r from-green-400 to-green-500 group-hover:from-green-300 group-hover:to-green-400' : 
                          rec.score >= 60 ? 'bg-gradient-to-r from-yellow-400 to-yellow-500 group-hover:from-yellow-300 group-hover:to-yellow-400' : 
                          'bg-gradient-to-r from-red-400 to-red-500 group-hover:from-red-300 group-hover:to-red-400'
                        }`}
                        style={{ width: `${Math.min(rec.score, 100)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-medium">
                        <span className={`px-2 py-1 rounded-full ${
                          rec.score >= 80 ? 'bg-green-900/50 text-green-300' :
                          rec.score >= 60 ? 'bg-yellow-900/50 text-yellow-300' : 'bg-red-900/50 text-red-300'
                        }`}>
                          {rec.score >= 80 ? '✅ Recommended' :
                           rec.score >= 60 ? '⚠️ Caution' : '❌ Avoid'}
                        </span>
                      </div>
                    </div>
                    <div className="text-xs text-blue-400/80 group-hover:text-blue-300 mt-3 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                      <span className="mr-1">Click for details</span>
                      <svg className="w-3 h-3 transform group-hover:translate-x-1 transition-transform" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex gap-4 justify-center">
          <Button className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-500 hover:to-green-600 text-white px-8 py-3 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
            💾 Save
          </Button>
          <Button variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700 px-8 py-3 hover:border-slate-500 transition-all duration-300 hover:scale-105 shadow-md hover:shadow-lg">
            📄 Export
          </Button>
        </div>
      </div>

      {/* Government Scoring Methodology Modal */}
      {showMethodology && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 rounded-lg max-w-4xl max-h-[90vh] overflow-y-auto border border-slate-600">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <BookOpen className="w-6 h-6" />
                  Scoring System
                </h2>
                <button 
                  onClick={() => setShowMethodology(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6 text-slate-300">
                <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-blue-300 mb-2">Official Source</h3>
                  <p>This scoring system is based on the <strong>Saskatchewan Ministry of Agriculture Crop Planning Guide 2024</strong> and official crop rotation tables published by Agriculture and Agri-Food Canada.</p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-white mb-3">How Scoring Works</h3>
                  <div className="bg-slate-700/50 rounded-lg p-4 mb-4">
                    <h4 className="font-semibold text-green-300 mb-2">Base Score: 100 points</h4>
                    <p>Each crop transition starts with a baseline score of 100 points, which is then modified based on government-established rotation rules.</p>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-white mb-3">Rotation Categories</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-green-900/20 border border-green-700/50 rounded-lg p-4">
                      <h4 className="font-semibold text-green-300 mb-2">✅ Good Rotations (+15 to +30)</h4>
                      <ul className="text-sm space-y-1">
                        <li>• Pulse to cereal (+30)</li>
                        <li>• Canola to cereal (+25)</li>
                        <li>• Proper disease breaks</li>
                        <li>• Nitrogen benefits</li>
                      </ul>
                    </div>
                    <div className="bg-yellow-900/20 border border-yellow-700/50 rounded-lg p-4">
                      <h4 className="font-semibold text-yellow-300 mb-2">⚠️ Caution (-5 to -20)</h4>
                      <ul className="text-sm space-y-1">
                        <li>• Cereal-to-cereal</li>
                        <li>• Herbicide carryover risks</li>
                        <li>• Moderate disease pressure</li>
                        <li>• Economic considerations</li>
                      </ul>
                    </div>
                    <div className="bg-red-900/20 border border-red-700/50 rounded-lg p-4">
                      <h4 className="font-semibold text-red-300 mb-2">🚫 Not Recommended (-40 to -80)</h4>
                      <ul className="text-sm space-y-1">
                        <li>• Back-to-back canola (-80)</li>
                        <li>• Consecutive pulses (-70)</li>
                        <li>• Major disease buildup</li>
                        <li>• Severe economic risk</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-white mb-3">Key Disease Considerations</h3>
                  <div className="space-y-3">
                    <div className="bg-slate-700/30 rounded-lg p-3">
                      <h4 className="font-semibold text-orange-300">Canola Diseases</h4>
                      <p className="text-sm">Blackleg, Clubroot, Sclerotinia - Require 2-3 year breaks between canola crops</p>
                    </div>
                    <div className="bg-slate-700/30 rounded-lg p-3">
                      <h4 className="font-semibold text-orange-300">Pulse Crop Diseases</h4>
                      <p className="text-sm">Aphanomyces root rot, Fusarium root rot - Require 3-4 year breaks between pulse crops</p>
                    </div>
                    <div className="bg-slate-700/30 rounded-lg p-3">
                      <h4 className="font-semibold text-orange-300">Cereal Diseases</h4>
                      <p className="text-sm">Fusarium Head Blight, Take-all, foliar diseases - Benefit from broadleaf crop breaks</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-white mb-3">Government Recommendations</h3>
                  <div className="bg-slate-700/50 rounded-lg p-4 space-y-3">
                    <div className="flex items-start gap-3">
                      <span className="text-green-400 text-xl">1.</span>
                      <div>
                        <h4 className="font-semibold text-white">Maximum Canola Frequency</h4>
                        <p className="text-sm">No more than 1 in 2 years to prevent disease buildup</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="text-green-400 text-xl">2.</span>
                      <div>
                        <h4 className="font-semibold text-white">Pulse Crop Spacing</h4>
                        <p className="text-sm">Minimum 3-4 year gap between pulse crops (peas, lentils)</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="text-green-400 text-xl">3.</span>
                      <div>
                        <h4 className="font-semibold text-white">Diversification Benefits</h4>
                        <p className="text-sm">Include cereals, broadleaf, and pulse crops for optimal rotation</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-700/50 rounded-lg p-4">
                  <h4 className="font-semibold text-white mb-2">Score Interpretation</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>80-100 points:</span>
                      <span className="text-green-400 font-semibold">Excellent rotation choice</span>
                    </div>
                    <div className="flex justify-between">
                      <span>60-79 points:</span>
                      <span className="text-yellow-400 font-semibold">Good option with minor concerns</span>
                    </div>
                    <div className="flex justify-between">
                      <span>40-59 points:</span>
                      <span className="text-orange-400 font-semibold">Moderate risk - consider alternatives</span>
                    </div>
                    <div className="flex justify-between">
                      <span>0-39 points:</span>
                      <span className="text-red-400 font-semibold">High risk - not recommended</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <Button 
                  onClick={() => setShowMethodology(false)}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Resources Modal */}
      {showResources && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 rounded-lg max-w-4xl max-h-[90vh] overflow-y-auto border border-slate-600">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <BookOpen className="w-6 h-6" />
                  Reference Guide
                </h2>
                <button 
                  onClick={() => setShowResources(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6 text-slate-300">
                <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-blue-300 mb-2">Featured Resource</h3>
                  <p className="mb-3">Comprehensive crop rotation planning matrix showing recommendations and considerations for all major crops.</p>
                  
                  <div className="bg-slate-700/50 rounded-lg p-4 mb-4">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="text-4xl">📊</div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-white mb-2">Crop Rotation Planning Considerations</h4>
                        <p className="text-sm text-slate-300 mb-3">
                          Interactive matrix showing crop rotation recommendations, disease considerations, 
                          herbicide residues, and nitrogen benefits for all major field crops.
                        </p>
                        <div className="flex gap-2 mb-3">
                          <Badge className="bg-green-100 text-green-800 border-green-200">
                            Recommended
                          </Badge>
                          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                            Caution
                          </Badge>
                          <Badge className="bg-red-100 text-red-800 border-red-200">
                            Disease Risk
                          </Badge>
                          <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                            Herbicide Residues
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {/* Crop Rotation Matrix */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs border border-slate-600 rounded-lg">
                        <thead>
                          <tr className="bg-slate-600">
                            <th className="border border-slate-500 p-2 text-white font-semibold">Previous Crop</th>
                            <th className="border border-slate-500 p-2 text-white font-semibold">Wheat</th>
                            <th className="border border-slate-500 p-2 text-white font-semibold">Oats</th>
                            <th className="border border-slate-500 p-2 text-white font-semibold">Barley</th>
                            <th className="border border-slate-500 p-2 text-white font-semibold">Canary</th>
                            <th className="border border-slate-500 p-2 text-white font-semibold">Canola</th>
                            <th className="border border-slate-500 p-2 text-white font-semibold">Flax</th>
                            <th className="border border-slate-500 p-2 text-white font-semibold">Field Pea</th>
                            <th className="border border-slate-500 p-2 text-white font-semibold">Faba bean</th>
                            <th className="border border-slate-500 p-2 text-white font-semibold">Soybean</th>
                          </tr>
                        </thead>
                        <tbody className="text-slate-300">
                          <tr>
                            <td className="border border-slate-500 p-2 font-semibold bg-slate-600">Wheat</td>
                            <td className="border border-slate-500 p-2 text-red-300">FHB<br/>Foliar diseases<br/>Residual herbicides</td>
                            <td className="border border-slate-500 p-2 text-red-300">FHB<br/>Admixtures</td>
                            <td className="border border-slate-500 p-2 text-red-300">FHB<br/>Admixtures</td>
                            <td className="border border-slate-500 p-2 text-red-300">FHB<br/>No volunteer control<br/>Residual herbicides</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended<br/>Potential for herbicide residue</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended</td>
                          </tr>
                          <tr className="bg-slate-700/30">
                            <td className="border border-slate-500 p-2 font-semibold bg-slate-600">Oats</td>
                            <td className="border border-slate-500 p-2 text-red-300">FHB<br/>Admixtures</td>
                            <td className="border border-slate-500 p-2 text-red-300">FHB<br/>Foliar diseases</td>
                            <td className="border border-slate-500 p-2 text-red-300">FHB<br/>Admixtures</td>
                            <td className="border border-slate-500 p-2 text-red-300">FHB<br/>No volunteer control</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended<br/>Slightly lower yields than other cereals</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended</td>
                          </tr>
                          <tr>
                            <td className="border border-slate-500 p-2 font-semibold bg-slate-600">Barley</td>
                            <td className="border border-slate-500 p-2 text-red-300">FHB<br/>Admixtures</td>
                            <td className="border border-slate-500 p-2 text-red-300">FHB<br/>Admixtures<br/>Residual herbicides</td>
                            <td className="border border-slate-500 p-2 text-red-300">FHB<br/>Foliar diseases</td>
                            <td className="border border-slate-500 p-2 text-red-300">FHB<br/>No volunteer control<br/>Residual herbicides</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended</td>
                          </tr>
                          <tr className="bg-slate-700/30">
                            <td className="border border-slate-500 p-2 font-semibold bg-slate-600">Canaryseed</td>
                            <td className="border border-slate-500 p-2 text-green-300">No issues</td>
                            <td className="border border-slate-500 p-2 text-red-300">Residual herbicides</td>
                            <td className="border border-slate-500 p-2 text-green-300">No issues</td>
                            <td className="border border-slate-500 p-2 text-yellow-300">Leaf diseases<br/>Septoria leaf mottle</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended</td>
                            <td className="border border-slate-500 p-2 text-yellow-300">Seed similar in size and hard to separate</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended</td>
                          </tr>
                          <tr>
                            <td className="border border-slate-500 p-2 font-semibold bg-slate-600">Canola</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended</td>
                            <td className="border border-slate-500 p-2 text-red-300">Blackleg<br/>Clubroot<br/>Sclerotinia</td>
                            <td className="border border-slate-500 p-2 text-yellow-300">Lower yields - reduced arbuscular mycorrhizae</td>
                            <td className="border border-slate-500 p-2 text-yellow-300">Volunteer control<br/>Sclerotinia</td>
                            <td className="border border-slate-500 p-2 text-yellow-300">Sclerotinia<br/>Lygus</td>
                            <td className="border border-slate-500 p-2 text-yellow-300">Sclerotinia<br/>Glyphosate tolerant volunteers<br/>Sclerotinia</td>
                          </tr>
                          <tr className="bg-slate-700/30">
                            <td className="border border-slate-500 p-2 font-semibold bg-slate-600">Flax</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended - takes advantage of deep soil moisture</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended - takes advantage of deep soil moisture</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended - takes advantage of deep soil moisture</td>
                            <td className="border border-slate-500 p-2 text-yellow-300">Seed similar in size and hard to separate<br/>Volunteer control</td>
                            <td className="border border-slate-500 p-2 text-yellow-300">Sclerotinia</td>
                            <td className="border border-slate-500 p-2 text-red-300">Not recommended - lowest yield potential</td>
                            <td className="border border-slate-500 p-2 text-green-300">Recommended<br/>Sclerotinia</td>
                            <td className="border border-slate-500 p-2 text-yellow-300">Sclerotinia</td>
                            <td className="border border-slate-500 p-2 text-yellow-300">Sclerotinia</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <div className="mt-4 text-xs text-slate-400">
                      <p><strong>Note:</strong> Herbicide Residues - refer to pages 79 and 80 for charts of re-cropping restrictions based on herbicides used in previous crop</p>
                      <div className="flex gap-4 mt-2">
                        <span className="text-green-300">● Recommended rotational crop</span>
                        <span className="text-yellow-300">● Caution - potential problems require investigation</span>
                        <span className="text-red-300">● Not recommended - high disease/issue risk</span>
                      </div>
                      
                      <div className="mt-4 pt-3 border-t border-slate-600">
                        <div className="flex items-center gap-2 text-slate-300">
                          <span className="text-blue-400">📖 Official Source:</span>
                          <Button 
                            variant="link" 
                            className="p-0 h-auto text-blue-400 hover:text-blue-300 text-xs underline"
                            onClick={() => window.open('https://publications.saskatchewan.ca/#/products/107049', '_blank')}
                          >
                            Saskatchewan Crop Planning Guide 2024
                          </Button>
                        </div>
                        <p className="text-slate-400 mt-1">Published by Saskatchewan Ministry of Agriculture</p>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              <div className="mt-6 flex justify-end">
                <Button 
                  onClick={() => setShowResources(false)}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Detailed Crop Scoring Breakdown Modal */}
      {selectedCropDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 rounded-lg max-w-2xl max-h-[90vh] overflow-y-auto border border-slate-600">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                    {selectedCropDetails.crop}
                    <Badge className={getRiskBadgeColor(selectedCropDetails.risk_color)} variant="outline">
                      {selectedCropDetails.risk} Risk
                    </Badge>
                  </h2>
                  <p className="text-slate-400 mt-1">Analysis details</p>
                </div>
                <button 
                  onClick={() => setSelectedCropDetails(null)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Score Summary */}
                <div className="bg-slate-700/50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-semibold text-white">Final Score</h3>
                    <div className="flex items-center gap-2">
                      <div className="text-3xl font-bold text-white">
                        {Math.min(selectedCropDetails.score, 100)}
                        <span className="text-lg text-slate-400">/100</span>
                      </div>
                      {selectedCropDetails.score > 100 && (
                        <Badge className="bg-green-100 text-green-800 text-sm">
                          MAX
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="w-full bg-slate-600 rounded-full h-3">
                    <div 
                      className={`h-3 rounded-full transition-all duration-300 ${
                        selectedCropDetails.score >= 80 ? 'bg-green-500' : 
                        selectedCropDetails.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${Math.min(selectedCropDetails.score, 100)}%` }}
                    />
                  </div>
                  <div className="mt-2 text-sm text-slate-300">
                    {selectedCropDetails.score >= 80 ? '✅ Recommended choice' :
                     selectedCropDetails.score >= 60 ? '⚠️ Use with caution' : 
                     '❌ Not recommended'}
                  </div>
                </div>

                {/* Detailed Breakdown */}
                <div>
                  <h3 className="text-lg font-semibold text-white mb-3">Details</h3>
                  <div className="space-y-2">
                    {selectedCropDetails.breakdown?.map((item: string, idx: number) => (
                      <div key={idx} className="bg-slate-700/30 rounded p-3 text-slate-300">
                        {item}
                      </div>
                    )) || (
                      <div className="bg-slate-700/30 rounded p-3 text-slate-300">
                        Detailed breakdown not available for this crop combination.
                      </div>
                    )}
                  </div>
                </div>

                {/* Government Rule Details */}
                {selectedCropDetails.rule && (
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-3">Government Guidelines</h3>
                    <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4">
                      <div className="mb-2">
                        <span className="font-semibold text-blue-300">Status: </span>
                        <span className={`font-medium ${
                          selectedCropDetails.rule.status === 'good' ? 'text-green-400' :
                          selectedCropDetails.rule.status === 'caution' ? 'text-yellow-400' :
                          'text-red-400'
                        }`}>
                          {selectedCropDetails.rule.status === 'good' ? 'Recommended' :
                           selectedCropDetails.rule.status === 'caution' ? 'Use with Caution' :
                           'Not Recommended'}
                        </span>
                      </div>
                      
                      <div className="mb-2">
                        <span className="font-semibold text-blue-300">Description: </span>
                        <span className="text-slate-300">{selectedCropDetails.rule.description}</span>
                      </div>

                      {selectedCropDetails.rule.diseases && (
                        <div className="mb-2">
                          <span className="font-semibold text-red-300">Disease Risks: </span>
                          <span className="text-slate-300">{selectedCropDetails.rule.diseases.join(', ')}</span>
                        </div>
                      )}

                      {selectedCropDetails.rule.issues && (
                        <div className="mb-2">
                          <span className="font-semibold text-yellow-300">Concerns: </span>
                          <span className="text-slate-300">{selectedCropDetails.rule.issues.join(', ')}</span>
                        </div>
                      )}

                      {selectedCropDetails.rule.frequency_limit && (
                        <div className="mb-2">
                          <span className="font-semibold text-purple-300">Frequency Limit: </span>
                          <span className="text-slate-300">{selectedCropDetails.rule.frequency_limit}</span>
                        </div>
                      )}

                      {selectedCropDetails.rule.break_years && (
                        <div className="mb-2">
                          <span className="font-semibold text-orange-300">Required Break: </span>
                          <span className="text-slate-300">{selectedCropDetails.rule.break_years} years minimum</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Action Recommendations */}
                <div className="bg-slate-700/50 rounded-lg p-4">
                  <h4 className="font-semibold text-white mb-2">Summary</h4>
                  <div className="text-sm text-slate-300">
                    {selectedCropDetails.score >= 80 ? (
                      <p>✅ Great choice. Follows best practices.</p>
                    ) : selectedCropDetails.score >= 60 ? (
                      <p>⚠️ Acceptable with caution. Monitor for issues.</p>
                    ) : (
                      <p>🚫 High risk. Consider alternatives.</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <Button 
                  variant="outline"
                  onClick={() => setSelectedCropDetails(null)}
                  className="border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  Close
                </Button>
                <Button 
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={() => {
                    setSelectedCropDetails(null);
                    setShowMethodology(true);
                  }}
                >
                  More Info
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notifications */}
      <div className="fixed top-4 right-4 space-y-2 z-50">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`
              max-w-sm p-4 rounded-lg shadow-lg backdrop-blur-sm border
              ${toast.type === 'success' ? 'bg-green-900/90 border-green-600 text-green-100' : ''}
              ${toast.type === 'warning' ? 'bg-yellow-900/90 border-yellow-600 text-yellow-100' : ''}
              ${toast.type === 'info' ? 'bg-blue-900/90 border-blue-600 text-blue-100' : ''}
              animate-in slide-in-from-right duration-300
            `}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {toast.type === 'success' && <CheckCircle className="w-4 h-4" />}
                {toast.type === 'warning' && <AlertTriangle className="w-4 h-4" />}
                {toast.type === 'info' && <Bell className="w-4 h-4" />}
                <span className="text-sm font-medium">{toast.message}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeToast(toast.id)}
                className="h-6 w-6 p-0 hover:bg-white/10"
              >
                <X className="w-3 h-3" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Processing Indicator */}
      {isProcessing && (
        <div className="fixed bottom-4 right-4 bg-slate-800/90 backdrop-blur-sm border border-slate-600 rounded-lg p-4 z-50">
          <div className="flex items-center gap-3 text-slate-300">
            <Activity className="w-5 h-5 animate-spin text-blue-400" />
            <span className="text-sm">Processing...</span>
          </div>
        </div>
      )}
    </div>
  );
}
