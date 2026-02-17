export enum DatasetStyle {
  GENERAL = 'General Conversation',
  MEDICAL = 'Medical / Clinical Reports',
  LEGAL = 'Legal Documentation',
  GEN_Z = 'Gen Z / Internet Slang',
  POETIC = 'Shakespearean Poetry'
}

export interface TrainingSample {
  id: string;
  text: string;
}

export interface PredictionResult {
  predictions: string[];
  latencyMs: number;
}

export interface GeneratedDataset {
  style: DatasetStyle;
  samples: TrainingSample[];
  description: string;
}
