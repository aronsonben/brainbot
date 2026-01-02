import { useMemo } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useAppStore } from '../stores/appStore';
import { RANKING_CATEGORIES, Task, TaskRanking } from '../types';

interface SortableTaskProps {
  task: Task;
  rank: number;
  totalTasks: number;
  highLabel: string;
  lowLabel: string;
}

function SortableTask({ task, rank, totalTasks, highLabel, lowLabel }: SortableTaskProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isTop = rank === 1;
  const isBottom = rank === totalTasks;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        card flex items-center gap-4 cursor-grab active:cursor-grabbing
        ${isDragging ? 'opacity-50 scale-[1.02] shadow-xl z-50' : ''}
        ${isTop ? 'border-green-600/50 bg-green-900/10' : ''}
        ${isBottom ? 'border-brain-700/50 bg-brain-800/30' : ''}
        transition-all duration-150
      `}
      {...attributes}
      {...listeners}
    >
      {/* Rank number */}
      <div className={`
        w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
        ${isTop ? 'bg-green-600 text-white' : 'bg-brain-700 text-brain-300'}
      `}>
        {rank}
      </div>

      {/* Task text */}
      <div className="flex-1 min-w-0">
        <p className="text-brain-100 truncate">{task.text}</p>
        {isTop && (
          <p className="text-green-500 text-xs mt-1">{highLabel}</p>
        )}
        {isBottom && (
          <p className="text-brain-500 text-xs mt-1">{lowLabel}</p>
        )}
      </div>

      {/* Drag handle indicator */}
      <div className="text-brain-600">
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path d="M7 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM13 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM13 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM13 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" />
        </svg>
      </div>
    </div>
  );
}

export function RankingScreen() {
  const {
    currentSession,
    currentRankingStep,
    updateRanking,
    nextRankingStep,
    previousRankingStep,
    setScreen,
  } = useAppStore();

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const currentCategory = useMemo(() => {
    return RANKING_CATEGORIES.find((c) => c.id === currentRankingStep);
  }, [currentRankingStep]);

  const currentRankings = useMemo(() => {
    if (!currentSession || !currentCategory) return [];
    return currentSession.rankings[currentCategory.id as keyof typeof currentSession.rankings] || [];
  }, [currentSession, currentCategory]);

  const sortedTasks = useMemo(() => {
    if (!currentSession) return [];
    const taskMap = new Map(currentSession.tasks.map((t) => [t.id, t]));
    return currentRankings
      .sort((a, b) => a.rank - b.rank)
      .map((r) => taskMap.get(r.taskId))
      .filter((t): t is Task => t !== undefined);
  }, [currentSession, currentRankings]);

  const stepIndex = RANKING_CATEGORIES.findIndex((c) => c.id === currentRankingStep);
  const progress = ((stepIndex + 1) / RANKING_CATEGORIES.length) * 100;

  if (!currentSession || !currentCategory) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-brain-400">No active session</p>
      </div>
    );
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = sortedTasks.findIndex((t) => t.id === active.id);
    const newIndex = sortedTasks.findIndex((t) => t.id === over.id);

    if (oldIndex !== -1 && newIndex !== -1) {
      const newOrder = arrayMove(sortedTasks, oldIndex, newIndex);
      const newRankings: TaskRanking[] = newOrder.map((task, index) => ({
        taskId: task.id,
        rank: index + 1,
      }));
      updateRanking(currentCategory.id, newRankings);
    }
  };

  return (
    <div className="min-h-screen flex flex-col p-8">
      {/* Header with progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => {
              if (stepIndex === 0) {
                setScreen('braindump');
              } else {
                previousRankingStep();
              }
            }}
            className="btn-ghost"
          >
            ← Back
          </button>
          <span className="text-brain-500 text-sm">
            Step {stepIndex + 1} of {RANKING_CATEGORIES.length}
          </span>
          <div className="w-20" />
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-brain-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-brain-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Category header */}
      <div className="text-center mb-8">
        <div className="text-4xl mb-2">{currentCategory.emoji}</div>
        <h1 className="text-2xl font-bold text-brain-100 mb-2">
          Rank by {currentCategory.label}
        </h1>
        <p className="text-brain-400">{currentCategory.description}</p>
        <p className="text-brain-500 text-sm mt-2">
          Drag to reorder • Top = {currentCategory.highLabel}
        </p>
      </div>

      {/* Sortable list */}
      <div className="flex-1 max-w-xl mx-auto w-full overflow-y-auto">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={sortedTasks.map((t) => t.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-3">
              {sortedTasks.map((task, index) => (
                <SortableTask
                  key={task.id}
                  task={task}
                  rank={index + 1}
                  totalTasks={sortedTasks.length}
                  highLabel={currentCategory.highLabel}
                  lowLabel={currentCategory.lowLabel}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>

      {/* Next button */}
      <div className="mt-8 max-w-xl mx-auto w-full">
        <button
          onClick={nextRankingStep}
          className="btn-primary w-full py-4 text-lg font-semibold"
        >
          {stepIndex < RANKING_CATEGORIES.length - 1 ? (
            <>Continue to {RANKING_CATEGORIES[stepIndex + 1].emoji} {RANKING_CATEGORIES[stepIndex + 1].label}</>
          ) : (
            <>See Results 🎉</>
          )}
        </button>
      </div>
    </div>
  );
}
