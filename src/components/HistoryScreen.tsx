import { format } from 'date-fns';
import { useAppStore } from '../stores/appStore';

export function HistoryScreen() {
  const { sessions, setScreen, loadSession, deleteSession } = useAppStore();

  return (
    <div className="min-h-screen flex flex-col p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button onClick={() => setScreen('home')} className="btn-ghost">
          ← Home
        </button>
        <h1 className="text-xl font-semibold text-brain-200">History</h1>
        <div className="w-20" />
      </div>

      {/* Content */}
      <div className="flex-1 max-w-2xl mx-auto w-full">
        {sessions.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-4xl mb-4">📭</div>
            <p className="text-brain-400 mb-2">No sessions yet</p>
            <p className="text-brain-500 text-sm">
              Start a braindump to see your history here
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="card hover:border-brain-600 transition-colors"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-brain-300 font-medium">
                      {format(new Date(session.createdAt), 'EEEE, MMMM d, yyyy')}
                    </p>
                    <p className="text-brain-500 text-sm">
                      {format(new Date(session.createdAt), 'h:mm a')} • {session.tasks.length} tasks
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {session.isComplete ? (
                      <span className="px-2 py-1 bg-green-900/30 text-green-500 text-xs rounded-full">
                        Complete
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-yellow-900/30 text-yellow-500 text-xs rounded-full">
                        In Progress
                      </span>
                    )}
                  </div>
                </div>

                {/* Task preview */}
                <div className="mb-4 space-y-2">
                  {session.isComplete ? (
                    // Show top 3 ranked tasks
                    session.scores.slice(0, 3).map((score, index) => (
                      <div key={score.taskId} className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-brain-700 flex items-center justify-center text-xs text-brain-300">
                          {index + 1}
                        </span>
                        <span className="text-brain-300 text-sm truncate">
                          {score.task.text}
                        </span>
                      </div>
                    ))
                  ) : (
                    // Show first 3 tasks
                    session.tasks.slice(0, 3).map((task) => (
                      <div key={task.id} className="flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-brain-600" />
                        <span className="text-brain-400 text-sm truncate">
                          {task.text}
                        </span>
                      </div>
                    ))
                  )}
                  {session.tasks.length > 3 && (
                    <p className="text-brain-600 text-sm pl-9">
                      +{session.tasks.length - 3} more
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => loadSession(session.id)}
                    className="btn-secondary flex-1 py-2 text-sm"
                  >
                    {session.isComplete ? 'View Results' : 'Continue'}
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Delete this session?')) {
                        deleteSession(session.id);
                      }
                    }}
                    className="btn-ghost px-3 text-red-500 hover:bg-red-900/20"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
