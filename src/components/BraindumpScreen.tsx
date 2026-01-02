import { useAppStore } from '../stores/appStore';

export function BraindumpScreen() {
  const { braindumpText, setBraindumpText, confirmBraindump, setScreen } = useAppStore();

  const taskCount = braindumpText
    .split('\n')
    .filter((line) => line.trim().length > 0).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (taskCount > 0) {
      confirmBraindump();
    }
  };

  return (
    <div className="min-h-screen flex flex-col p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button onClick={() => setScreen('home')} className="btn-ghost">
          ← Back
        </button>
        <h1 className="text-xl font-semibold text-brain-200">Braindump</h1>
        <div className="w-20" /> {/* Spacer for centering */}
      </div>

      {/* Main Content */}
      <div className="flex-1 max-w-2xl mx-auto w-full flex flex-col">
        <div className="space-y-4 mb-6">
          <p className="text-brain-400 text-center">
            Write down everything on your mind. One task per line.
          </p>
          <p className="text-brain-500 text-sm text-center">
            Don't overthink it — just dump! ✨
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
          <div className="flex-1 relative">
            <textarea
              value={braindumpText}
              onChange={(e) => setBraindumpText(e.target.value)}
              placeholder="Fix the login bug&#10;Email Sarah about meeting&#10;Review PR #42&#10;Plan weekend trip&#10;Buy groceries..."
              className="textarea h-full min-h-[300px] text-lg leading-relaxed font-mono"
              autoFocus
            />
            
            {/* Line numbers / task count indicator */}
            <div className="absolute bottom-4 right-4 text-brain-500 text-sm">
              {taskCount} {taskCount === 1 ? 'task' : 'tasks'}
            </div>
          </div>

          <div className="mt-6 flex gap-4">
            <button
              type="button"
              onClick={() => setBraindumpText('')}
              className="btn-ghost flex-1"
              disabled={braindumpText.length === 0}
            >
              Clear
            </button>
            <button
              type="submit"
              className="btn-primary flex-1 py-3"
              disabled={taskCount === 0}
            >
              Start Ranking ({taskCount})
            </button>
          </div>
        </form>

        {/* Tips */}
        <div className="mt-8 p-4 rounded-lg bg-brain-900/50 border border-brain-800/50">
          <p className="text-brain-500 text-sm text-center">
            💡 <strong className="text-brain-400">Tip:</strong> Include both big projects and small tasks. 
            The ranking system helps you find quick wins among important work.
          </p>
        </div>
      </div>
    </div>
  );
}
