import { useAppStore } from '../stores/appStore';
import { format } from 'date-fns';

export function HomeScreen() {
  const { startNewSession, setScreen, sessions, aiSettings, getCompletedTasks } = useAppStore();

  const recentSessions = sessions.slice(0, 5);
  const completedCount = getCompletedTasks().length;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8">
      {/* Settings Button - Top Right */}
      <div className="absolute top-4 right-4">
        <button
          onClick={() => setScreen('settings')}
          className="btn-ghost p-2 text-brain-500 hover:text-brain-300"
          title="Settings"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
      </div>

      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="text-6xl">🧠</div>
          <h1 className="text-4xl font-bold text-brain-100">BrainBot</h1>
          <p className="text-brain-400 text-lg">
            Dump your thoughts. Rank what matters. Get focused.
          </p>
          {aiSettings.enabled && (
            <p className="text-brain-600 text-sm">
              ✨ AI Coach enabled
            </p>
          )}
        </div>

        {/* Main Actions */}
        <div className="space-y-4">
          <button
            onClick={startNewSession}
            className="btn-primary w-full py-4 text-lg font-semibold"
          >
            🚀 New Braindump
          </button>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setScreen('history')}
              className="btn-secondary py-3"
              disabled={sessions.length === 0}
            >
              📚 History
            </button>
            <button
              onClick={() => setScreen('alltime')}
              className="btn-secondary py-3"
              disabled={sessions.filter(s => s.isComplete).length === 0}
            >
              🏆 All-Time
            </button>
          </div>

          {/* Completed Tasks Button */}
          <button
            onClick={() => setScreen('completed')}
            className="btn-secondary w-full py-3 flex items-center justify-center gap-2"
            disabled={completedCount === 0}
          >
            <span>✅ Completed</span>
            {completedCount > 0 && (
              <span className="px-2 py-0.5 bg-green-900/30 text-green-500 text-xs rounded-full">
                {completedCount}
              </span>
            )}
          </button>
        </div>

        {/* Recent Sessions */}
        {recentSessions.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-sm font-medium text-brain-500 uppercase tracking-wide">
              Recent Sessions
            </h2>
            <div className="space-y-2">
              {recentSessions.map((session) => (
                <RecentSessionCard key={session.id} session={session} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function RecentSessionCard({ session }: { session: { id: string; createdAt: string; tasks: { text: string }[]; isComplete: boolean } }) {
  const { loadSession } = useAppStore();
  const taskPreview = session.tasks.slice(0, 2).map(t => t.text).join(', ');
  const moreCount = Math.max(0, session.tasks.length - 2);

  return (
    <button
      onClick={() => loadSession(session.id)}
      className="card w-full text-left hover:border-brain-600 transition-colors p-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm text-brain-300 truncate">
            {taskPreview}
            {moreCount > 0 && <span className="text-brain-500"> +{moreCount} more</span>}
          </p>
          <p className="text-xs text-brain-500 mt-1">
            {format(new Date(session.createdAt), 'MMM d, yyyy h:mm a')}
          </p>
        </div>
        <div className="ml-4">
          {session.isComplete ? (
            <span className="text-green-500 text-xs">✓ Complete</span>
          ) : (
            <span className="text-yellow-500 text-xs">In Progress</span>
          )}
        </div>
      </div>
    </button>
  );
}
