// Types for BrainBot application

export interface Task {
  id: string;
  text: string;
  createdAt: string;
  completedAt?: string;  // ISO timestamp when task was marked complete
  completedScore?: number; // Snapshot of all-time score at completion
}

export interface TaskRanking {
  taskId: string;
  rank: number; // 1 = highest rank (best), N = lowest rank
}

export interface RankingCategory {
  id: 'priority' | 'shininess' | 'quickness' | 'impact';
  label: string;
  description: string;
  emoji: string;
  highLabel: string;
  lowLabel: string;
}

export interface SessionRankings {
  priority: TaskRanking[];
  shininess: TaskRanking[];
  quickness: TaskRanking[];
  impact: TaskRanking[];
}

export interface TaskScore {
  taskId: string;
  task: Task;
  priorityRank: number;
  shininessRank: number;
  quicknessRank: number;
  impactRank: number;
  finalScore: number;
  normalizedScore: number; // 0-100
}

export interface BraindumpSession {
  id: string;
  createdAt: string;
  updatedAt: string;
  tasks: Task[];
  rankings: SessionRankings;
  scores: TaskScore[];
  isComplete: boolean;
}

export interface AllTimeTask {
  text: string;
  appearances: number; // longevity count
  sessions: string[]; // session IDs where this task appeared
  averageScore: number;
  allTimeScore: number; // with longevity multiplier
  lastSeen: string;
  completedAt?: string;  // ISO timestamp when task was marked complete
  completedScore?: number; // Score at time of completion
}

export type AppScreen = 
  | 'home'
  | 'braindump'
  | 'ranking'
  | 'results'
  | 'history'
  | 'alltime'
  | 'completed'
  | 'settings';

// AI Coach types
export interface CoachCache {
  hash: string;
  response: string;
  timestamp: string;
}

export interface AISettings {
  enabled: boolean;
  ollamaModel: string;
}

export type RankingStep = 'priority' | 'shininess' | 'quickness' | 'impact' | 'complete';

export const RANKING_CATEGORIES: RankingCategory[] = [
  {
    id: 'priority',
    label: 'Priority',
    description: 'Rank by overall importance. What needs to get done?',
    emoji: '🎯',
    highLabel: 'Most Important',
    lowLabel: 'Least Important',
  },
  {
    id: 'shininess',
    label: 'Shininess',
    description: 'Rank by excitement. What sparks joy to work on right now?',
    emoji: '✨',
    highLabel: 'Most Exciting',
    lowLabel: 'Least Exciting',
  },
  {
    id: 'quickness',
    label: 'Quickness',
    description: 'Rank by speed. What can be completed the fastest?',
    emoji: '⚡',
    highLabel: 'Quickest',
    lowLabel: 'Slowest',
  },
  {
    id: 'impact',
    label: 'Impact',
    description: 'Rank by impact. What will make the biggest difference?',
    emoji: '💥',
    highLabel: 'Highest Impact',
    lowLabel: 'Lowest Impact',
  },
];

// Scoring weights
export const SCORE_WEIGHTS = {
  priority: 0.35,    // 35% weight
  quickness: 0.25,   // 25% weight
  impact: 0.30,      // 30% weight
  shininess: -0.10,  // -10% weight (penalize high shininess)
};

// Longevity multiplier base for All-Time scoring
export const LONGEVITY_BASE = 1.15;
