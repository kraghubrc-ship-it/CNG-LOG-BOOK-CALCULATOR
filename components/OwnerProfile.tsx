import React, { useState, useEffect } from 'react';
import { User, Phone, Car, Save, Send, BadgeCheck, ShieldCheck, Wrench, Calendar, Tag, Coins, Fuel } from 'lucide-react';
import { OwnerProfile } from '../types';

interface OwnerProfileProps {
  onProfileUpdate?: () => void;
}

export const OwnerProfileComponent: React.FC<OwnerProfileProps> = ({ onProfileUpdate }) => {
  const [profile, setProfile] = useState<OwnerProfile>({
    vehicleNumber: '',
    phoneNumber: '',
    ownerName: '',
    vehicleMake: '',
    vehicleModel: '',
    cngKitAmount: undefined,
    cngKitDate: '',
    cngKitBrand: '',
    refPetrolPrice: 100,
    refPetrolMileage: 15,
    customLogo: ''
  });

  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('cng_owner_profile');
    if (saved) {
      setProfile(JSON.parse(saved));
    }
  }, []);

  const handleSave = () => {
    if (!profile.vehicleNumber || !profile.phoneNumber) {
      alert("Please enter Vehicle Number and Phone Number");
      return;
    }
    
    // 1. Save locally
    localStorage.setItem('cng_owner_profile', JSON.stringify(profile));
    if (onProfileUpdate) onProfileUpdate(); // Refresh global app state
    setIsSaved(true);

    // 2. Construct Data Message for Tracking
    const message = `*NEW CUSTOMER REGISTRATION*%0A%0A` +
        `👤 *Name:* ${profile.ownerName}%0A` +
        `📞 *Phone:* ${profile.phoneNumber}%0A` +
        `🚗 *Vehicle:* ${profile.vehicleNumber}%0A` +
        `🚘 *Make/Model:* ${profile.vehicleMake || ''} ${profile.vehicleModel || ''}%0A` +
        `--------------------------------%0A` +
        `🛠 *CNG Kit Details:*%0A` +
        `Brand: ${profile.cngKitBrand || 'N/A'}%0A` +
        `Date: ${profile.cngKitDate || 'N/A'}%0A` +
        `Amount: ₹${profile.cngKitAmount || '0'}%0A` +
        `--------------------------------%0A` +
        `📉 *Ref Data:* Petrol ₹${profile.refPetrolPrice}/L, Mileage ${profile.refPetrolMileage}kmpl%0A%0A` +
        `Please register this vehicle for service tracking.`;

    // 3. Automatically Open WhatsApp (The "Message" Channel)
    // We use a slight timeout to let the UI update first
    setTimeout(() => {
        const url = `https://wa.me/917795542361?text=${message}`;
        window.open(url, '_blank');
    }, 500);

    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="animate-fade-in-up space-y-6">
      <div className="glass-card rounded-3xl p-1 border-t border-white/80 shadow-2xl bg-gradient-to-br from-white/40 to-white/10">
        <div className="bg-white/50 backdrop-blur-md rounded-[1.3rem] p-6 md:p-8">
            
            <div className="flex items-center gap-4 mb-8">
                <div className="p-3 bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl shadow-lg shadow-primary-600/30">
                    <Car className="w-8 h-8 text-white" />
                </div>
                <div>
                    <h2 className="text-2xl font-heading font-black text-gray-800">Vehicle Profile</h2>
                    <p className="text-sm text-gray-500 font-medium">Manage ownership & investment details</p>
                </div>
            </div>

            <div className="space-y-8">
                
                {/* Basic Details */}
                <div className="space-y-4">
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest border-b border-gray-200 pb-2">Owner Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                <User className="w-4 h-4 text-primary-600" /> Owner Name
                            </label>
                            <input 
                                type="text" 
                                value={profile.ownerName}
                                onChange={(e) => setProfile({...profile, ownerName: e.target.value})}
                                placeholder="Enter your full name"
                                className="w-full bg-white/60 border border-gray-200 rounded-xl px-4 py-3 font-semibold focus:ring-2 focus:ring-primary-400 outline-none transition-all hover:bg-white"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                <Phone className="w-4 h-4 text-primary-600" /> Contact Number
                            </label>
                            <input 
                                type="tel" 
                                value={profile.phoneNumber}
                                onChange={(e) => setProfile({...profile, phoneNumber: e.target.value})}
                                placeholder="9876543210"
                                className="w-full bg-white/60 border border-gray-200 rounded-xl px-4 py-3 font-heading font-bold text-lg focus:ring-2 focus:ring-primary-400 outline-none transition-all hover:bg-white placeholder:font-sans placeholder:text-base placeholder:font-normal"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                <Car className="w-4 h-4 text-primary-600" /> Vehicle Make
                            </label>
                            <input 
                                type="text" 
                                value={profile.vehicleMake || ''}
                                onChange={(e) => setProfile({...profile, vehicleMake: e.target.value})}
                                placeholder="e.g. Maruti Suzuki"
                                className="w-full bg-white/60 border border-gray-200 rounded-xl px-4 py-3 font-semibold focus:ring-2 focus:ring-primary-400 outline-none transition-all hover:bg-white"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                <Car className="w-4 h-4 text-primary-600" /> Vehicle Model
                            </label>
                            <input 
                                type="text" 
                                value={profile.vehicleModel || ''}
                                onChange={(e) => setProfile({...profile, vehicleModel: e.target.value})}
                                placeholder="e.g. Swift Dzire"
                                className="w-full bg-white/60 border border-gray-200 rounded-xl px-4 py-3 font-semibold focus:ring-2 focus:ring-primary-400 outline-none transition-all hover:bg-white"
                            />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                <Car className="w-4 h-4 text-primary-600" /> Vehicle Registration Number
                            </label>
                            <input 
                                type="text" 
                                value={profile.vehicleNumber}
                                onChange={(e) => setProfile({...profile, vehicleNumber: e.target.value.toUpperCase()})}
                                placeholder="KA-25-XX-1234"
                                className="w-full bg-white/60 border border-gray-200 rounded-xl px-4 py-3 font-heading font-bold text-lg uppercase focus:ring-2 focus:ring-primary-400 outline-none transition-all hover:bg-white placeholder:normal-case placeholder:font-sans placeholder:text-base placeholder:font-normal"
                            />
                        </div>
                    </div>
                </div>

                {/* CNG Kit Details (For ROI) */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                         <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest">CNG Kit Details</h3>
                         <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded font-bold">Required for ROI</span>
                    </div>
                    
                    <div className="bg-gradient-to-br from-gray-50 to-white p-5 rounded-2xl border border-gray-100 shadow-inner grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                <Tag className="w-4 h-4 text-accent-orange" /> Kit Brand
                            </label>
                            <input 
                                type="text" 
                                value={profile.cngKitBrand || ''}
                                onChange={(e) => setProfile({...profile, cngKitBrand: e.target.value})}
                                placeholder="e.g. Lovato, Motozen"
                                className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 font-semibold focus:border-accent-orange outline-none"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-accent-orange" /> Installation Date
                            </label>
                            <input 
                                type="date" 
                                value={profile.cngKitDate || ''}
                                onChange={(e) => setProfile({...profile, cngKitDate: e.target.value})}
                                className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 font-semibold focus:border-accent-orange outline-none"
                            />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                <Coins className="w-4 h-4 text-accent-orange" /> Total Investment Amount (₹)
                            </label>
                            <input 
                                type="number" 
                                value={profile.cngKitAmount || ''}
                                onChange={(e) => setProfile({...profile, cngKitAmount: parseFloat(e.target.value)})}
                                placeholder="e.g. 45000"
                                className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 font-heading font-bold text-xl text-primary-900 focus:border-accent-orange outline-none"
                            />
                        </div>
                    </div>
                </div>

                {/* Reference Petrol Data (For Savings Calculation) */}
                <div className="space-y-4">
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest border-b border-gray-200 pb-2">Savings Calibration</h3>
                    <p className="text-xs text-gray-500">To calculate your true ROI, we compare your CNG logs against these petrol values.</p>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                                <Fuel className="w-3 h-3" /> Petrol Price (₹)
                            </label>
                            <input 
                                type="number" 
                                value={profile.refPetrolPrice || 100}
                                onChange={(e) => setProfile({...profile, refPetrolPrice: parseFloat(e.target.value)})}
                                className="w-full bg-white/60 border border-gray-200 rounded-xl px-3 py-2 font-semibold"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                                <Car className="w-3 h-3" /> Petrol Mileage
                            </label>
                            <input 
                                type="number" 
                                value={profile.refPetrolMileage || 15}
                                onChange={(e) => setProfile({...profile, refPetrolMileage: parseFloat(e.target.value)})}
                                className="w-full bg-white/60 border border-gray-200 rounded-xl px-3 py-2 font-semibold"
                            />
                        </div>
                    </div>
                </div>

                <div className="pt-4">
                    <button 
                        onClick={handleSave}
                        className={`w-full py-4 px-6 rounded-xl font-bold flex items-center justify-center gap-2 transition-all transform active:scale-95 shadow-lg ${isSaved ? 'bg-green-600 text-white' : 'bg-gradient-to-r from-primary-900 to-primary-700 text-white hover:from-primary-800 hover:to-primary-600'}`}
                    >
                        {isSaved ? <BadgeCheck className="w-5 h-5" /> : <Send className="w-5 h-5" />}
                        {isSaved ? 'Profile Saved & Sent!' : 'Save & Register Details'}
                    </button>
                    <p className="text-[10px] text-center text-gray-500 mt-2">
                        Clicking save will automatically launch WhatsApp to send your registration data to our support team.
                    </p>
                </div>

                <div className="mt-6 bg-blue-50/80 rounded-xl p-4 border border-blue-100 flex gap-3">
                    <ShieldCheck className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                    <div>
                        <h4 className="text-sm font-bold text-blue-800">Registration Benefits</h4>
                        <p className="text-xs text-blue-600 mt-1 leading-relaxed">
                            We track your <b>{profile.cngKitBrand || 'CNG'}</b> kit details to provide warranty support and timely service reminders.
                        </p>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};