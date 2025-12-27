
import React from 'react';

interface ApiKeyModalProps {
  onSelect: () => void;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ onSelect }) => {
  const handleOpenSelect = async () => {
    try {
      await window.aistudio.openSelectKey();
      // Assume success as per guidelines to avoid race condition
      onSelect();
    } catch (e) {
      console.error("Failed to open key selector", e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="max-w-md w-full glass rounded-3xl p-8 shadow-2xl border border-blue-500/30">
        <div className="w-16 h-16 bg-blue-600/20 rounded-2xl flex items-center justify-center mb-6 mx-auto">
          <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-center mb-4">API Authentication Required</h2>
        <p className="text-gray-400 text-center mb-8 leading-relaxed">
          To generate high-quality video with Veo 3, you need to select an API key from a paid GCP project.
        </p>
        <div className="space-y-4">
          <button
            onClick={handleOpenSelect}
            className="w-full py-4 px-6 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-600/20"
          >
            Select API Key
          </button>
          <a
            href="https://ai.google.dev/gemini-api/docs/billing"
            target="_blank"
            rel="noopener noreferrer"
            className="block text-center text-sm text-blue-400 hover:text-blue-300 transition-colors"
          >
            Learn about billing setup
          </a>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyModal;
