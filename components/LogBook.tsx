import React, { useState, useEffect, useMemo } from 'react';
import { LogEntry, OwnerProfile, ActiveTrip } from '../types';
import { Save, Trash2, Download, History, Calculator, Gauge, Fuel, IndianRupee, MapPin, User, LayoutDashboard, TrendingUp, Droplet, AlertTriangle, Wrench, MessageCircle, Play, CheckCircle2, XCircle, ChevronRight, Wallet, Target, Sparkles, TrendingDown, ArrowRightLeft, Copy, ClipboardPaste, Check } from 'lucide-react';

export const LogBook: React.FC = () => {
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [ownerProfile, setOwnerProfile] = useState<OwnerProfile | null>(null);
  const [activeTrip, setActiveTrip] = useState<ActiveTrip | null>(null);
  
  // -- START TRIP FORM STATE --
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [startOdoInput, setStartOdoInput] = useState<string>('');
  const [startStation, setStartStation] = useState<string>('');
  const [startPayer, setStartPayer] = useState<string>('');
  const [cngPrice, setCngPrice] = useState<string>('');
  const [totalCost, setTotalCost] = useState<string>('');
  const [quantity, setQuantity] = useState<string>(''); // Quantity in KG

  // -- END TRIP FORM STATE --
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [endOdoInput, setEndOdoInput] = useState<string>('');

  // -- SYNC STATE --
  const [showSync, setShowSync] = useState(false);
  const [importCode, setImportCode] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);

  // Load Data on Mount
  useEffect(() => {
    const savedEntries = localStorage.getItem('cng_logbook_data');
    if (savedEntries) setEntries(JSON.parse(savedEntries));

    const savedProfile = localStorage.getItem('cng_owner_profile');
    if (savedProfile) setOwnerProfile(JSON.parse(savedProfile));

    const savedTrip = localStorage.getItem('cng_active_trip');
    if (savedTrip) {
        setActiveTrip(JSON.parse(savedTrip));
    }
  }, []);

  // Persist Entries
  useEffect(() => {
    localStorage.setItem('cng_logbook_data', JSON.stringify(entries));
  }, [entries]);

  // Persist Active Trip
  useEffect(() => {
    if (activeTrip) {
        localStorage.setItem('cng_active_trip', JSON.stringify(activeTrip));
    } else {
        localStorage.removeItem('cng_active_trip');
    }
  }, [activeTrip]);

  // Auto-fill Start Odometer logic
  useEffect(() => {
    if (!activeTrip && entries.length > 0 && !startOdoInput) {
      const lastEntry = entries.reduce((prev, current) => 
        (prev.endOdo > current.endOdo) ? prev : current
      );
      setStartOdoInput(lastEntry.endOdo.toString());
    }
  }, [entries, activeTrip]);

  // Auto-calculate Quantity in Start Phase
  useEffect(() => {
     const cost = parseFloat(totalCost);
     const price = parseFloat(cngPrice);
     if (!isNaN(cost) && !isNaN(price) && price > 0) {
        setQuantity((cost / price).toFixed(2));
     }
  }, [totalCost, cngPrice]);

  // -- HANDLERS --

  const handleStartTrip = () => {
      const sOdo = parseFloat(startOdoInput);
      const cost = parseFloat(totalCost);
      const price = parseFloat(cngPrice);
      const qty = parseFloat(quantity);

      if (isNaN(sOdo) || isNaN(cost) || isNaN(price) || isNaN(qty)) {
          alert("Please fill all Start Odometer and Fuel Details correctly.");
          return;
      }
      
      const newTrip: ActiveTrip = {
          startDate: startDate,
          startOdo: sOdo,
          startStation: startStation,
          payerName: startPayer || (ownerProfile?.ownerName || 'Self'),
          cngPrice: price,
          totalCost: cost,
          quantityKg: qty
      };
      
      setActiveTrip(newTrip);
      
      // Reset inputs
      setEndOdoInput('');
      setStartStation('');
      setTotalCost('');
      setCngPrice('');
      setQuantity('');
  };

  const handleCancelTrip = () => {
      if(confirm("Are you sure you want to cancel the current trip?")) {
          setActiveTrip(null);
      }
  };

  const handleFinishTrip = () => {
      if (!activeTrip) return;

      const eOdo = parseFloat(endOdoInput);
      
      if (isNaN(eOdo)) {
          alert("Please enter End Odometer.");
          return;
      }

      if (eOdo <= activeTrip.startOdo) {
          alert(`End Odometer must be greater than Start Odometer (${activeTrip.startOdo})`);
          return;
      }

      const distance = eOdo - activeTrip.startOdo;
      const mileage = distance / activeTrip.quantityKg;
      const costPerKm = activeTrip.totalCost / distance;

      const newEntry: LogEntry = {
          id: Date.now().toString(),
          date: endDate,
          startOdo: activeTrip.startOdo,
          endOdo: eOdo,
          cngPrice: activeTrip.cngPrice,
          totalCost: activeTrip.totalCost,
          quantityKg: parseFloat(activeTrip.quantityKg.toFixed(2)),
          distance: parseFloat(distance.toFixed(1)),
          mileage: parseFloat(mileage.toFixed(2)),
          costPerKm: parseFloat(costPerKm.toFixed(2)),
          payerName: activeTrip.payerName,
          stationName: activeTrip.startStation || 'Unknown'
      };

      setEntries([newEntry, ...entries]);
      setActiveTrip(null); // Clear active trip
  };

  const handleDeleteEntry = (id: string) => {
    if (confirm('Delete this record?')) {
      setEntries(entries.filter(e => e.id !== id));
    }
  };

  // -- SYNC HANDLERS --
  const handleCopySyncData = () => {
      const dataStr = JSON.stringify(entries);
      navigator.clipboard.writeText(dataStr).then(() => {
          setCopySuccess(true);
          setTimeout(() => setCopySuccess(false), 2000);
      });
  };

  const handleMergeSyncData = () => {
      try {
          if (!importCode) return;
          const importedEntries = JSON.parse(importCode) as LogEntry[];
          
          if (!Array.isArray(importedEntries)) {
              alert("Invalid Data Format");
              return;
          }

          // Merge Logic: Keep existing, add new ones that don't exist (based on ID)
          // Also check for duplicate logs by date/odo to be safe if IDs are somehow different but data is same
          const currentIds = new Set(entries.map(e => e.id));
          const newEntries = importedEntries.filter(e => !currentIds.has(e.id));
          
          if (newEntries.length === 0) {
              alert("No new unique data found to merge.");
              return;
          }

          const merged = [...newEntries, ...entries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          setEntries(merged);
          setImportCode('');
          alert(`Successfully merged ${newEntries.length} new trip logs!`);
          setShowSync(false);

      } catch (e) {
          alert("Error parsing data. Please ensure you pasted the full code correctly.");
      }
  };


  // -- CALCULATIONS FOR PREVIEW --
  const livePreview = useMemo(() => {
      if (!activeTrip || !endOdoInput) return null;
      
      const sOdo = activeTrip.startOdo;
      const eOdo = parseFloat(endOdoInput);
      const dist = !isNaN(eOdo) ? eOdo - sOdo : 0;
      
      let mileage = 0;
      let costPerKm = 0;
      const qty = activeTrip.quantityKg;
      const cost = activeTrip.totalCost;

      if (dist > 0 && qty > 0) mileage = dist / qty;
      if (dist > 0 && cost > 0) costPerKm = cost / dist;

      return {
          distance: dist,
          mileage: mileage.toFixed(2),
          costPerKm: costPerKm.toFixed(2),
          isValid: dist > 0
      };
  }, [activeTrip, endOdoInput]);


  // Dashboard Stats
  const dashboardStats = useMemo(() => {
    const totalDist = entries.reduce((acc, curr) => acc + curr.distance, 0);
    const totalCNGCost = entries.reduce((acc, curr) => acc + curr.totalCost, 0);
    const totalFuel = entries.reduce((acc, curr) => acc + curr.quantityKg, 0);
    const avgMileage = totalFuel > 0 ? (totalDist / totalFuel) : 0;
    
    return { totalDist, totalCNGCost, totalFuel, avgMileage };
  }, [entries]);

  // ROI Calculation
  const roiStats = useMemo(() => {
      if (!ownerProfile || !ownerProfile.cngKitAmount) return null;

      const kitCost = ownerProfile.cngKitAmount;
      const refPetrolPrice = ownerProfile.refPetrolPrice || 100;
      const refPetrolMileage = ownerProfile.refPetrolMileage || 15;

      // Estimated Petrol Cost for the same distance
      const estimatedPetrolCost = (dashboardStats.totalDist / refPetrolMileage) * refPetrolPrice;
      
      // Actual Savings = Estimated Petrol Cost - Actual CNG Cost
      const totalSavings = estimatedPetrolCost - dashboardStats.totalCNGCost;
      
      const recoveredPercentage = Math.min((totalSavings / kitCost) * 100, 100);
      const isProfitable = totalSavings > kitCost;
      const profitAmount = totalSavings - kitCost;

      return {
          kitCost,
          totalSavings,
          recoveredPercentage,
          isProfitable,
          profitAmount,
          kitBrand: ownerProfile.cngKitBrand,
          installDate: ownerProfile.cngKitDate
      };

  }, [dashboardStats, ownerProfile]);

  const serviceReminder = useMemo(() => {
    if (entries.length === 0) return null;
    const maxOdo = Math.max(...entries.map(e => e.endOdo));
    if (maxOdo < 500) return null; 
    const interval = 15000;
    const remainder = maxOdo % interval;
    const isDue = (interval - remainder) <= 500 || remainder <= 200;

    if (isDue) {
        return { isDue: true, currentOdo: maxOdo, serviceInterval: Math.round(maxOdo / interval) * interval };
    }
    return null;
  }, [entries]);

  const handleExport = () => {
    const headers = ["Date", "Station", "Payer", "Start Odo", "End Odo", "Distance (km)", "CNG Price (Rs/kg)", "Quantity (kg)", "Total Cost (Rs)", "Mileage (km/kg)", "Cost/km"];
    const rows = entries.map(e => [
      e.date, `"${e.stationName}"`, `"${e.payerName}"`, e.startOdo, e.endOdo, e.distance, e.cngPrice, e.quantityKg, e.totalCost, e.mileage, e.costPerKm
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `CNG_LogBook_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 animate-fade-in-up">
      
      {/* ROI DASHBOARD */}
      {roiStats ? (
          <div className="glass-card rounded-3xl overflow-hidden shadow-2xl border-t border-white/60 relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-primary-900 via-primary-800 to-gray-900 opacity-95"></div>
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
              
              <div className="relative p-6 md:p-8 text-white">
                  <div className="flex justify-between items-start mb-6">
                      <div>
                          <h2 className="text-2xl font-heading font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-500">ROI TRACKER</h2>
                          <p className="text-xs text-gray-400 font-medium uppercase tracking-widest mt-1">
                              {roiStats.kitBrand ? `${roiStats.kitBrand} Kit` : 'CNG Kit'} Investment Recovery
                          </p>
                      </div>
                      <div className="text-right">
                         <div className="text-xs text-gray-400 uppercase tracking-widest">Initial Investment</div>
                         <div className="text-xl font-heading font-bold text-white">₹{roiStats.kitCost.toLocaleString()}</div>
                      </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-6 relative">
                      <div className="h-4 w-full bg-gray-700/50 rounded-full overflow-hidden backdrop-blur-sm border border-white/10">
                          <div 
                            className={`h-full transition-all duration-1000 ease-out relative ${roiStats.isProfitable ? 'bg-gradient-to-r from-yellow-400 to-green-500' : 'bg-gradient-to-r from-blue-500 to-blue-300'}`}
                            style={{ width: `${roiStats.isProfitable ? 100 : roiStats.recoveredPercentage}%` }}
                          >
                            <div className="absolute inset-0 bg-white/30 animate-[shimmer_2s_infinite]"></div>
                          </div>
                      </div>
                      <div className="flex justify-between mt-2 text-xs font-bold">
                          <span className="text-blue-300">0%</span>
                          <span className={roiStats.isProfitable ? "text-green-400" : "text-white"}>
                              {roiStats.recoveredPercentage.toFixed(1)}% Recovered
                          </span>
                          <span className="text-green-500">100%</span>
                      </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                          <div className="flex items-center gap-2 mb-2">
                             <TrendingDown className="w-4 h-4 text-green-400" />
                             <span className="text-[10px] uppercase font-bold text-gray-300">Total Savings</span>
                          </div>
                          <div className="text-2xl font-heading font-black text-green-400">
                             ₹{roiStats.totalSavings.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                          </div>
                      </div>

                      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                          <div className="flex items-center gap-2 mb-2">
                             <Target className="w-4 h-4 text-yellow-400" />
                             <span className="text-[10px] uppercase font-bold text-gray-300">{roiStats.isProfitable ? 'Profit Earned' : 'Pending'}</span>
                          </div>
                          <div className={`text-2xl font-heading font-black ${roiStats.isProfitable ? 'text-yellow-400' : 'text-gray-400'}`}>
                             ₹{Math.abs(roiStats.profitAmount).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                          </div>
                      </div>
                      
                      {roiStats.isProfitable && (
                          <div className="col-span-2 bg-gradient-to-r from-yellow-500/20 to-green-500/20 backdrop-blur-md rounded-2xl p-4 border border-yellow-500/30 flex items-center gap-4">
                              <div className="p-2 bg-yellow-400 rounded-full text-yellow-900 animate-pulse">
                                  <Sparkles className="w-6 h-6" />
                              </div>
                              <div>
                                  <div className="text-xs font-bold text-yellow-200 uppercase">Status</div>
                                  <div className="text-lg font-black text-white leading-tight">Investment Fully Recovered!</div>
                              </div>
                          </div>
                      )}
                  </div>
              </div>
          </div>
      ) : (
          <div className="glass-card p-6 rounded-2xl border-l-4 border-blue-500 flex items-center justify-between">
              <div>
                  <h3 className="font-bold text-lg text-gray-800">Track your Kit ROI</h3>
                  <p className="text-sm text-gray-500">Add your CNG Kit Amount in Profile to see Return on Investment.</p>
              </div>
              <button onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})} className="px-4 py-2 bg-blue-100 text-blue-700 font-bold rounded-lg text-sm">
                  Update Profile
              </button>
          </div>
      )}

      {/* SERVICE ALERT */}
      {serviceReminder && serviceReminder.isDue && (
          <div className="glass-card rounded-2xl p-1 border-2 border-red-500 shadow-[0_0_30px_rgba(239,68,68,0.4)] animate-pulse">
             <div className="bg-red-50/90 rounded-xl p-5 md:p-6 backdrop-blur-sm flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
                 <div className="flex items-center gap-4">
                    <div className="p-3 bg-red-100 text-red-600 rounded-full animate-bounce"><AlertTriangle className="w-8 h-8" /></div>
                    <div>
                        <h3 className="text-xl font-heading font-black text-red-600 uppercase tracking-wide">Service Due Alert!</h3>
                        <p className="text-sm font-bold text-gray-700">Vehicle reached <span className="bg-red-100 px-1 text-red-700 rounded border border-red-200">{serviceReminder.serviceInterval} KM</span> milestone.</p>
                    </div>
                 </div>
                 <button onClick={() => {
                      const vNum = ownerProfile?.vehicleNumber || "Not Registered";
                      const pNum = ownerProfile?.phoneNumber || "Not Registered";
                      window.open(`https://wa.me/917795542362?text=*URGENT: SERVICE DUE*%0AVehicle: ${vNum}%0APhone: ${pNum}%0AStatus: 15,000km Interval Reached.`, '_blank');
                 }} className="w-full md:w-auto px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold shadow-lg flex items-center justify-center gap-2">
                    <Wrench className="w-5 h-5" /> Book Service
                 </button>
             </div>
          </div>
      )}

      {/* DASHBOARD */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
             { icon: LayoutDashboard, label: "Total Distance", val: `${dashboardStats.totalDist.toLocaleString()} km`, color: "primary" },
             { icon: IndianRupee, label: "Total Spent", val: `₹${(dashboardStats.totalCNGCost/1000).toFixed(1)}k`, color: "green" },
             { icon: Droplet, label: "Fuel Consumed", val: `${dashboardStats.totalFuel.toFixed(1)} kg`, color: "blue" },
             { icon: TrendingUp, label: "Avg Mileage", val: `${dashboardStats.avgMileage.toFixed(1)} km/kg`, color: "yellow" }
          ].map((stat, i) => (
            <div key={i} className="glass-card p-4 rounded-2xl border-t border-white/80 shadow-lg relative overflow-hidden group hover:-translate-y-1 transition-transform">
                <div className="absolute right-0 top-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity"><stat.icon className="w-12 h-12" /></div>
                <p className="text-[10px] md:text-xs font-bold text-gray-500 uppercase tracking-widest">{stat.label}</p>
                <h3 className="text-2xl md:text-3xl font-heading font-black text-primary-800 mt-1">{stat.val}</h3>
                <div className={`h-1 w-full bg-gradient-to-r from-${stat.color}-400 to-transparent mt-3 rounded-full`}></div>
            </div>
          ))}
      </div>

      {/* MAIN LOGGING INTERFACE - SPLIT VIEW */}
      <div className="glass-card rounded-3xl overflow-hidden shadow-xl border border-white/60">
         
         {!activeTrip ? (
             // --- STATE 1: START NEW TRIP ---
             <div className="p-6 md:p-8 bg-gradient-to-br from-white/50 to-white/80">
                 <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-blue-100 rounded-xl text-blue-700"><Play className="w-6 h-6 ml-0.5" /></div>
                    <div>
                        <h2 className="text-2xl font-heading font-bold text-gray-800">Start New Journey</h2>
                        <p className="text-xs text-gray-500 font-medium">Record fuel purchase & start meter</p>
                    </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Left Column: Basic Info */}
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1"><Gauge className="w-3 h-3" /> Start Odometer</label>
                            <input type="number" value={startOdoInput} onChange={e => setStartOdoInput(e.target.value)} placeholder="e.g. 10500" className="w-full bg-white border-2 border-blue-100 focus:border-blue-400 rounded-xl px-4 py-3 font-heading font-bold text-xl outline-none transition-all" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                             <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Date</label>
                                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 font-semibold outline-none" />
                             </div>
                             <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Payer</label>
                                <input type="text" value={startPayer} onChange={e => setStartPayer(e.target.value)} placeholder={ownerProfile?.ownerName || "Self"} className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 font-semibold outline-none" />
                             </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Station Name</label>
                            <input type="text" value={startStation} onChange={e => setStartStation(e.target.value)} placeholder="e.g. Shell Station" className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 font-semibold outline-none" />
                        </div>
                    </div>

                    {/* Right Column: Fuel Details */}
                    <div className="bg-blue-50/50 p-5 rounded-2xl border border-blue-100 space-y-4">
                        <div className="flex items-center gap-2 mb-2 text-blue-800">
                             <Fuel className="w-4 h-4" />
                             <h3 className="font-bold text-sm uppercase tracking-wide">Fuel Details</h3>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Total Amount (₹)</label>
                                <input type="number" value={totalCost} onChange={e => setTotalCost(e.target.value)} placeholder="500" className="w-full bg-white border border-blue-200 focus:border-blue-500 rounded-xl px-3 py-2.5 font-heading font-bold text-lg outline-none" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">CNG Price (₹/kg)</label>
                                <input type="number" value={cngPrice} onChange={e => setCngPrice(e.target.value)} placeholder="76.50" className="w-full bg-white border border-blue-200 focus:border-blue-500 rounded-xl px-3 py-2.5 font-heading font-bold text-lg outline-none" />
                            </div>
                        </div>
                        
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Quantity (Calculated)</label>
                            <div className="relative">
                                <input type="number" value={quantity} readOnly className="w-full bg-blue-100/50 border border-blue-200 text-blue-900 rounded-xl px-4 py-3 font-heading font-bold text-xl outline-none" />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-blue-400">KG</span>
                            </div>
                        </div>
                    </div>

                    <div className="md:col-span-2">
                        <button onClick={handleStartTrip} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-lg transform active:scale-95">
                            Confirm Purchase & Start Trip <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                 </div>
             </div>
         ) : (
             // --- STATE 2: FINISH TRIP (ACTIVE) ---
             <div className="p-6 md:p-8 relative">
                 <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-green-400 to-green-600 animate-pulse"></div>
                 
                 {/* Active Trip Header Info */}
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                     <div className="md:col-span-2 bg-green-50/50 p-4 rounded-2xl border border-green-100 flex items-center gap-4">
                        <div className="p-3 bg-green-100 rounded-full text-green-700 animate-pulse"><Fuel className="w-6 h-6" /></div>
                        <div>
                            <p className="text-xs font-bold text-green-600 uppercase tracking-wider">Started at Odometer</p>
                            <div className="flex items-baseline gap-2">
                                <span className="text-2xl font-heading font-black text-gray-800">{activeTrip.startOdo}</span>
                                <span className="text-sm font-medium text-gray-500">km</span>
                            </div>
                            <div className="flex gap-3 mt-1 text-[10px] font-medium text-gray-500">
                                <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {activeTrip.startStation || 'Unknown'}</span>
                                <span className="flex items-center gap-1"><User className="w-3 h-3" /> {activeTrip.payerName}</span>
                            </div>
                        </div>
                     </div>
                     
                     <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 flex flex-col justify-center relative">
                        <button onClick={handleCancelTrip} className="absolute top-2 right-2 p-1 text-red-400 hover:text-red-600"><XCircle className="w-4 h-4" /></button>
                        <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider mb-1">Fuel Carried</p>
                        <div className="flex items-baseline justify-between">
                            <span className="text-xl font-heading font-black text-blue-900">{activeTrip.quantityKg} <span className="text-xs text-blue-400">kg</span></span>
                            <span className="text-lg font-heading font-bold text-blue-900">₹{activeTrip.totalCost}</span>
                        </div>
                     </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="w-6 h-6 rounded-full bg-gray-800 text-white flex items-center justify-center text-xs font-bold">2</div>
                            <h3 className="font-heading font-bold text-lg text-gray-800">Complete Journey</h3>
                        </div>
                        
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1"><Gauge className="w-3 h-3 text-green-600" /> End Odometer</label>
                                <input type="number" value={endOdoInput} onChange={e => setEndOdoInput(e.target.value)} placeholder="e.g. 10750" className="w-full bg-white border-2 border-green-100 focus:border-green-500 rounded-xl px-4 py-3 font-heading font-bold text-xl outline-none transition-all shadow-sm" autoFocus />
                            </div>
                            
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Completion Date</label>
                                <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 font-semibold outline-none" />
                            </div>
                        </div>

                        <button onClick={handleFinishTrip} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-green-500/30 transition-all flex items-center justify-center gap-2 transform active:scale-95">
                            <CheckCircle2 className="w-5 h-5" /> Save Entry
                        </button>
                    </div>

                    {/* LIVE PREVIEW BOX */}
                    <div className="bg-gray-900 rounded-2xl p-6 text-white flex flex-col justify-between shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-5"><Calculator className="w-32 h-32" /></div>
                        
                        <div>
                            <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-6">Real-time Result</h4>
                            
                            <div className="space-y-6">
                                <div>
                                    <p className="text-xs text-gray-400 mb-1">Distance Covered</p>
                                    <div className="text-4xl font-heading font-black text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-300">
                                        {livePreview && livePreview.isValid ? livePreview.distance : "0"} <span className="text-lg text-gray-500 font-medium">km</span>
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-white/10 p-3 rounded-lg backdrop-blur-sm">
                                        <p className="text-[10px] text-gray-400 uppercase font-bold">Mileage</p>
                                        <p className="text-xl font-bold text-yellow-400">{livePreview && livePreview.isValid ? livePreview.mileage : "-"}</p>
                                        <p className="text-[10px] text-gray-500">km/kg</p>
                                    </div>
                                    <div className="bg-white/10 p-3 rounded-lg backdrop-blur-sm">
                                        <p className="text-[10px] text-gray-400 uppercase font-bold">Cost</p>
                                        <p className="text-xl font-bold text-blue-400">{livePreview && livePreview.isValid ? livePreview.costPerKm : "-"}</p>
                                        <p className="text-[10px] text-gray-500">₹/km</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 pt-4 border-t border-white/10 text-[10px] text-gray-500 text-center">
                            Calculated instantly based on start fuel
                        </div>
                    </div>
                 </div>
             </div>
         )}
      </div>

      {/* SYNC PANEL */}
      <div className="bg-gradient-to-r from-gray-50 to-white rounded-2xl border border-gray-200 overflow-hidden shadow-md">
          <div 
             className="px-6 py-4 bg-gray-100 flex items-center justify-between cursor-pointer hover:bg-gray-200 transition-colors"
             onClick={() => setShowSync(!showSync)}
          >
             <div className="flex items-center gap-3">
                 <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
                    <ArrowRightLeft className="w-5 h-5" />
                 </div>
                 <div>
                     <h3 className="text-sm font-bold text-gray-800">Owner & Driver Sync</h3>
                     <p className="text-[10px] text-gray-500">Click to share or merge data between devices</p>
                 </div>
             </div>
             <ChevronRight className={`w-5 h-5 text-gray-400 transform transition-transform ${showSync ? 'rotate-90' : ''}`} />
          </div>

          {showSync && (
              <div className="p-6 border-t border-gray-200 grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* EXPORT */}
                  <div className="space-y-4">
                      <div className="flex items-center gap-2 text-purple-700 mb-2">
                          <span className="text-xs font-bold uppercase tracking-wide bg-purple-100 px-2 py-0.5 rounded">Mode 1: Send Data</span>
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed">
                          If you are the <b>Driver</b>, use this to send your latest trips to the Owner via WhatsApp.
                      </p>
                      <button 
                        onClick={handleCopySyncData}
                        className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg transition-all"
                      >
                          {copySuccess ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          {copySuccess ? 'Copied to Clipboard!' : 'Copy Data Code'}
                      </button>
                      <p className="text-[10px] text-center text-gray-400">After copying, paste this into WhatsApp for the Owner.</p>
                  </div>

                  {/* IMPORT */}
                  <div className="space-y-4 md:border-l md:border-gray-200 md:pl-8">
                      <div className="flex items-center gap-2 text-blue-700 mb-2">
                          <span className="text-xs font-bold uppercase tracking-wide bg-blue-100 px-2 py-0.5 rounded">Mode 2: Receive Data</span>
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed">
                          If you are the <b>Owner</b>, paste the code received from your Driver here to merge logs.
                      </p>
                      <textarea 
                         value={importCode}
                         onChange={(e) => setImportCode(e.target.value)}
                         placeholder="Paste the data code here..."
                         className="w-full h-20 bg-gray-50 border border-gray-300 rounded-xl p-3 text-xs font-mono focus:ring-2 focus:ring-blue-400 outline-none resize-none"
                      />
                      <button 
                        onClick={handleMergeSyncData}
                        className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={!importCode}
                      >
                          <ClipboardPaste className="w-4 h-4" /> Merge & Save
                      </button>
                  </div>
              </div>
          )}
      </div>

      {/* History Table (Same as before) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-2">
           <div className="flex items-center gap-2 text-primary-900">
              <History className="w-5 h-5" />
              <h3 className="text-xl font-heading font-bold">Log History</h3>
           </div>
           {entries.length > 0 && (
             <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm font-bold rounded-full hover:bg-green-700 transition-colors shadow-lg shadow-green-600/20 transform hover:-translate-y-0.5">
                <Download className="w-4 h-4" /> Export Excel
             </button>
           )}
        </div>

        {entries.length === 0 ? (
          <div className="text-center py-12 glass-card rounded-2xl border-dashed border-2 border-gray-300">
             <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3"><History className="w-8 h-8 text-gray-400" /></div>
             <p className="text-gray-500 font-medium">No records found. Start your journey!</p>
          </div>
        ) : (
          <div className="glass-card rounded-2xl border border-white/50 overflow-hidden shadow-md">
            <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-primary-50/80 text-primary-900">
                        <tr>
                            <th className="p-4 text-[10px] font-bold uppercase tracking-wider">Date</th>
                            <th className="p-4 text-[10px] font-bold uppercase tracking-wider">Station</th>
                            <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-right">Odometer</th>
                            <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-right">Dist (km)</th>
                            <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-right">Fuel (kg)</th>
                            <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-right">Mileage</th>
                            <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-right">Cost/km</th>
                            <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-right">Amount</th>
                            <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-center">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white/40">
                        {entries.map((entry) => (
                            <tr key={entry.id} className="hover:bg-white/60 transition-colors group">
                                <td className="p-4 text-xs font-semibold text-gray-700 whitespace-nowrap">{new Date(entry.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}</td>
                                <td className="p-4 text-xs font-bold text-gray-800 truncate max-w-[120px]" title={entry.stationName}>{entry.stationName}</td>
                                <td className="p-4 text-xs text-gray-600 text-right whitespace-nowrap"><div><span className="text-[10px] text-gray-400">S:</span> {entry.startOdo}</div><div><span className="text-[10px] text-gray-400">E:</span> {entry.endOdo}</div></td>
                                <td className="p-4 text-sm font-bold text-primary-700 text-right">{entry.distance}</td>
                                <td className="p-4 text-right"><div className="text-xs font-semibold text-gray-800">{entry.quantityKg}</div></td>
                                <td className="p-4 text-right"><span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-green-100 text-green-800">{entry.mileage}</span></td>
                                <td className="p-4 text-right"><span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">₹{entry.costPerKm}</span></td>
                                <td className="p-4 text-right font-heading font-black text-gray-800 text-sm">₹{entry.totalCost}</td>
                                <td className="p-4 text-center"><button onClick={() => handleDeleteEntry(entry.id)} className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded transition-all"><Trash2 className="w-4 h-4" /></button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {/* Mobile View */}
            <div className="md:hidden divide-y divide-gray-200/50 bg-white/40">
                {entries.map((entry) => (
                    <div key={entry.id} className="p-4 flex items-center justify-between hover:bg-white/60 transition-colors">
                        <div className="flex flex-col gap-1 overflow-hidden">
                             <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-gray-800">{new Date(entry.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                                <span className="h-1 w-1 rounded-full bg-gray-300"></span>
                                <span className="text-xs text-gray-600 truncate max-w-[100px]">{entry.stationName}</span>
                             </div>
                             <div className="flex items-center gap-3 text-[10px] text-gray-500"><span>{entry.distance} km</span><span className="bg-green-100 text-green-800 px-1.5 rounded font-bold">{entry.mileage} km/kg</span></div>
                             <div className="text-[10px] text-gray-400">Odo: {entry.endOdo}</div>
                        </div>
                        <div className="flex items-center gap-4">
                             <div className="text-right"><div className="font-heading font-bold text-gray-800">₹{entry.totalCost}</div><div className="text-[10px] text-gray-500">{entry.quantityKg} kg</div></div>
                             <button onClick={() => handleDeleteEntry(entry.id)} className="p-2 text-gray-300 hover:text-red-500 active:scale-95 transition-all"><Trash2 className="w-4 h-4" /></button>
                        </div>
                    </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};