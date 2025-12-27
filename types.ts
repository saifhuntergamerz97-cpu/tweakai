
export type ArtisticStyle = 
  | 'cinematic photorealistic'
  | 'anime'
  | 'cinematic'
  | 'surreal'
  | 'watercolor'
  | 'Moebius'
  | 'hyper-realistic'
  | 'none';

export type AspectRatio = '16:9' | '9:16';

export interface GenerationParams {
  description: string;
  style: ArtisticStyle;
  aspectRatio: AspectRatio;
}

export interface VideoResult {
  url: string;
  timestamp: number;
  params: GenerationParams;
}

declare global {
  // Define AIStudio interface to allow merging with the global type expected by the compiler
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    // Use the named AIStudio interface and readonly modifier to match the environment's internal declaration
    readonly aistudio: AIStudio;
  }
}
