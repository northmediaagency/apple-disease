export interface TopPrediction {
  class_name: string;
  confidence: number;
}

export interface PredictionResponse {
  success: boolean;
  predicted_class: string;
  confidence: number;
  top_predictions: TopPrediction[];
  model_name: string;
  low_confidence_warning: boolean;
  is_valid_plant: boolean;
  image_category?: string; // "apple_leaf" | "apple_with_person" | "not_apple"
  message?: string;
}

export interface HealthResponse {
  status: string;
  model_loaded: boolean;
  device: string;
  model_name: string;
  app_version: string;
}

export interface ClassInfo {
  id: number;
  name: string;
  description?: string;
  severity?: string;
  pathogen?: string;
}

export interface ClassesResponse {
  classes: ClassInfo[];
  total: number;
}

export interface ModelInfoResponse {
  model_name: string;
  model_loaded: boolean;
  device: string;
  image_size: number;
  num_classes: number;
  class_labels: string[];
  checkpoint_path: string;
  mode: 'real' | 'unavailable';
}

export interface DiseaseInfo {
  name: string;
  description: string;
  symptoms: string[];
  prevention: string[];
  severity: string;
  pathogen: string;
  favorable_conditions: string;
}

export interface HistoryItem {
  id: string;
  timestamp: string;
  imageUrl: string;
  prediction: PredictionResponse;
}
