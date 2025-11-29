"use client";
import Link from 'next/link';
import { MapPin, CloudRain, Thermometer, Bug, Leaf, TrendingUp, AlertTriangle, BarChart3, Wheat, ChevronRight } from 'lucide-react';
import UserMenu from '@/components/UserMenu';

export default function LandingPage() {
  const features = [
    {
      icon: <CloudRain className="w-8 h-8" />,
      title: "Real-Time Weather",
      description: "Live rainfall, temperature, wind, humidity & frost probability updated every 30-60 minutes",
      gradient: "from-blue-500 to-cyan-400"
    },
    {
      icon: <Leaf className="w-8 h-8" />,
      title: "NDVI & Crop Health",
      description: "Satellite-based vegetation stress detection with 5-day updates for early yield drop alerts",
      gradient: "from-green-500 to-emerald-400"
    },
    {
      icon: <Bug className="w-8 h-8" />,
      title: "Pest & Disease Risk",
      description: "AI-powered predictions for flea beetles, grasshoppers, sclerotinia & FHB - 3-10 days early",
      gradient: "from-amber-500 to-orange-400"
    },
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: "Soil & Drought Layers",
      description: "NASA SMAP soil moisture data with drought index (SPI model) and anomaly detection",
      gradient: "from-purple-500 to-pink-400"
    }
  ];

  const stats = [
    { value: "40M+", label: "Acres Monitored", color: "text-green-400" },
    { value: "$18B", label: "Annual Crop Value", color: "text-blue-400" },
    { value: "40K+", label: "SK Farmers", color: "text-amber-400" },
    { value: "Real-Time", label: "Data Updates", color: "text-purple-400" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-green-500 rounded-full filter blur-3xl opacity-10 animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500 rounded-full filter blur-3xl opacity-10 animate-pulse delay-1000"></div>

        {/* Navigation */}
        <nav className="relative z-10 container mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-600 rounded-lg flex items-center justify-center">
                <Wheat className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-white">AgriMap</span>
              <span className="px-3 py-1 bg-green-500/20 text-green-400 text-xs font-semibold rounded-full border border-green-500/30">
                Saskatchewan
              </span>
            </div>
            <div className="flex items-center space-x-6">
              <Link href="/map" className="text-slate-300 hover:text-white transition-colors">
                Map
              </Link>
              <Link href="/fields" className="text-slate-300 hover:text-white transition-colors">
                Fields
              </Link>
              <Link href="/crop-rotation" className="text-slate-300 hover:text-white transition-colors">
                Crop Rotation
              </Link>
              <UserMenu />
            </div>
          </div>
        </nav>

        {/* Hero Content */}
        <div className="relative z-10 container mx-auto px-6 pt-20 pb-32">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center space-x-2 bg-green-500/10 border border-green-500/30 px-4 py-2 rounded-full mb-6">
              <AlertTriangle className="w-4 h-4 text-green-400" />
              <span className="text-green-400 text-sm font-medium">Early Warning System Active</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Turn Crop Reports Into
              <span className="block bg-gradient-to-r from-green-400 via-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                Real-Time Intelligence
              </span>
            </h1>
            
            <p className="text-xl text-slate-300 mb-12 max-w-2xl mx-auto leading-relaxed">
              Detect crop risks early with AI-powered heat maps. We unify weather, soil, satellite, pest & disease data 
              into a single platform built for Saskatchewan agriculture.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link 
                href="/map"
                className="group px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-lg shadow-xl hover:shadow-green-500/50 transition-all hover:scale-105 flex items-center space-x-2"
              >
                <MapPin className="w-5 h-5" />
                <span>Launch Interactive Map</span>
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              
              <Link 
                href="/fields"
                className="px-8 py-4 bg-slate-800/50 backdrop-blur-sm text-white font-semibold rounded-lg border border-slate-700 hover:border-slate-600 transition-all hover:scale-105 flex items-center space-x-2"
              >
                <BarChart3 className="w-5 h-5" />
                <span>View Dashboard</span>
              </Link>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto mt-20">
            {stats.map((stat, idx) => (
              <div key={idx} className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6 text-center hover:border-slate-600 transition-all">
                <div className={`text-3xl font-bold ${stat.color} mb-2`}>{stat.value}</div>
                <div className="text-slate-400 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="relative bg-slate-900/50 backdrop-blur-sm py-24">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              Province-Wide Agricultural Intelligence
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Real-time data layers that give you the complete picture of Saskatchewan crop conditions
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {features.map((feature, idx) => (
              <div 
                key={idx}
                className="group bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 hover:border-slate-600 transition-all hover:transform hover:scale-105"
              >
                <div className={`w-16 h-16 bg-gradient-to-br ${feature.gradient} rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <div className="text-white">
                    {feature.icon}
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">{feature.title}</h3>
                <p className="text-slate-400 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="relative py-24">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-2xl p-12 text-center">
            <h2 className="text-4xl font-bold text-white mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-slate-300 text-lg mb-8 max-w-2xl mx-auto">
              Join thousands of Saskatchewan farmers using real-time intelligence to protect their crops and maximize yields
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link 
                href="/map"
                className="px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-lg shadow-xl hover:shadow-green-500/50 transition-all hover:scale-105"
              >
                Start Free Trial
              </Link>
              <Link 
                href="/fields"
                className="px-8 py-4 bg-transparent text-green-400 font-semibold rounded-lg border border-green-500/50 hover:bg-green-500/10 transition-all"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative border-t border-slate-800 py-12">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-emerald-600 rounded-lg flex items-center justify-center">
                <Wheat className="w-5 h-5 text-white" />
              </div>
              <span className="text-white font-semibold">AgriMap Saskatchewan</span>
            </div>
            <div className="text-slate-400 text-sm">
              © 2025 AgriMap. Turning crop data into actionable intelligence.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
