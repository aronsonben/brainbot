import { useAppStore } from '../stores/appStore';
import { TaskScore } from '../types';

// Checkbox component for task completion
function CompletionCheckbox({
  taskScore,
  onToggle,
}: {
  taskScore: TaskScore;
  onToggle: (taskText: string, score: number, isCompleted: boolean) => void;
}) {
  const isCompleted = !!taskScore.task.completedAt;

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onToggle(taskScore.task.text, taskScore.normalizedScore, isCompleted);
      }}
      className={`
        w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all
        ${isCompleted
          ? 'bg-green-600 border-green-600 text-white'
          : 'border-brain-600 hover:border-green-500 hover:bg-green-900/20'
        }
      `}
      title={isCompleted ? 'Mark as incomplete' : 'Mark as complete'}
    >
      {isCompleted && (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
        </svg>
      )}
    </button>
  );
}

function ScoreBar({ score, label, color }: { score: number; label: string; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-brain-500 text-xs w-16">{label}</span>
      <div className="flex-1 h-2 bg-brain-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

function TaskResultCard({
  taskScore,
  rank,
  totalTasks,
  onToggleComplete,
}: {
  taskScore: TaskScore;
  rank: number;
  totalTasks: number;
  onToggleComplete: (taskText: string, score: number, isCompleted: boolean) => void;
}) {
  const isTopThree = rank <= 3;
  const medalEmoji = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : null;
  const isCompleted = !!taskScore.task.completedAt;

  // Convert ranks to percentage scores for visualization (1 = 100%, N = 0%)
  const priorityPct = ((totalTasks - taskScore.priorityRank + 1) / totalTasks) * 100;
  const shininessPct = ((totalTasks - taskScore.shininessRank + 1) / totalTasks) * 100;
  const quicknessPct = ((totalTasks - taskScore.quicknessRank + 1) / totalTasks) * 100;
  const impactPct = ((totalTasks - taskScore.impactRank + 1) / totalTasks) * 100;

  return (
    <div
      className={`
        card transition-all
        ${isTopThree && !isCompleted ? 'border-brain-600' : 'border-brain-800'}
        ${rank === 1 && !isCompleted ? 'bg-gradient-to-r from-yellow-900/20 to-transparent' : ''}
        ${isCompleted ? 'bg-green-900/10 border-green-900/30' : ''}
      `}
    >
      <div className="flex items-start gap-4">
        {/* Completion Checkbox */}
        <CompletionCheckbox taskScore={taskScore} onToggle={onToggleComplete} />

        {/* Rank */}
        <div className={`
          w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg
          ${isCompleted ? 'bg-green-700 text-white' : ''}
          ${!isCompleted && rank === 1 ? 'bg-yellow-600 text-white' : ''}
          ${!isCompleted && rank === 2 ? 'bg-gray-400 text-gray-900' : ''}
          ${!isCompleted && rank === 3 ? 'bg-orange-700 text-white' : ''}
          ${!isCompleted && rank > 3 ? 'bg-brain-700 text-brain-300' : ''}
        `}>
          {isCompleted ? '✓' : (medalEmoji || rank)}
        </div>

        <div className="flex-1 min-w-0">
          {/* Task text */}
          <h3 className={`font-medium mb-3 ${isCompleted ? 'text-brain-400 line-through' : 'text-brain-100'}`}>
            {taskScore.task.text}
          </h3>

          {/* Score breakdown */}
          <div className={`space-y-1.5 ${isCompleted ? 'opacity-50' : ''}`}>
            <ScoreBar score={priorityPct} label="Priority" color="bg-red-500" />
            <ScoreBar score={quicknessPct} label="Quick" color="bg-blue-500" />
            <ScoreBar score={impactPct} label="Impact" color="bg-green-500" />
            <ScoreBar score={shininessPct} label="Shiny" color="bg-yellow-500" />
          </div>

          {/* Final score */}
          <div className="mt-3 flex items-center justify-between">
            <span className="text-brain-500 text-sm">
              {isCompleted ? 'Completed' : 'Final Score'}
            </span>
            <span className={`
              font-bold text-lg
              ${isCompleted ? 'text-green-500' : rank === 1 ? 'text-yellow-500' : 'text-brain-300'}
            `}>
              {isCompleted ? '✓' : taskScore.normalizedScore.toFixed(0)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ResultsScreen() {
  const { currentSession, saveSession, setScreen, startNewSession, markTaskComplete, markTaskIncomplete } = useAppStore();

  if (!currentSession || !currentSession.isComplete) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-brain-400">No results available</p>
      </div>
    );
  }

  const handleToggleComplete = (taskText: string, score: number, isCurrentlyCompleted: boolean) => {
    if (isCurrentlyCompleted) {
      markTaskIncomplete(taskText);
    } else {
      markTaskComplete(taskText, score);
    }
    // Save session to persist changes
    saveSession();
  };

  const handleSaveAndHome = () => {
    saveSession();
    setScreen('home');
  };

  const handleNewSession = () => {
    saveSession();
    startNewSession();
  };

  const topTask = currentSession.scores[0];

  return (
    <div className="min-h-screen flex flex-col p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button onClick={handleSaveAndHome} className="btn-ghost">
          ← Home
        </button>
        <h1 className="text-xl font-semibold text-brain-200">Results</h1>
        <div className="w-20" />
      </div>

      {/* Hero - Top Task */}
      <div className="text-center mb-8 p-6 rounded-xl bg-gradient-to-b from-brain-800/50 to-transparent border border-brain-700">
        <p className="text-brain-500 text-sm uppercase tracking-wide mb-2">
          🎯 Focus on this first
        </p>
        <h2 className="text-2xl font-bold text-brain-100 mb-2">
          {topTask?.task.text}
        </h2>
        <p className="text-brain-400 text-sm">
          High priority • Quick to complete • High impact • Not too shiny ✨
        </p>
      </div>

      {/* Full Rankings */}
      <div className="flex-1 max-w-xl mx-auto w-full overflow-y-auto">
        <h3 className="text-brain-500 text-sm uppercase tracking-wide mb-4">
          All Tasks Ranked
        </h3>
        <div className="space-y-4">
          {currentSession.scores.map((score, index) => (
            <TaskResultCard
              key={score.taskId}
              taskScore={score}
              rank={index + 1}
              totalTasks={currentSession.scores.length}
              onToggleComplete={handleToggleComplete}
            />
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="mt-8 max-w-xl mx-auto w-full space-y-3">
        <button
          onClick={handleNewSession}
          className="btn-primary w-full py-3"
        >
          🚀 New Braindump
        </button>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => {
              saveSession();
              setScreen('history');
            }}
            className="btn-secondary py-3"
          >
            📚 History
          </button>
          <button
            onClick={() => {
              saveSession();
              setScreen('alltime');
            }}
            className="btn-secondary py-3"
          >
            🏆 All-Time
          </button>
        </div>
      </div>
    </div>
  );
}
