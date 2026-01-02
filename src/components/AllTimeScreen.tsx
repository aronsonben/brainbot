import { useState, useRef } from 'react';
import { format } from 'date-fns';
import { useAppStore } from '../stores/appStore';
import { AllTimeTask } from '../types';
import { analyzeAllTimeTasks, generateTasksHash, checkOllamaHealth } from '../services/ollamaService';

// Checkbox component for task completion
function CompletionCheckbox({
  task,
  onToggle,
}: {
  task: AllTimeTask;
  onToggle: (taskText: string, allTimeScore: number, isCompleted: boolean) => void;
}) {
  const isCompleted = !!task.completedAt;

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onToggle(task.text, task.allTimeScore, isCompleted);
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

// AI Coach Insights Component
function CoachInsights({ tasks }: { tasks: AllTimeTask[] }) {
  const { aiSettings, coachCache, setCoachCache } = useAppStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentHash = generateTasksHash(tasks);
  const isCacheValid = coachCache?.hash === currentHash;

  const handleAskCoach = async () => {
    setIsLoading(true);
    setError(null);

    // Check Ollama is available
    const health = await checkOllamaHealth();
    if (!health.available) {
      setError('Ollama is not running. Please start it with: ollama serve');
      setIsLoading(false);
      return;
    }

    // Call Ollama
    const result = await analyzeAllTimeTasks(tasks, aiSettings.ollamaModel);
    
    if (result.success) {
      setCoachCache({
        hash: currentHash,
        response: result.message,
        timestamp: new Date().toISOString(),
      });
    } else {
      setError(result.error || 'Failed to get AI response');
    }

    setIsLoading(false);
  };

  if (!aiSettings.enabled) {
    return null;
  }

  return (
    <div className="mb-6 card border-brain-700 bg-gradient-to-r from-brain-900 to-brain-900/50">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xl">🧠</span>
        <h3 className="text-brain-200 font-semibold">BrainBot Coach</h3>
        {coachCache && isCacheValid && (
          <span className="text-brain-600 text-xs ml-auto">
            {format(new Date(coachCache.timestamp), 'MMM d, h:mm a')}
          </span>
        )}
      </div>

      {/* Cached Response */}
      {coachCache && isCacheValid && !isLoading && (
        <div className="mb-4">
          <p className="text-brain-300 text-sm leading-relaxed whitespace-pre-wrap">
            {coachCache.response}
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-900/20 border border-red-900/50">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="mb-4 flex items-center gap-3 text-brain-400">
          <div className="animate-spin w-4 h-4 border-2 border-brain-500 border-t-transparent rounded-full" />
          <span className="text-sm">Analyzing your tasks...</span>
        </div>
      )}

      {/* Action Button */}
      <div className="flex gap-2">
        {!coachCache || !isCacheValid ? (
          <button
            onClick={handleAskCoach}
            disabled={isLoading || tasks.length === 0}
            className="btn-primary flex-1 py-2 text-sm"
          >
            {isLoading ? 'Thinking...' : '✨ Ask BrainBot Coach'}
          </button>
        ) : (
          <>
            <button
              onClick={handleAskCoach}
              disabled={isLoading}
              className="btn-secondary flex-1 py-2 text-sm"
            >
              🔄 Refresh Insights
            </button>
          </>
        )}
      </div>

      {tasks.length === 0 && (
        <p className="text-brain-600 text-xs mt-2">
          Complete some braindumps first to get coaching insights.
        </p>
      )}
    </div>
  );
}

function AllTimeTaskCard({
  task,
  rank,
  onToggleComplete,
  isAnimatingOut,
}: {
  task: AllTimeTask;
  rank: number;
  onToggleComplete: (taskText: string, allTimeScore: number, isCompleted: boolean) => void;
  isAnimatingOut?: boolean;
}) {
  const isTopThree = rank <= 3;
  const medalEmoji = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : null;
  const isCompleted = !!task.completedAt;

  return (
    <div
      className={`
        card transition-all duration-500 ease-out
        ${isAnimatingOut ? 'opacity-0 scale-95 -translate-y-2' : 'opacity-100 scale-100 translate-y-0'}
        ${isTopThree && !isCompleted ? 'border-brain-600' : 'border-brain-800'}
        ${rank === 1 && !isCompleted ? 'bg-gradient-to-r from-purple-900/20 to-transparent' : ''}
        ${isCompleted ? 'bg-green-900/10 border-green-900/30' : ''}
      `}
    >
      <div className="flex items-start gap-4">
        {/* Completion Checkbox */}
        <CompletionCheckbox task={task} onToggle={onToggleComplete} />

        {/* Rank */}
        <div className={`
          w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg
          ${isCompleted ? 'bg-green-700 text-white' : ''}
          ${!isCompleted && rank === 1 ? 'bg-purple-600 text-white' : ''}
          ${!isCompleted && rank === 2 ? 'bg-gray-400 text-gray-900' : ''}
          ${!isCompleted && rank === 3 ? 'bg-orange-700 text-white' : ''}
          ${!isCompleted && rank > 3 ? 'bg-brain-700 text-brain-300' : ''}
        `}>
          {isCompleted ? '✓' : (medalEmoji || rank)}
        </div>

        <div className="flex-1 min-w-0">
          {/* Task text */}
          <h3 className={`font-medium mb-2 ${isCompleted ? 'text-brain-400 line-through' : 'text-brain-100'}`}>
            {task.text}
          </h3>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-brain-500">Appearances</p>
              <p className="text-brain-200 font-semibold">
                {task.appearances}x
                {task.appearances >= 3 && (
                  <span className="ml-1 text-orange-500">🔥</span>
                )}
              </p>
            </div>
            <div>
              <p className="text-brain-500">Avg Score</p>
              <p className="text-brain-200 font-semibold">
                {task.averageScore.toFixed(0)}
              </p>
            </div>
            <div>
              <p className="text-brain-500">All-Time</p>
              <p className={`font-bold ${!isCompleted && rank === 1 ? 'text-purple-400' : 'text-brain-200'}`}>
                {task.allTimeScore.toFixed(0)}
              </p>
            </div>
          </div>

          {/* Last seen / Completed at */}
          <p className="text-brain-600 text-xs mt-3">
            {isCompleted
              ? `Completed: ${format(new Date(task.completedAt!), 'MMM d, yyyy')}`
              : `Last seen: ${format(new Date(task.lastSeen), 'MMM d, yyyy')}`
            }
          </p>
        </div>
      </div>
    </div>
  );
}

export function AllTimeScreen() {
  const { getAllTimeTasks, setScreen, markTaskComplete, markTaskIncomplete, getCompletedTasks } = useAppStore();
  const allTimeTasks = getAllTimeTasks();
  const [animatingTasks, setAnimatingTasks] = useState<Set<string>>(new Set());
  const [showCompleted, setShowCompleted] = useState(true);

  // Separate active and completed tasks
  const activeTasks = allTimeTasks.filter((t) => !t.completedAt);
  const completedTasks = getCompletedTasks();

  // Track when tasks should be removed after animation
  const pendingCompletions = useRef<Set<string>>(new Set());

  const handleToggleComplete = (taskText: string, allTimeScore: number, isCurrentlyCompleted: boolean) => {
    if (isCurrentlyCompleted) {
      // Uncomplete immediately
      markTaskIncomplete(taskText);
    } else {
      // Animate out, then mark complete
      setAnimatingTasks((prev) => new Set(prev).add(taskText.toLowerCase().trim()));
      pendingCompletions.current.add(taskText.toLowerCase().trim());

      // After animation, mark complete
      setTimeout(() => {
        markTaskComplete(taskText, allTimeScore);
        setAnimatingTasks((prev) => {
          const next = new Set(prev);
          next.delete(taskText.toLowerCase().trim());
          return next;
        });
        pendingCompletions.current.delete(taskText.toLowerCase().trim());
      }, 500);
    }
  };

  // Stats
  const totalUniqueTasks = activeTasks.length;
  const recurringTasks = activeTasks.filter((t) => t.appearances > 1).length;
  const mostRecurring = activeTasks.reduce(
    (max, t) => (t.appearances > max ? t.appearances : max),
    0
  );

  return (
    <div className="min-h-screen flex flex-col p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button onClick={() => setScreen('home')} className="btn-ghost">
          ← Home
        </button>
        <h1 className="text-xl font-semibold text-brain-200">All-Time Board</h1>
        <div className="w-20" />
      </div>

      {/* Content */}
      <div className="flex-1 max-w-2xl mx-auto w-full">
        {allTimeTasks.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-4xl mb-4">🏆</div>
            <p className="text-brain-400 mb-2">No completed sessions yet</p>
            <p className="text-brain-500 text-sm">
              Complete a braindump session to see your all-time rankings
            </p>
          </div>
        ) : (
          <>
            {/* Stats overview */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="card text-center py-4">
                <p className="text-3xl font-bold text-brain-200">{totalUniqueTasks}</p>
                <p className="text-brain-500 text-sm">Unique Tasks</p>
              </div>
              <div className="card text-center py-4">
                <p className="text-3xl font-bold text-orange-500">{recurringTasks}</p>
                <p className="text-brain-500 text-sm">Recurring</p>
              </div>
              <div className="card text-center py-4">
                <p className="text-3xl font-bold text-purple-400">{mostRecurring}x</p>
                <p className="text-brain-500 text-sm">Most Seen</p>
              </div>
            </div>

            {/* AI Coach Insights */}
            <CoachInsights tasks={allTimeTasks} />

            {/* Explanation */}
            <div className="mb-6 p-4 rounded-lg bg-brain-900/50 border border-brain-800/50">
              <p className="text-brain-400 text-sm">
                <strong className="text-brain-300">📊 How scoring works:</strong> Tasks that appear in multiple sessions 
                get a <span className="text-orange-500">longevity bonus</span>. Recurring tasks are likely important 
                if they keep coming back to your mind!
              </p>
            </div>

            {/* Task list */}
            <div className="space-y-4">
              {activeTasks.map((task, index) => (
                <AllTimeTaskCard
                  key={task.text}
                  task={task}
                  rank={index + 1}
                  onToggleComplete={handleToggleComplete}
                  isAnimatingOut={animatingTasks.has(task.text.toLowerCase().trim())}
                />
              ))}
            </div>

            {/* Completed Tasks Section */}
            {completedTasks.length > 0 && (
              <div className="mt-8 pt-6 border-t border-brain-800">
                <button
                  onClick={() => setShowCompleted(!showCompleted)}
                  className="flex items-center gap-2 w-full text-left mb-4 group"
                >
                  <svg
                    className={`w-4 h-4 text-brain-500 transition-transform ${showCompleted ? 'rotate-90' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  <span className="text-brain-400 font-medium group-hover:text-brain-300 transition-colors">
                    Completed ({completedTasks.length})
                  </span>
                  <span className="text-green-500 text-lg">✓</span>
                </button>

                <div
                  className={`
                    space-y-4 transition-all duration-300 overflow-hidden
                    ${showCompleted ? 'opacity-100 max-h-[2000px]' : 'opacity-0 max-h-0'}
                  `}
                >
                  {completedTasks.map((task, index) => (
                    <AllTimeTaskCard
                      key={task.text}
                      task={task}
                      rank={index + 1}
                      onToggleComplete={handleToggleComplete}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
