export interface InputState {
  dailyDistance: number;
  petrolPrice: number;
  petrolMileage: number;
  cngPrice: number;
  cngMileage: number;
}

export interface CalculationData {
  petrolCostPerKm: number;
  cngCostPerKm: number;
  savingsPerKm: number;
  dailySavings: number;
  monthlySavings: number;
  yearlySavings: number;
  // New visual data fields
  monthlyPetrolCost: number;
  monthlyCngCost: number;
  savingsPercentage: number;
}

export interface ChartDataPoint {
  month: string;
  savings: number;
}

export interface LogEntry {
  id: string;
  date: string;
  startOdo: number;
  endOdo: number;
  cngPrice: number;
  totalCost: number;
  quantityKg: number;
  // Calculated fields
  distance: number;
  mileage: number;
  costPerKm: number;
  // New fields
  payerName: string;
  stationName: string;
}

export interface OwnerProfile {
  vehicleNumber: string;
  phoneNumber: string;
  ownerName: string;
  vehicleMake?: string;
  vehicleModel?: string;
  // New Kit Details for ROI
  cngKitAmount?: number;
  cngKitDate?: string;
  cngKitBrand?: string;
  // Reference for Savings Calculation
  refPetrolPrice?: number;
  refPetrolMileage?: number;
  // Customization
  customLogo?: string;
}

export interface ActiveTrip {
  startDate: string;
  startOdo: number;
  startStation: string;
  payerName: string;
  cngPrice: number;
  totalCost: number;
  quantityKg: number;
}