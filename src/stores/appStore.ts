import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import {
  AppScreen,
  BraindumpSession,
  Task,
  TaskRanking,
  RankingStep,
  SessionRankings,
  TaskScore,
  AllTimeTask,
  CoachCache,
  AISettings,
  SCORE_WEIGHTS,
  LONGEVITY_BASE,
} from '../types';

interface AppState {
  // Navigation
  currentScreen: AppScreen;
  setScreen: (screen: AppScreen) => void;

  // Current session
  currentSession: BraindumpSession | null;
  currentRankingStep: RankingStep;

  // Session history
  sessions: BraindumpSession[];

  // Actions
  startNewSession: () => void;
  updateBraindumpText: (text: string) => void;
  confirmBraindump: () => void;
  updateRanking: (category: keyof SessionRankings, rankings: TaskRanking[]) => void;
  nextRankingStep: () => void;
  previousRankingStep: () => void;
  calculateScores: () => void;
  saveSession: () => void;
  loadSession: (sessionId: string) => void;
  deleteSession: (sessionId: string) => void;

  // All-time board
  getAllTimeTasks: () => AllTimeTask[];

  // Task completion
  markTaskComplete: (taskText: string, allTimeScore: number) => void;
  markTaskIncomplete: (taskText: string) => void;
  getCompletedTasks: () => AllTimeTask[];

  // Temporary braindump text
  braindumpText: string;
  setBraindumpText: (text: string) => void;

  // AI Coach
  aiSettings: AISettings;
  coachCache: CoachCache | null;
  setAISettings: (settings: Partial<AISettings>) => void;
  setCoachCache: (cache: CoachCache | null) => void;
  clearCoachCache: () => void;
}

const RANKING_STEPS: RankingStep[] = ['priority', 'shininess', 'quickness', 'impact', 'complete'];

function createEmptySession(): BraindumpSession {
  return {
    id: uuidv4(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    tasks: [],
    rankings: {
      priority: [],
      shininess: [],
      quickness: [],
      impact: [],
    },
    scores: [],
    isComplete: false,
  };
}

function calculateTaskScore(
  task: Task,
  rankings: SessionRankings,
  totalTasks: number
): TaskScore {
  const getRank = (category: keyof SessionRankings): number => {
    const ranking = rankings[category].find((r) => r.taskId === task.id);
    return ranking ? ranking.rank : totalTasks;
  };

  const priorityRank = getRank('priority');
  const shininessRank = getRank('shininess');
  const quicknessRank = getRank('quickness');
  const impactRank = getRank('impact');

  // Convert ranks to scores (1 = best = highest score)
  // Normalize: rank 1 out of N tasks = score of N, rank N = score of 1
  const priorityScore = totalTasks - priorityRank + 1;
  const shininessScore = totalTasks - shininessRank + 1;
  const quicknessScore = totalTasks - quicknessRank + 1;
  const impactScore = totalTasks - impactRank + 1;

  // Calculate weighted score
  // Note: shininess has negative weight, so high shininess score REDUCES final score
  const finalScore =
    priorityScore * SCORE_WEIGHTS.priority +
    quicknessScore * SCORE_WEIGHTS.quickness +
    impactScore * SCORE_WEIGHTS.impact +
    shininessScore * SCORE_WEIGHTS.shininess;

  // Normalize to 0-100
  const maxPossibleScore =
    totalTasks * (SCORE_WEIGHTS.priority + SCORE_WEIGHTS.quickness + SCORE_WEIGHTS.impact) +
    1 * SCORE_WEIGHTS.shininess; // Best case: top rank in priority/quick/impact, bottom in shininess
  const minPossibleScore =
    1 * (SCORE_WEIGHTS.priority + SCORE_WEIGHTS.quickness + SCORE_WEIGHTS.impact) +
    totalTasks * SCORE_WEIGHTS.shininess;

  const normalizedScore = ((finalScore - minPossibleScore) / (maxPossibleScore - minPossibleScore)) * 100;

  return {
    taskId: task.id,
    task,
    priorityRank,
    shininessRank,
    quicknessRank,
    impactRank,
    finalScore,
    normalizedScore: Math.max(0, Math.min(100, normalizedScore)),
  };
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      currentScreen: 'home',
      currentSession: null,
      currentRankingStep: 'priority',
      sessions: [],
      braindumpText: '',
      
      // AI Coach state
      aiSettings: {
        enabled: false,
        ollamaModel: 'gemma3:1b',
      },
      coachCache: null,

      // Navigation
      setScreen: (screen) => set({ currentScreen: screen }),

      // Braindump text
      setBraindumpText: (text) => set({ braindumpText: text }),

      // Start new session
      startNewSession: () => {
        const session = createEmptySession();
        set({
          currentSession: session,
          currentRankingStep: 'priority',
          braindumpText: '',
          currentScreen: 'braindump',
        });
      },

      // Update braindump text and parse into tasks
      updateBraindumpText: (text) => {
        set({ braindumpText: text });
      },

      // Confirm braindump and create tasks
      confirmBraindump: () => {
        const { braindumpText, currentSession } = get();
        if (!currentSession) return;

        const lines = braindumpText
          .split('\n')
          .map((line) => line.trim())
          .filter((line) => line.length > 0);

        const tasks: Task[] = lines.map((text) => ({
          id: uuidv4(),
          text,
          createdAt: new Date().toISOString(),
        }));

        // Initialize rankings with default order
        const defaultRankings: TaskRanking[] = tasks.map((task, index) => ({
          taskId: task.id,
          rank: index + 1,
        }));

        set({
          currentSession: {
            ...currentSession,
            tasks,
            rankings: {
              priority: [...defaultRankings],
              shininess: [...defaultRankings],
              quickness: [...defaultRankings],
              impact: [...defaultRankings],
            },
            updatedAt: new Date().toISOString(),
          },
          currentRankingStep: 'priority',
          currentScreen: 'ranking',
        });
      },

      // Update ranking for a category
      updateRanking: (category, rankings) => {
        const { currentSession } = get();
        if (!currentSession) return;

        set({
          currentSession: {
            ...currentSession,
            rankings: {
              ...currentSession.rankings,
              [category]: rankings,
            },
            updatedAt: new Date().toISOString(),
          },
        });
      },

      // Navigate ranking steps
      nextRankingStep: () => {
        const { currentRankingStep } = get();
        const currentIndex = RANKING_STEPS.indexOf(currentRankingStep);
        if (currentIndex < RANKING_STEPS.length - 1) {
          const nextStep = RANKING_STEPS[currentIndex + 1];
          set({ currentRankingStep: nextStep });
          
          if (nextStep === 'complete') {
            get().calculateScores();
            set({ currentScreen: 'results' });
          }
        }
      },

      previousRankingStep: () => {
        const { currentRankingStep } = get();
        const currentIndex = RANKING_STEPS.indexOf(currentRankingStep);
        if (currentIndex > 0) {
          set({ currentRankingStep: RANKING_STEPS[currentIndex - 1] });
        }
      },

      // Calculate final scores
      calculateScores: () => {
        const { currentSession } = get();
        if (!currentSession) return;

        const scores = currentSession.tasks.map((task) =>
          calculateTaskScore(task, currentSession.rankings, currentSession.tasks.length)
        );

        // Sort by final score (highest first)
        scores.sort((a, b) => b.finalScore - a.finalScore);

        set({
          currentSession: {
            ...currentSession,
            scores,
            isComplete: true,
            updatedAt: new Date().toISOString(),
          },
        });
      },

      // Save current session to history
      saveSession: () => {
        const { currentSession, sessions } = get();
        if (!currentSession) return;

        const existingIndex = sessions.findIndex((s) => s.id === currentSession.id);
        let updatedSessions: BraindumpSession[];

        if (existingIndex >= 0) {
          updatedSessions = [...sessions];
          updatedSessions[existingIndex] = currentSession;
        } else {
          updatedSessions = [currentSession, ...sessions];
        }

        set({ sessions: updatedSessions });
      },

      // Load a session from history
      loadSession: (sessionId) => {
        const { sessions } = get();
        const session = sessions.find((s) => s.id === sessionId);
        if (session) {
          // Reconstruct braindump text from tasks
          const braindumpText = session.tasks.map((t) => t.text).join('\n');
          set({
            currentSession: session,
            braindumpText,
            currentRankingStep: session.isComplete ? 'complete' : 'priority',
            currentScreen: session.isComplete ? 'results' : 'braindump',
          });
        }
      },

      // Delete a session
      deleteSession: (sessionId) => {
        const { sessions, currentSession } = get();
        const updatedSessions = sessions.filter((s) => s.id !== sessionId);
        set({ sessions: updatedSessions });

        if (currentSession?.id === sessionId) {
          set({ currentSession: null, currentScreen: 'home' });
        }
      },

      // Get all-time task rankings
      getAllTimeTasks: () => {
        const { sessions } = get();
        const taskMap = new Map<string, AllTimeTask>();

        sessions.forEach((session) => {
          if (!session.isComplete) return;

          session.scores.forEach((score) => {
            const taskText = score.task.text.toLowerCase().trim();
            const existing = taskMap.get(taskText);

            if (existing) {
              existing.appearances += 1;
              existing.sessions.push(session.id);
              existing.averageScore =
                (existing.averageScore * (existing.appearances - 1) + score.normalizedScore) /
                existing.appearances;
              if (session.createdAt > existing.lastSeen) {
                existing.lastSeen = session.createdAt;
              }
              // Preserve completion status from any instance
              if (score.task.completedAt && !existing.completedAt) {
                existing.completedAt = score.task.completedAt;
                existing.completedScore = score.task.completedScore;
              }
            } else {
              taskMap.set(taskText, {
                text: score.task.text,
                appearances: 1,
                sessions: [session.id],
                averageScore: score.normalizedScore,
                allTimeScore: 0,
                lastSeen: session.createdAt,
                completedAt: score.task.completedAt,
                completedScore: score.task.completedScore,
              });
            }
          });
        });

        // Calculate all-time scores with longevity multiplier
        const allTimeTasks = Array.from(taskMap.values()).map((task) => ({
          ...task,
          allTimeScore: task.averageScore * Math.pow(LONGEVITY_BASE, task.appearances - 1),
        }));

        // Sort by all-time score (highest first)
        allTimeTasks.sort((a, b) => b.allTimeScore - a.allTimeScore);

        return allTimeTasks;
      },

      // Mark task as complete across all sessions
      markTaskComplete: (taskText, allTimeScore) => {
        const { sessions } = get();
        const normalizedText = taskText.toLowerCase().trim();
        const completedAt = new Date().toISOString();

        const updatedSessions = sessions.map((session) => ({
          ...session,
          tasks: session.tasks.map((task) =>
            task.text.toLowerCase().trim() === normalizedText
              ? { ...task, completedAt, completedScore: allTimeScore }
              : task
          ),
          scores: session.scores.map((score) =>
            score.task.text.toLowerCase().trim() === normalizedText
              ? {
                  ...score,
                  task: { ...score.task, completedAt, completedScore: allTimeScore },
                }
              : score
          ),
        }));

        set({ sessions: updatedSessions });
      },

      // Unmark task as complete across all sessions
      markTaskIncomplete: (taskText) => {
        const { sessions } = get();
        const normalizedText = taskText.toLowerCase().trim();

        const updatedSessions = sessions.map((session) => ({
          ...session,
          tasks: session.tasks.map((task) =>
            task.text.toLowerCase().trim() === normalizedText
              ? { ...task, completedAt: undefined, completedScore: undefined }
              : task
          ),
          scores: session.scores.map((score) =>
            score.task.text.toLowerCase().trim() === normalizedText
              ? {
                  ...score,
                  task: { ...score.task, completedAt: undefined, completedScore: undefined },
                }
              : score
          ),
        }));

        set({ sessions: updatedSessions });
      },

      // Get completed tasks sorted by their score at completion
      getCompletedTasks: () => {
        const allTimeTasks = get().getAllTimeTasks();
        return allTimeTasks
          .filter((task) => task.completedAt)
          .sort((a, b) => (b.completedScore || 0) - (a.completedScore || 0));
      },

      // AI Coach actions
      setAISettings: (settings) => {
        set((state) => ({
          aiSettings: { ...state.aiSettings, ...settings },
        }));
      },

      setCoachCache: (cache) => {
        set({ coachCache: cache });
      },

      clearCoachCache: () => {
        set({ coachCache: null });
      },
    }),
    {
      name: 'brainbot-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        sessions: state.sessions,
        aiSettings: state.aiSettings,
        coachCache: state.coachCache,
      }),
    }
  )
);
