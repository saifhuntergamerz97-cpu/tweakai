
import React, { useState, useEffect, useCallback } from 'react';
import { ArtisticStyle, AspectRatio, GenerationParams, VideoResult } from './types';
import { generateVideo } from './services/veoService';
import ApiKeyModal from './components/ApiKeyModal';

const STYLES: { label: string; value: ArtisticStyle }[] = [
  { label: 'Original', value: 'none' },
  { label: 'Cinematic Photorealistic', value: 'cinematic photorealistic' },
  { label: 'Anime / Manga', value: 'anime' },
  { label: 'Classic Cinematic', value: 'cinematic' },
  { label: 'Surreal Dreams', value: 'surreal' },
  { label: 'Watercolor Painting', value: 'watercolor' },
  { label: 'Moebius Style', value: 'Moebius' },
  { label: 'Hyper-Realistic', value: 'hyper-realistic' },
];

const RATIOS: { label: string; value: AspectRatio }[] = [
  { label: 'Widescreen (16:9)', value: '16:9' },
  { label: 'Vertical (9:16)', value: '9:16' },
];

const App: React.FC = () => {
  const [description, setDescription] = useState('');
  const [style, setStyle] = useState<ArtisticStyle>('cinematic photorealistic');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [result, setResult] = useState<VideoResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showKeyModal, setShowKeyModal] = useState(false);

  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (!hasKey) {
          setShowKeyModal(true);
        }
      }
    };
    checkKey();
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || isGenerating) return;

    setError(null);
    setIsGenerating(true);
    setStatusMessage('Preparing request...');

    try {
      const params: GenerationParams = { description, style, aspectRatio };
      const videoUrl = await generateVideo(params, setStatusMessage);
      
      setResult({
        url: videoUrl,
        timestamp: Date.now(),
        params
      });
    } catch (err: any) {
      if (err.message === "AUTH_REQUIRED") {
        setShowKeyModal(true);
      } else {
        setError(err.message || 'An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsGenerating(false);
      setStatusMessage('');
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-4 md:p-8">
      {showKeyModal && <ApiKeyModal onSelect={() => setShowKeyModal(false)} />}

      {/* Header */}
      <header className="w-full max-w-5xl mb-12 text-center">
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">
          VeoVision AI
        </h1>
        <p className="text-gray-400 text-lg md:text-xl font-light max-w-2xl mx-auto">
          Transform your imagination into breathtaking cinematic video using world-class Veo 3 models.
        </p>
      </header>

      <main className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Input Panel */}
        <div className="lg:col-span-5 space-y-6">
          <form onSubmit={handleGenerate} className="glass rounded-3xl p-6 md:p-8 space-y-6 border border-white/5">
            <div>
              <label className="block text-sm font-semibold mb-3 text-blue-300 uppercase tracking-wider">
                Video Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your scene... e.g., 'A bioluminescent jellyfish floating through a neon-lit cyberpunk city'"
                className="w-full h-32 bg-black/40 border border-white/10 rounded-2xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none text-white placeholder-gray-600"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-3 text-blue-300 uppercase tracking-wider">
                  Artistic Style
                </label>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value as ArtisticStyle)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none appearance-none cursor-pointer"
                >
                  {STYLES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-3 text-blue-300 uppercase tracking-wider">
                  Aspect Ratio
                </label>
                <select
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none appearance-none cursor-pointer"
                >
                  {RATIOS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={isGenerating || !description.trim()}
              className={`w-full py-4 px-6 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all ${
                isGenerating 
                  ? 'bg-blue-600/50 cursor-not-allowed text-white/50' 
                  : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-900/40 hover:scale-[1.02] active:scale-[0.98]'
              }`}
            >
              {isGenerating ? (
                <>
                  <svg className="animate-spin h-6 w-6 text-white" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Generating...
                </>
              ) : (
                <>
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  Generate Video
                </>
              )}
            </button>
            
            {error && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-200 p-4 rounded-xl text-sm">
                <strong>Generation Failed:</strong> {error}
              </div>
            )}
          </form>

          {/* Quick Tips */}
          <div className="hidden lg:block glass rounded-3xl p-6 border border-white/5">
            <h3 className="text-blue-300 font-bold mb-3 flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Pro Tips
            </h3>
            <ul className="space-y-3 text-sm text-gray-400">
              <li>• Be specific about lighting (e.g., "dramatic backlighting", "golden hour").</li>
              <li>• Use verbs to describe movement (e.g., "gracefully swooping", "explosive speed").</li>
              <li>• Mention environments for better context.</li>
              <li>• Veo 3 generations take approximately 1-3 minutes.</li>
            </ul>
          </div>
        </div>

        {/* Output Panel */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className={`relative flex-1 glass rounded-3xl overflow-hidden min-h-[400px] flex items-center justify-center border border-white/5 transition-all ${isGenerating ? 'animate-pulse' : ''}`}>
            {isGenerating ? (
              <div className="text-center p-8">
                <div className="w-24 h-24 mb-8 mx-auto relative">
                  <div className="absolute inset-0 bg-blue-500/20 rounded-full animate-ping"></div>
                  <div className="relative w-full h-full bg-blue-600 rounded-full flex items-center justify-center">
                    <svg className="w-12 h-12 text-white animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </div>
                </div>
                <h3 className="text-2xl font-bold mb-2">{statusMessage}</h3>
                <p className="text-gray-400 max-w-xs mx-auto">Our AI is busy weaving your story frame by frame. Please stay on this page.</p>
              </div>
            ) : result ? (
              <div className="w-full h-full flex flex-col">
                <video
                  src={result.url}
                  controls
                  autoPlay
                  loop
                  className="w-full flex-1 max-h-[70vh] bg-black object-contain"
                />
                <div className="p-6 bg-black/60 backdrop-blur-md flex items-center justify-between border-t border-white/5">
                  <div>
                    <h4 className="font-bold text-white mb-1 truncate max-w-md">"{result.params.description}"</h4>
                    <p className="text-xs text-gray-400 uppercase tracking-widest">{result.params.style} • {result.params.aspectRatio}</p>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => {
                        const a = document.createElement('a');
                        a.href = result.url;
                        a.download = `veo-video-${Date.now()}.mp4`;
                        a.click();
                      }}
                      className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
                      title="Download Video"
                    >
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                    </button>
                    <button 
                      onClick={handleReset}
                      className="px-6 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition-all font-bold"
                    >
                      New Generation
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center p-12 opacity-40">
                <div className="w-32 h-32 bg-white/5 rounded-full flex items-center justify-center mb-8 mx-auto">
                  <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-medium text-white mb-2">Video Canvas</h3>
                <p className="text-gray-400 max-w-sm mx-auto">Your generated masterpiece will appear here. Start by entering a description on the left.</p>
              </div>
            )}
          </div>

          {/* History / Info Cards */}
          <div className="grid grid-cols-2 gap-4">
            <div className="glass p-5 rounded-3xl border border-white/5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04customM12 21.48l.348-.051a8.941 8.941 0 005.12-2.31 8.942 8.942 0 002.532-5.119l.05-.348V7.5a1.5 1.5 0 00-1.5-1.5h-10.5a1.5 1.5 0 00-1.5 1.5v12.48l.05.348a8.941 8.941 0 005.12 2.31 8.942 8.942 0 002.532-5.119l.05-.348V7.5z" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Model Engine</p>
                <p className="text-sm font-semibold">Veo 3.1 Fast Preview</p>
              </div>
            </div>
            <div className="glass p-5 rounded-3xl border border-white/5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Resolution</p>
                <p className="text-sm font-semibold">1080p Cinema</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-20 py-8 border-t border-white/5 w-full max-w-5xl text-center text-gray-500 text-sm">
        <p>&copy; {new Date().getFullYear()} VeoVision AI. Powered by Google Gemini. Experimental Preview.</p>
      </footer>
    </div>
  );
};

export default App;
