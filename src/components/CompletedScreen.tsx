import { format } from 'date-fns';
import { useAppStore } from '../stores/appStore';
import { AllTimeTask } from '../types';

// Checkbox component for task completion
function CompletionCheckbox({
  task,
  onToggle,
}: {
  task: AllTimeTask;
  onToggle: (taskText: string, isCompleted: boolean) => void;
}) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onToggle(task.text, true);
      }}
      className="w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all bg-green-600 border-green-600 text-white hover:bg-green-700"
      title="Mark as incomplete"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
      </svg>
    </button>
  );
}

function CompletedTaskCard({
  task,
  rank,
  onToggleComplete,
}: {
  task: AllTimeTask;
  rank: number;
  onToggleComplete: (taskText: string, isCompleted: boolean) => void;
}) {
  const isTopThree = rank <= 3;
  const medalEmoji = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : null;

  return (
    <div
      className={`
        card transition-all
        ${isTopThree ? 'border-green-700' : 'border-brain-800'}
        ${rank === 1 ? 'bg-gradient-to-r from-green-900/20 to-transparent' : ''}
      `}
    >
      <div className="flex items-start gap-4">
        {/* Completion Checkbox */}
        <CompletionCheckbox task={task} onToggle={onToggleComplete} />

        {/* Rank */}
        <div className={`
          w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg
          ${rank === 1 ? 'bg-green-600 text-white' : ''}
          ${rank === 2 ? 'bg-green-700 text-white' : ''}
          ${rank === 3 ? 'bg-green-800 text-white' : ''}
          ${rank > 3 ? 'bg-brain-700 text-brain-300' : ''}
        `}>
          {medalEmoji || rank}
        </div>

        <div className="flex-1 min-w-0">
          {/* Task text */}
          <h3 className="text-brain-100 font-medium mb-2">{task.text}</h3>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-brain-500">Sessions</p>
              <p className="text-brain-200 font-semibold">
                {task.appearances}x
              </p>
            </div>
            <div>
              <p className="text-brain-500">Avg Score</p>
              <p className="text-brain-200 font-semibold">
                {task.averageScore.toFixed(0)}
              </p>
            </div>
            <div>
              <p className="text-brain-500">Final Score</p>
              <p className={`font-bold ${rank === 1 ? 'text-green-400' : 'text-brain-200'}`}>
                {task.completedScore?.toFixed(0) || task.allTimeScore.toFixed(0)}
              </p>
            </div>
          </div>

          {/* Completed at */}
          {task.completedAt && (
            <p className="text-green-600 text-xs mt-3">
              ✓ Completed: {format(new Date(task.completedAt), 'MMM d, yyyy')}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function CompletedScreen() {
  const { getCompletedTasks, setScreen, markTaskIncomplete } = useAppStore();
  const completedTasks = getCompletedTasks();

  const handleToggleComplete = (taskText: string, _isCurrentlyCompleted: boolean) => {
    markTaskIncomplete(taskText);
  };

  // Stats
  const totalCompleted = completedTasks.length;
  const averageScore = totalCompleted > 0
    ? completedTasks.reduce((sum, t) => sum + (t.completedScore || t.allTimeScore), 0) / totalCompleted
    : 0;
  const highestScore = totalCompleted > 0
    ? Math.max(...completedTasks.map((t) => t.completedScore || t.allTimeScore))
    : 0;

  return (
    <div className="min-h-screen flex flex-col p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button onClick={() => setScreen('home')} className="btn-ghost">
          ← Home
        </button>
        <h1 className="text-xl font-semibold text-brain-200">Completed Tasks</h1>
        <div className="w-20" />
      </div>

      {/* Content */}
      <div className="flex-1 max-w-2xl mx-auto w-full">
        {completedTasks.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-4xl mb-4">✅</div>
            <p className="text-brain-400 mb-2">No completed tasks yet</p>
            <p className="text-brain-500 text-sm">
              Mark tasks as complete from the All-Time Board or individual sessions
            </p>
            <button
              onClick={() => setScreen('alltime')}
              className="btn-secondary mt-6"
            >
              🏆 Go to All-Time Board
            </button>
          </div>
        ) : (
          <>
            {/* Stats overview */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="card text-center py-4">
                <p className="text-3xl font-bold text-green-500">{totalCompleted}</p>
                <p className="text-brain-500 text-sm">Completed</p>
              </div>
              <div className="card text-center py-4">
                <p className="text-3xl font-bold text-brain-200">{averageScore.toFixed(0)}</p>
                <p className="text-brain-500 text-sm">Avg Score</p>
              </div>
              <div className="card text-center py-4">
                <p className="text-3xl font-bold text-green-400">{highestScore.toFixed(0)}</p>
                <p className="text-brain-500 text-sm">Top Score</p>
              </div>
            </div>

            {/* Explanation */}
            <div className="mb-6 p-4 rounded-lg bg-green-900/10 border border-green-900/30">
              <p className="text-brain-400 text-sm">
                <strong className="text-green-400">✓ Your accomplishments:</strong> Tasks are ranked by their 
                score at the time of completion. Click the checkbox to move a task back to the All-Time Board.
              </p>
            </div>

            {/* Task list */}
            <div className="space-y-4">
              {completedTasks.map((task, index) => (
                <CompletedTaskCard
                  key={task.text}
                  task={task}
                  rank={index + 1}
                  onToggleComplete={handleToggleComplete}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
