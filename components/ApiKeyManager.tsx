import React, { useState } from 'react';

interface ApiKeyManagerProps {
    onSave: (apiKey: string) => void;
    currentKey?: string | null;
    isDismissible: boolean;
    onClose?: () => void;
}

const ApiKeyManager: React.FC<ApiKeyManagerProps> = ({ onSave, currentKey, isDismissible, onClose }) => {
    const [apiKey, setApiKey] = useState(currentKey || '');

    const handleSave = () => {
        if (apiKey.trim()) {
            onSave(apiKey.trim());
        }
    };

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <div className="p-6 sm:p-8 border-b border-slate-700 flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-slate-100">{currentKey ? 'Update' : 'Set'} Gemini API Key</h2>
                    {isDismissible && (
                         <button onClick={onClose} className="text-slate-500 hover:text-slate-300 text-2xl leading-none">&times;</button>
                    )}
                </div>
                <div className="p-6 sm:p-8">
                    <p className="text-slate-400">
                        To use this application, you need to provide your Gemini API key. Your key is stored securely in your browser's local storage and is never sent to any servers.
                    </p>
                    <div className="mt-6">
                        <label htmlFor="api-key" className="block text-sm font-medium text-slate-300 mb-1">
                            Your API Key
                        </label>
                        <input
                            id="api-key"
                            type="password"
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                            className="w-full bg-slate-900/70 border border-slate-600 rounded-md p-3 text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
                            placeholder="Enter your Gemini API key"
                        />
                    </div>
                    <div className="mt-2 text-sm text-slate-500">
                        You can get your key from the <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-sky-400 hover:underline">Google AI Studio</a>.
                    </div>
                </div>
                <div className="p-4 bg-slate-900/50 rounded-b-xl flex justify-end gap-4">
                     {isDismissible && <button onClick={onClose} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition">Cancel</button>}
                    <button
                        onClick={handleSave}
                        disabled={!apiKey.trim()}
                        className="bg-sky-600 hover:bg-sky-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold py-2 px-5 rounded-lg transition duration-300"
                    >
                        {isDismissible ? 'Save Changes' : 'Save and Continue'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ApiKeyManager;
