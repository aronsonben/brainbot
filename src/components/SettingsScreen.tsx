import { useState, useEffect } from 'react';
import { useAppStore } from '../stores/appStore';
import { checkOllamaHealth, listOllamaModels } from '../services/ollamaService';

export function SettingsScreen() {
  const { setScreen, aiSettings, setAISettings, clearCoachCache } = useAppStore();
  const [ollamaStatus, setOllamaStatus] = useState<'checking' | 'available' | 'unavailable'>('checking');
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    checkOllamaConnection();
  }, []);

  const checkOllamaConnection = async () => {
    setOllamaStatus('checking');
    const health = await checkOllamaHealth();
    setOllamaStatus(health.available ? 'available' : 'unavailable');
    if (health.available) {
      setAvailableModels(health.models);
    }
  };

  const handleTestConnection = async () => {
    setTestResult(null);
    const health = await checkOllamaHealth();
    if (health.available) {
      const models = await listOllamaModels();
      const hasSelectedModel = models.some(m => m.startsWith(aiSettings.ollamaModel.split(':')[0]));
      if (hasSelectedModel) {
        setTestResult({ success: true, message: `Connected! Model "${aiSettings.ollamaModel}" is available.` });
      } else {
        setTestResult({ 
          success: false, 
          message: `Connected, but model "${aiSettings.ollamaModel}" not found. Run: ollama pull ${aiSettings.ollamaModel}` 
        });
      }
      setAvailableModels(models);
      setOllamaStatus('available');
    } else {
      setTestResult({ success: false, message: health.error || 'Cannot connect to Ollama' });
      setOllamaStatus('unavailable');
    }
  };

  const handleToggleAI = (enabled: boolean) => {
    setAISettings({ enabled });
    if (!enabled) {
      clearCoachCache();
    }
  };

  return (
    <div className="min-h-screen flex flex-col p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button onClick={() => setScreen('home')} className="btn-ghost">
          ← Back
        </button>
        <h1 className="text-xl font-semibold text-brain-200">Settings</h1>
        <div className="w-20" />
      </div>

      {/* Content */}
      <div className="flex-1 max-w-xl mx-auto w-full space-y-8">
        {/* AI Coach Section */}
        <section className="card">
          <h2 className="text-lg font-semibold text-brain-100 mb-4 flex items-center gap-2">
            🧠 BrainBot AI Coach
          </h2>

          {/* Enable Toggle */}
          <div className="flex items-center justify-between py-3 border-b border-brain-800">
            <div>
              <p className="text-brain-200">Enable AI Coach</p>
              <p className="text-brain-500 text-sm">Get personalized ADHD coaching insights</p>
            </div>
            <button
              onClick={() => handleToggleAI(!aiSettings.enabled)}
              className={`
                relative w-12 h-6 rounded-full transition-colors
                ${aiSettings.enabled ? 'bg-brain-500' : 'bg-brain-700'}
              `}
            >
              <div
                className={`
                  absolute top-1 w-4 h-4 rounded-full bg-white transition-transform
                  ${aiSettings.enabled ? 'translate-x-7' : 'translate-x-1'}
                `}
              />
            </button>
          </div>

          {/* Ollama Status */}
          <div className="py-4 border-b border-brain-800">
            <div className="flex items-center justify-between mb-2">
              <p className="text-brain-200">Ollama Status</p>
              <div className="flex items-center gap-2">
                {ollamaStatus === 'checking' && (
                  <span className="text-brain-500 text-sm">Checking...</span>
                )}
                {ollamaStatus === 'available' && (
                  <span className="text-green-500 text-sm flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-500 rounded-full" />
                    Connected
                  </span>
                )}
                {ollamaStatus === 'unavailable' && (
                  <span className="text-red-500 text-sm flex items-center gap-1">
                    <span className="w-2 h-2 bg-red-500 rounded-full" />
                    Not Running
                  </span>
                )}
              </div>
            </div>

            {ollamaStatus === 'unavailable' && (
              <div className="mt-3 p-3 rounded-lg bg-brain-800/50 text-sm">
                <p className="text-brain-300 mb-2">To use AI features:</p>
                <ol className="text-brain-400 space-y-1 list-decimal list-inside">
                  <li>Install Ollama from <a href="https://ollama.ai" target="_blank" className="text-brain-300 underline">ollama.ai</a></li>
                  <li>Run: <code className="bg-brain-700 px-1 rounded">ollama pull gemma3:1b</code></li>
                  <li>Start Ollama: <code className="bg-brain-700 px-1 rounded">ollama serve</code></li>
                </ol>
              </div>
            )}
          </div>

          {/* Model Selection */}
          <div className="py-4 border-b border-brain-800">
            <label className="block text-brain-200 mb-2">Model</label>
            <div className="flex gap-2">
              <select
                value={aiSettings.ollamaModel}
                onChange={(e) => setAISettings({ ollamaModel: e.target.value })}
                className="input flex-1"
                disabled={ollamaStatus !== 'available'}
              >
                {availableModels.length > 0 ? (
                  availableModels.map((model) => (
                    <option key={model} value={model}>
                      {model}
                    </option>
                  ))
                ) : (
                  <option value={aiSettings.ollamaModel}>{aiSettings.ollamaModel}</option>
                )}
              </select>
            </div>
            <p className="text-brain-500 text-xs mt-2">
              Recommended: gemma3:1b (fast, ~1GB) or llama3.2:3b (better quality, ~2GB)
            </p>
          </div>

          {/* Test Connection */}
          <div className="py-4">
            <button
              onClick={handleTestConnection}
              className="btn-secondary w-full"
              disabled={ollamaStatus === 'checking'}
            >
              Test Connection
            </button>
            {testResult && (
              <p className={`mt-2 text-sm ${testResult.success ? 'text-green-500' : 'text-red-400'}`}>
                {testResult.message}
              </p>
            )}
          </div>
        </section>

        {/* About Section */}
        <section className="card">
          <h2 className="text-lg font-semibold text-brain-100 mb-4">About</h2>
          <div className="space-y-2 text-sm text-brain-400">
            <p><strong className="text-brain-300">BrainBot</strong> — ADHD-friendly task prioritization</p>
            <p>All data is stored locally on your device.</p>
            <p>AI processing happens entirely on your Mac via Ollama.</p>
          </div>
        </section>

        {/* Clear Cache */}
        {aiSettings.enabled && (
          <button
            onClick={() => {
              clearCoachCache();
              alert('AI coach cache cleared!');
            }}
            className="btn-ghost text-sm text-brain-500 w-full"
          >
            Clear AI Coach Cache
          </button>
        )}
      </div>
    </div>
  );
}
