export type AppPage =
  | 'home'
  | 'dashboard'
  | 'detect'
  | 'warnings'
  | 'crops'
  | 'history'
  | 'about'
  | 'contact'
  | 'login';

export type SupportedCropName =
  | 'Tomato'
  | 'Potato'
  | 'Rice'
  | 'Maize'
  | 'Cotton'
  | 'Apple'
  | 'Grape';

export type HealthStatus = 'Healthy' | 'Diseased';
export type DiseaseSeverity = 'None' | 'Low' | 'Moderate' | 'High' | 'Critical';
export type RiskLevel = 'Low' | 'Medium' | 'High';

export interface FarmerUser {
  id: string;
  name: string;
  email: string;
  farmLocation: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: FarmerUser;
}

export interface DiseaseAnalysisResult {
  cropName: string;
  status: HealthStatus;
  diseaseName: string;
  confidence: number;
  severity: DiseaseSeverity;
  riskLevel: RiskLevel;
  description: string;
  symptoms: string[];
  causes: string[];
  affectedCrops: string[];
  preventionMethods: string[];
  suggestedTreatment: string[];
  earlyWarningMessage: string;
}

export interface DetectionRecord extends DiseaseAnalysisResult {
  id: string;
  ownerId?: string;
  imageUrl: string;
  fileName: string;
  location: string;
  detectedAt: string;
  source: 'AI Vision Model' | 'Sample Baseline' | 'Sample Demonstration';
}

export interface EarlyWarningAlert {
  id: string;
  title: string;
  cropName: string;
  riskLevel: RiskLevel;
  triggerType: 'Disease Detection' | 'Weather Advisory' | 'Regional Outbreak';
  location: string;
  message: string;
  recommendation: string;
  createdAt: string;
  acknowledged: boolean;
}

export interface ManagedCrop {
  id: string;
  ownerId?: string;
  cropType: SupportedCropName;
  fieldName: string;
  location: string;
  areaAcres: number;
  growthStage: 'Seedling' | 'Vegetative' | 'Flowering' | 'Fruiting' | 'Harvest Ready';
  healthStatus: 'Optimal' | 'Watch' | 'At Risk';
  lastInspected: string;
  notes: string;
}

export interface WeatherSnapshot {
  location: string;
  resolvedName: string;
  latitude: number;
  longitude: number;
  temperatureC: number;
  humidityPct: number;
  rainfallMm: number;
  windSpeedKmh: number;
  condition: string;
  diseaseRisk: RiskLevel;
  riskSummary: string;
  preventiveGuidance: string[];
  observedAt: string;
  isSampleData: boolean;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  message: string;
  submittedAt: string;
}

export interface AppDatabaseState {
  scans: DetectionRecord[];
  alerts: EarlyWarningAlert[];
  crops: ManagedCrop[];
  messages: ContactSubmission[];
}
