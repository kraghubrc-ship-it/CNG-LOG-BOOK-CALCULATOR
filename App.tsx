import React, { useState, useMemo, useEffect } from 'react';
import { Fuel, Coins, TrendingUp, Phone, MapPin, BadgeCheck, Wrench, ChevronRight, BarChart3, PieChart, Sparkles, Calculator, BookOpen, Car, Facebook, Instagram, Mail, MessageCircle, Leaf, Globe, Cpu, Award, ThumbsUp, Zap } from 'lucide-react';
import { CalculatorInput } from './components/CalculatorInput';
import { ResultsCard } from './components/ResultsCard';
import { SavingsChart } from './components/SavingsChart';
import { CostComparisonChart } from './components/CostComparisonChart';
import { SavingsPercentageGauge } from './components/SavingsPercentageGauge';
import { AIInsight } from './components/AIInsight';
import { LogBook } from './components/LogBook';
import { OwnerProfileComponent } from './components/OwnerProfile';
import { CalculationData, InputState } from './types';

// --- APP CONFIGURATION ---
// Default values if no custom logo is uploaded
const DEFAULT_LOGO_URL = "https://iili.io/f8IQpEl.png"; 
const COMPANY_NAME = "SHAKAMBHARI DISTRIBUTORS";
const COMPANY_TAGLINE = "Govt. Approved Since 1997";
const COMPANY_ADDRESS_MAP_URL = "https://www.google.com/maps/dir//Matru-Chaya,+near+Madras+Auto+Service,+Jayanagar,+Vidya+Nagar,+Hubballi,+Karnataka+580021/@15.3577513,75.1195103,15z/data=!4m8!4m7!1m0!1m5!1m1!1s0x3bb8d730df7a826d:0x70e7361155daf469!2m2!1d75.1239671!2d15.3612024?entry=ttu&g_ep=EgoyMDI2MDEwNy4wIKXMDSoASAFQAw%3D%3D";

export const App: React.FC = () => {
  // View State: 'calculator' | 'logbook' | 'profile'
  const [viewMode, setViewMode] = useState<'calculator' | 'logbook' | 'profile'>('profile');
  const [currentLogo, setCurrentLogo] = useState(DEFAULT_LOGO_URL);

  // Helper to refresh logo from local storage
  const refreshLogo = () => {
    const savedProfile = localStorage.getItem('cng_owner_profile');
    if (savedProfile) {
        try {
            const parsed = JSON.parse(savedProfile);
            if (parsed.customLogo) {
                setCurrentLogo(parsed.customLogo);
            } else {
                setCurrentLogo(DEFAULT_LOGO_URL);
            }
        } catch (e) {
            console.error("Error loading profile logo", e);
            setCurrentLogo(DEFAULT_LOGO_URL);
        }
    } else {
        setCurrentLogo(DEFAULT_LOGO_URL);
    }
  };

  // Load Custom Logo on mount
  useEffect(() => {
    refreshLogo();
  }, []);

  // Handler to navigate to logo upload section
  const handleLogoClick = () => {
      setViewMode('profile');
      setTimeout(() => {
          const element = document.getElementById('logo-upload-section');
          if (element) {
              element.scrollIntoView({ behavior: 'smooth', block: 'center' });
              element.classList.add('ring-4', 'ring-purple-400', 'transition-all', 'duration-500');
              setTimeout(() => {
                  element.classList.remove('ring-4', 'ring-purple-400');
              }, 1500);
          }
      }, 100);
  };

  // Default values
  const [inputs, setInputs] = useState<InputState>({
    dailyDistance: 40,
    petrolPrice: 96,
    petrolMileage: 15,
    cngPrice: 76,
    cngMileage: 22.5,
  });

  const [showAnalysis, setShowAnalysis] = useState(false);

  const results: CalculationData = useMemo(() => {
    const petrolCostPerKm = inputs.petrolPrice / inputs.petrolMileage;
    const cngCostPerKm = inputs.cngPrice / inputs.cngMileage;
    const savingsPerKm = petrolCostPerKm - cngCostPerKm;

    const dailyDistance = inputs.dailyDistance;
    const dailySavings = savingsPerKm * dailyDistance;
    const monthlySavings = dailySavings * 26;
    const yearlySavings = dailySavings * 365;

    const monthlyPetrolCost = (petrolCostPerKm * dailyDistance) * 26;
    const monthlyCngCost = (cngCostPerKm * dailyDistance) * 26;
    
    const savingsPercentage = monthlyPetrolCost > 0 
        ? (monthlySavings / monthlyPetrolCost) * 100 
        : 0;

    return {
      petrolCostPerKm,
      cngCostPerKm,
      savingsPerKm,
      dailySavings,
      monthlySavings,
      yearlySavings,
      monthlyPetrolCost,
      monthlyCngCost,
      savingsPercentage,
    };
  }, [inputs]);

  const handleInputChange = (field: keyof InputState, value: number) => {
    setInputs((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === 'petrolMileage') {
        updated.cngMileage = parseFloat((value * 1.5).toFixed(2));
      }
      return updated;
    });
    setShowAnalysis(false);
  };

  const handleShareResults = () => {
    const message = `*CNG SAVINGS INQUIRY*%0A%0A` +
        `I am interested in CNG conversion. Here are my driving details:%0A` +
        `🚗 Daily Travel: ${inputs.dailyDistance} km%0A` +
        `⛽ Petrol Price: ₹${inputs.petrolMileage}/L%0A` +
        `📉 Current Mileage: ${inputs.petrolMileage} kmpl%0A` +
        `--------------------------------%0A` +
        `💰 *Estimated Savings:*%0A` +
        `Monthly: ₹${results.monthlySavings.toFixed(0)}%0A` +
        `Yearly: ₹${results.yearlySavings.toFixed(0)}%0A` +
        `%0APlease contact me with kit options.`;
    
    window.open(`https://wa.me/917795542361?text=${message}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?q=80&w=2574&auto=format&fit=crop')] bg-cover bg-fixed bg-center">
      <div className="min-h-screen w-full bg-gradient-to-b from-primary-50/90 via-primary-100/80 to-primary-200/90 backdrop-blur-sm pb-8">
        
        {/* NEW: Emerald Green Glass Navbar */}
        <nav className="sticky top-0 z-50 bg-emerald-700/85 border-b border-emerald-500 shadow-lg backdrop-blur-md transition-all duration-300">
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3 cursor-pointer group" onClick={handleLogoClick} title="Click to change logo">
              <div className="h-12 w-12 bg-white rounded-full shadow-[0_0_15px_rgba(16,185,129,0.5)] p-0.5 border-2 border-emerald-300 flex items-center justify-center overflow-hidden shrink-0 transform group-hover:scale-110 transition-transform duration-300 relative">
                 <img 
                    src={currentLogo} 
                    alt="Logo" 
                    className="h-full w-full object-cover rounded-full bg-white"
                    onError={(e) => {
                         e.currentTarget.src = DEFAULT_LOGO_URL;
                    }}
                 />
                 <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Wrench className="w-4 h-4 text-white" />
                 </div>
              </div>
              <h1 className="text-xl md:text-2xl font-heading font-black text-white tracking-wider whitespace-nowrap drop-shadow-md">
                {COMPANY_NAME}
              </h1>
            </div>
            <div className="hidden md:flex items-center gap-2 bg-emerald-900/30 px-4 py-1.5 rounded-full border border-emerald-400/50 shadow-inner backdrop-blur-sm">
               <BadgeCheck className="w-4 h-4 text-emerald-200 fill-emerald-800" />
               <span className="text-xs font-bold text-emerald-50 tracking-wide">{COMPANY_TAGLINE}</span>
            </div>
          </div>
        </nav>

        <main className="max-w-4xl mx-auto p-4 space-y-8 mt-6">
          
          {/* Logo & Intro Section */}
          <div className="text-center space-y-8 mb-8 animate-fade-in-up">
            <div className="relative inline-block group cursor-pointer" onClick={handleLogoClick} title="Click to change logo">
                <div className="absolute inset-0 bg-gradient-to-tr from-emerald-400 to-teal-300 rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity duration-500 animate-pulse"></div>
                <img 
                  src={currentLogo} 
                  alt="Company Logo" 
                  className="relative h-32 w-32 md:h-40 md:w-40 object-contain mx-auto drop-shadow-2xl transition-transform transform group-hover:scale-105 duration-300 rounded-full bg-white ring-4 ring-white/50"
                  onError={(e) => {
                    e.currentTarget.src = DEFAULT_LOGO_URL;
                  }}
                />
                 <div className="absolute bottom-0 right-0 bg-white rounded-full p-2 shadow-lg border border-gray-200 opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0">
                    <Wrench className="w-4 h-4 text-emerald-600" />
                 </div>
            </div>
            
            <div className="space-y-6">
               <h2 className="text-4xl md:text-5xl font-heading font-extrabold text-primary-950 tracking-tight drop-shadow-sm">
                 Smart Savings Hub
               </h2>
               
               {/* Elegant Glass High-Tech Box */}
               <div className="max-w-4xl mx-auto relative group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-3xl blur opacity-20 group-hover:opacity-30 transition duration-1000"></div>
                  <div className="relative p-6 md:p-8 bg-white/20 backdrop-blur-xl border border-white/60 rounded-3xl shadow-2xl flex flex-col items-center justify-center text-center transition-all hover:bg-white/30">
                      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/80 to-transparent"></div>
                      <span className="text-lg md:text-xl text-primary-900 font-medium tracking-wide mb-2 font-heading opacity-90">
                        Switch to CNG & Save Big with
                      </span>
                      <h1 className="text-2xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-900 via-green-700 to-emerald-900 tracking-tight leading-tight filter drop-shadow-sm mb-3">
                        {COMPANY_NAME}
                      </h1>
                      <div className="flex items-center justify-center space-x-4 opacity-90">
                         <div className="h-px w-8 bg-gradient-to-r from-transparent to-primary-800"></div>
                         <span className="text-xs md:text-sm font-bold text-primary-900 uppercase tracking-[0.3em] drop-shadow-sm">
                           AUTOGAS PRODUCTS
                         </span>
                         <div className="h-px w-8 bg-gradient-to-l from-transparent to-primary-800"></div>
                      </div>
                  </div>
               </div>
            </div>

            {/* TOGGLE SWITCH */}
            <div className="flex justify-center mt-8">
               <div className="bg-white/30 backdrop-blur-md border border-white/50 p-1.5 rounded-full flex gap-2 shadow-lg relative overflow-x-auto max-w-full">
                   <button 
                    onClick={() => setViewMode('profile')}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all duration-300 whitespace-nowrap ${viewMode === 'profile' ? 'bg-blue-600 text-white shadow-md' : 'text-primary-900 hover:bg-white/40'}`}
                  >
                     <Car className="w-4 h-4" /> Vehicle
                  </button>
                  <button 
                    onClick={() => setViewMode('logbook')}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all duration-300 whitespace-nowrap ${viewMode === 'logbook' ? 'bg-accent-orange text-white shadow-md' : 'text-primary-900 hover:bg-white/40'}`}
                  >
                     <BookOpen className="w-4 h-4" /> Log Book
                  </button>
                  <button 
                    onClick={() => setViewMode('calculator')}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all duration-300 whitespace-nowrap ${viewMode === 'calculator' ? 'bg-emerald-600 text-white shadow-md' : 'text-primary-900 hover:bg-white/40'}`}
                  >
                     <Calculator className="w-4 h-4" /> Calculator
                  </button>
               </div>
            </div>
          </div>

          {/* DYNAMIC CONTENT AREA */}
          {viewMode === 'calculator' ? (
            <div className="animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Input Section */}
                <div className="space-y-6">
                  <section className="glass-card rounded-3xl shadow-card-hover overflow-hidden transition-all duration-300 hover:shadow-2xl h-full border-t border-white/80">
                    <div className="bg-gradient-to-r from-emerald-600 to-emerald-800 px-6 py-5 flex items-center gap-3 relative overflow-hidden">
                      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
                      <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                        <Coins className="h-6 w-6 text-yellow-300" />
                      </div>
                      <h3 className="font-heading font-bold text-xl text-white tracking-wide z-10">Enter Your Details</h3>
                    </div>
                    <div className="p-6 md:p-8 space-y-6">
                      <CalculatorInput
                        label="Daily Travel (km)"
                        value={inputs.dailyDistance}
                        onChange={(val) => handleInputChange('dailyDistance', val)}
                        min={1}
                      />
                      
                      <div className="grid grid-cols-2 gap-5">
                        <CalculatorInput
                          label="Petrol Price (₹/L)"
                          value={inputs.petrolPrice}
                          onChange={(val) => handleInputChange('petrolPrice', val)}
                        />
                        <CalculatorInput
                          label="Mileage (km/L)"
                          value={inputs.petrolMileage}
                          onChange={(val) => handleInputChange('petrolMileage', val)}
                        />
                      </div>

                      <div className="relative p-5 bg-gradient-to-br from-primary-50 to-white rounded-2xl border border-primary-100 shadow-inner">
                        <div className="absolute -top-3 left-4 bg-primary-100 text-primary-800 text-[10px] font-bold px-3 py-1 rounded-full border border-primary-200 uppercase tracking-wider shadow-sm flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-accent-orange" /> CNG Metrics
                        </div>
                        <div className="grid grid-cols-2 gap-5 pt-2">
                          <CalculatorInput
                            label="CNG Price (₹/kg)"
                            value={inputs.cngPrice}
                            onChange={(val) => handleInputChange('cngPrice', val)}
                          />
                          <div>
                            <CalculatorInput
                              label="CNG Mileage"
                              value={inputs.cngMileage}
                              onChange={(val) => handleInputChange('cngMileage', val)}
                            />
                            <p className="text-[10px] text-primary-600 mt-2 text-right font-bold flex justify-end items-center gap-1">
                              <span className="inline-block w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                              Est. +50% Efficiency
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>
                </div>

                {/* Results Section */}
                <div className="space-y-6">
                  <ResultsCard results={results} onShare={handleShareResults} />
                  
                  {/* Visualization Grid */}
                  <div className="grid grid-cols-2 gap-4">
                      <div className="glass-card rounded-2xl p-5 shadow-lg border border-white/60 hover:-translate-y-1 transition-transform duration-300">
                          <div className="flex items-center gap-2 mb-4">
                              <div className="p-1.5 bg-gray-100 rounded-md">
                                <BarChart3 className="w-4 h-4 text-gray-600" />
                              </div>
                              <span className="text-[10px] md:text-xs font-bold text-gray-500 uppercase tracking-wider">Monthly Cost</span>
                          </div>
                          <div className="h-32">
                              <CostComparisonChart 
                                petrolCost={results.monthlyPetrolCost} 
                                cngCost={results.monthlyCngCost} 
                              />
                          </div>
                      </div>
                      <div className="glass-card rounded-2xl p-5 shadow-lg border border-white/60 hover:-translate-y-1 transition-transform duration-300">
                          <div className="flex items-center gap-2 mb-4">
                              <div className="p-1.5 bg-gray-100 rounded-md">
                                <PieChart className="w-4 h-4 text-gray-600" />
                              </div>
                              <span className="text-[10px] md:text-xs font-bold text-gray-500 uppercase tracking-wider">Efficiency</span>
                          </div>
                          <div className="h-32">
                              <SavingsPercentageGauge percentage={results.savingsPercentage} />
                          </div>
                      </div>
                  </div>

                  {/* Trend Chart */}
                  <div className="glass-card rounded-3xl shadow-lg border border-white/60 overflow-hidden p-6 hover:shadow-xl transition-shadow duration-300">
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-primary-100 rounded-xl">
                                <TrendingUp className="h-5 w-5 text-primary-700" />
                            </div>
                            <div>
                                <h3 className="font-heading font-bold text-gray-800 text-lg">Future Savings</h3>
                                <p className="text-xs text-gray-500 font-medium">5-Year Projection</p>
                            </div>
                        </div>
                        <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full border border-green-200">
                            ROI Analysis
                        </span>
                      </div>
                      <div className="h-48 w-full">
                        <SavingsChart monthlySavings={results.monthlySavings} />
                      </div>
                  </div>
                </div>
              </div>

              {/* AI Insight Section */}
              <div className="mt-8">
                <AIInsight 
                  inputs={inputs} 
                  results={results} 
                  isVisible={showAnalysis} 
                  onToggle={() => setShowAnalysis(!showAnalysis)} 
                />
              </div>
            </div>
          ) : viewMode === 'logbook' ? (
            // LOG BOOK VIEW
            <LogBook />
          ) : (
            // PROFILE VIEW
            <OwnerProfileComponent onProfileUpdate={refreshLogo} />
          )}
          
          {/* Footer Section */}
          <footer className="mt-8 pb-6 space-y-6">

            {/* BLOCK 1: Why Choose Us (Government Certified...) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 animate-fade-in-up">
                {[
                  { icon: BadgeCheck, title: "Government Certified", color: "blue" },
                  { icon: Wrench, title: "OE-Grade Fitment", color: "green" },
                  { icon: Leaf, title: "Eco-Friendly Tech", color: "emerald" },
                  { icon: Award, title: "1-Year Warranty", color: "purple" },
                ].map((item, i) => (
                  <div key={i} className="glass-card p-2.5 rounded-xl border border-white/50 shadow-sm flex flex-col items-center text-center gap-1 hover:-translate-y-1 transition-transform">
                      <div className={`p-1.5 rounded-full bg-${item.color}-100 text-${item.color}-600`}>
                        <item.icon className="w-4 h-4" />
                      </div>
                      <h4 className="font-heading font-bold text-[10px] text-gray-800 leading-tight">{item.title}</h4>
                  </div>
                ))}
            </div>

            {/* BLOCK 2: PARTNERS & BRANDS (Our Technology Partners) */}
            <div className="rounded-[2rem] overflow-hidden shadow-xl border border-emerald-500/20 bg-emerald-900/90 backdrop-blur-xl p-6 relative">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-green-400 to-emerald-500"></div>
                
                <div className="relative z-10 space-y-6">
                    
                    {/* Technology Partners */}
                    <div className="text-center">
                        <div className="flex items-center justify-center gap-2 mb-4">
                            <Cpu className="w-4 h-4 text-emerald-400" />
                            <h3 className="font-heading font-bold text-base text-white tracking-widest uppercase">Our Technology Partners</h3>
                        </div>
                        <div className="flex flex-wrap justify-center gap-3 md:gap-6">
                            {/* LOVATO: Blue */}
                            <div className="px-5 py-2.5 rounded-lg bg-blue-600 border border-blue-400 shadow-lg backdrop-blur-md hover:scale-105 transition-transform flex items-center justify-center">
                                <span className="font-heading font-black text-lg text-white tracking-wider">LOVATO</span>
                            </div>
                            
                            {/* BRC MINDA: RED */}
                            <div className="px-5 py-2.5 rounded-lg bg-red-600 border border-red-400 shadow-lg backdrop-blur-md hover:scale-105 transition-transform flex items-center justify-center">
                                <span className="font-heading font-black text-lg text-white tracking-wider">BRC MINDA</span>
                            </div>

                            {/* MIJO: Green */}
                            <div className="px-5 py-2.5 rounded-lg bg-green-600 border border-green-400 shadow-lg backdrop-blur-md hover:scale-105 transition-transform flex items-center justify-center">
                                <span className="font-heading font-black text-lg text-white tracking-wider">MIJO</span>
                            </div>
                        </div>
                    </div>

                    <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>

                    {/* Brands Grid */}
                    <div className="grid md:grid-cols-2 gap-6">
                        {/* Supported Brands */}
                        <div className="space-y-3">
                            <div className="flex items-center gap-2 mb-1">
                                <ThumbsUp className="w-3 h-3 text-emerald-400" />
                                <h4 className="font-bold text-xs text-emerald-100 uppercase tracking-wide">Supported Brands</h4>
                            </div>
                            <p className="text-[10px] text-emerald-200/80 mb-2">Expert conversion for all major Indian automobile brands.</p>
                            <div className="flex flex-wrap gap-1.5">
                                {['Maruti Suzuki', 'Hyundai', 'Tata Motors', 'Toyota', 'Mahindra', 'Nissan'].map(brand => (
                                    <span key={brand} className="px-2.5 py-1 text-[10px] font-semibold bg-emerald-950/50 border border-emerald-700 text-emerald-100 rounded shadow-sm hover:bg-emerald-800 transition-colors cursor-default">
                                        {brand}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* OE Fitment Brands */}
                        <div className="space-y-3">
                            <div className="flex items-center gap-2 mb-1">
                                <Zap className="w-3 h-3 text-yellow-400" />
                                <h4 className="font-bold text-xs text-emerald-100 uppercase tracking-wide">OE Fitment Brands</h4>
                            </div>
                            <p className="text-[10px] text-emerald-200/80 mb-2">Specialized OE-grade fitment for premium international manufacturers.</p>
                            <div className="flex flex-wrap gap-1.5">
                                {['Kia', 'Honda', 'Renault', 'Citroen'].map(brand => (
                                    <span key={brand} className="px-2.5 py-1 text-[10px] font-semibold bg-emerald-950/50 border border-emerald-700 text-emerald-100 rounded shadow-sm hover:border-yellow-500 hover:text-yellow-300 transition-colors cursor-default">
                                        {brand}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* BLOCK 3: CONTACT CARD - "GOVT. APPROVED SINCE 1997" BLOCK */}
            <div className="glass-card rounded-3xl overflow-hidden shadow-lg border border-emerald-500/20 transform hover:scale-[1.01] transition-transform duration-500 relative z-10">
               {/* Badge Header */}
               <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-emerald-900 text-white py-3 text-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                  <div className="relative flex items-center justify-center gap-2">
                    <BadgeCheck className="w-4 h-4 text-yellow-400 fill-yellow-400/20" />
                    <span className="font-heading font-bold tracking-widest text-xs md:text-sm">{COMPANY_TAGLINE}</span>
                  </div>
               </div>
               
               <div className="p-5 md:p-8 grid md:grid-cols-2 gap-6 items-start">
                  <div className="space-y-4 text-center md:text-left h-full flex flex-col justify-between">
                     {/* Company Name Block with Logo */}
                     <div className="flex flex-col md:flex-row items-center md:items-center justify-center md:justify-start gap-4 mb-1">
                        <div className="h-12 w-12 bg-white rounded-full shadow-lg border-2 border-emerald-50 p-1 shrink-0 overflow-hidden transform hover:scale-105 transition-transform">
                             <img 
                                src={currentLogo} 
                                alt="Footer Logo" 
                                className="h-full w-full object-cover rounded-full"
                                onError={(e) => { e.currentTarget.src = DEFAULT_LOGO_URL; }}
                            />
                        </div>
                        <div>
                            <h4 className="font-heading font-black text-xl md:text-2xl bg-clip-text text-transparent bg-gradient-to-r from-emerald-900 to-emerald-600 mb-0.5 leading-tight">
                                {COMPANY_NAME}
                            </h4>
                            <div className="h-1 w-16 bg-accent-orange rounded-full mx-auto md:mx-0"></div>
                        </div>
                     </div>
                     
                     <div className="space-y-3">
                         <a 
                            href={COMPANY_ADDRESS_MAP_URL}
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-start justify-center md:justify-start gap-2 text-primary-900 text-xs font-medium leading-relaxed bg-white/40 p-3 rounded-lg backdrop-blur-sm border border-white/50 hover:bg-white/60 transition-colors group cursor-pointer"
                         >
                            <MapPin className="w-4 h-4 flex-shrink-0 text-accent-orange mt-0.5 animate-bounce group-hover:animate-none" />
                            <div className="flex flex-col w-full text-left">
                                <address className="not-italic opacity-90 text-center w-full">
                                   MATRU-CHAYA, NEAR ARADHANA APARTMENT, JAYANAGAR, VIDYANAGAR, HUBLI 580021. KARNATAKA.
                                </address>
                            </div>
                         </a>

                         <div className="flex items-center justify-center md:justify-start gap-3">
                             <a href="https://www.facebook.com" target="_blank" rel="noopener noreferrer" className="p-2 bg-blue-600 text-white rounded-full hover:scale-110 hover:shadow-lg transition-all"><Facebook className="w-4 h-4" /></a>
                             <a href="https://wa.me/917795542361" target="_blank" rel="noopener noreferrer" className="p-2 bg-green-500 text-white rounded-full hover:scale-110 hover:shadow-lg transition-all"><MessageCircle className="w-4 h-4" /></a>
                             <a href="https://www.instagram.com" target="_blank" rel="noopener noreferrer" className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 text-white rounded-full hover:scale-110 hover:shadow-lg transition-all"><Instagram className="w-4 h-4" /></a>
                         </div>
                     </div>
                  </div>

                  <div className="flex flex-col gap-3">
                     <a href="tel:7795542361" className="group relative overflow-hidden flex items-center justify-between p-4 bg-gradient-to-r from-emerald-700 to-emerald-600 hover:from-emerald-600 hover:to-emerald-500 text-white rounded-xl shadow-lg transition-all transform hover:-translate-y-1">
                        <div className="flex items-center gap-3 relative z-10">
                           <div className="bg-white/20 p-2 rounded-full shadow-inner">
                              <Phone className="w-5 h-5" />
                           </div>
                           <div className="text-left">
                              <div className="text-[10px] font-bold text-emerald-100 uppercase tracking-wider mb-0.5">Sales Enquiry</div>
                              <div className="text-xs font-bold text-white mb-0.5">RAGHAVENDRA KONNUR</div>
                              <div className="text-lg font-heading font-bold tracking-tight">7795542361</div>
                           </div>
                        </div>
                     </a>

                     <a href="tel:7795542362" className="group flex items-center justify-between p-4 bg-white border border-emerald-100 hover:border-emerald-300 text-emerald-900 rounded-xl shadow-sm hover:shadow-md transition-all">
                        <div className="flex items-center gap-3">
                           <div className="bg-emerald-50 p-2 rounded-full group-hover:bg-emerald-100 transition-colors">
                              <Wrench className="w-5 h-5 text-emerald-700" />
                           </div>
                           <div className="text-left">
                              <div className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider mb-0.5">Technical Support</div>
                              <div className="text-xs font-bold text-gray-800 mb-0.5">PRASHANT KONNUR</div>
                              <div className="text-lg font-heading font-bold tracking-tight">7795542362</div>
                           </div>
                        </div>
                     </a>
                  </div>
               </div>
            </div>

            {/* COPYRIGHT */}
            <div className="text-center pt-4">
                <div className="inline-block px-4 py-2 bg-emerald-950/80 backdrop-blur-md rounded-full border border-emerald-800/50 shadow-sm">
                    <p className="text-[10px] text-white font-bold tracking-widest uppercase">
                        © 2026 SHAKAMBHARI DISTRIBUTORS. All rights reserved.
                    </p>
                </div>
            </div>

          </footer>
        </main>
      </div>
    </div>
  );
};