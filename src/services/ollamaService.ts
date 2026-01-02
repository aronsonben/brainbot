import { AllTimeTask } from '../types';

const OLLAMA_BASE_URL = 'http://localhost:11434';
const DEFAULT_MODEL = 'gemma3:1b';

const ADHD_COACH_SYSTEM_PROMPT = `You are BrainBot, an ADHD coach assistant. Your role is to analyze the user's task history and provide encouraging, actionable guidance.

Your personality:
- Warm and encouraging, but direct and firm when needed
- You celebrate wins but don't let the user off the hook for lingering tasks
- You understand ADHD struggles: shiny object syndrome, task paralysis, time blindness
- You give concrete, specific advice—not vague platitudes

When analyzing tasks:
1. CALL OUT tasks with high "appearances" (3+) that keep coming back—these are stuck and need attention
2. WARN against high-shininess tasks stealing focus from important work
3. IDENTIFY quick wins: high-scoring tasks that can build momentum
4. SUGGEST 1-3 specific next actions, not a whole plan

Keep your response under 150 words. Be conversational, use emoji sparingly (1-2 max).
Start with acknowledging something positive, then get to the real talk.`;

export interface OllamaResponse {
  success: boolean;
  message: string;
  error?: string;
}

export interface OllamaHealthStatus {
  available: boolean;
  models: string[];
  error?: string;
}

/**
 * Check if Ollama is running and available
 */
export async function checkOllamaHealth(): Promise<OllamaHealthStatus> {
  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`, {
      method: 'GET',
    });

    if (!response.ok) {
      return { available: false, models: [], error: 'Ollama not responding' };
    }

    const data = await response.json();
    const models = data.models?.map((m: { name: string }) => m.name) || [];

    return { available: true, models };
  } catch (error) {
    return {
      available: false,
      models: [],
      error: error instanceof Error ? error.message : 'Cannot connect to Ollama',
    };
  }
}

/**
 * Generate a hash of the tasks array for cache invalidation
 */
export function generateTasksHash(tasks: AllTimeTask[]): string {
  const taskData = tasks.map(t => `${t.text}:${t.appearances}:${t.allTimeScore.toFixed(2)}`).join('|');
  // Simple hash function
  let hash = 0;
  for (let i = 0; i < taskData.length; i++) {
    const char = taskData.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return hash.toString(36);
}

/**
 * Format tasks into a readable context for the LLM
 */
function formatTasksForPrompt(tasks: AllTimeTask[]): string {
  if (tasks.length === 0) {
    return 'No tasks in the All-Time Board yet.';
  }

  const lines = tasks.map((task, index) => {
    const rank = index + 1;
    const recurrence = task.appearances > 1 ? ` (appeared ${task.appearances}x)` : '';
    const score = task.allTimeScore.toFixed(0);
    return `${rank}. "${task.text}" - Score: ${score}${recurrence}`;
  });

  const totalTasks = tasks.length;
  const recurringCount = tasks.filter(t => t.appearances > 1).length;
  const avgAppearances = tasks.reduce((sum, t) => sum + t.appearances, 0) / totalTasks;

  return `
ALL-TIME TASK BOARD (${totalTasks} unique tasks, ${recurringCount} recurring):

${lines.join('\n')}

Context:
- Higher score = should be prioritized (high priority + quick + impactful, low shininess)
- Tasks appearing multiple times indicate they keep coming back unfinished
- Average task recurrence: ${avgAppearances.toFixed(1)}x
`.trim();
}

/**
 * Analyze All-Time tasks with the ADHD Coach
 */
export async function analyzeAllTimeTasks(
  tasks: AllTimeTask[],
  model: string = DEFAULT_MODEL
): Promise<OllamaResponse> {
  try {
    const userPrompt = formatTasksForPrompt(tasks);

    const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: ADHD_COACH_SYSTEM_PROMPT },
          { role: 'user', content: `Here's my current task situation:\n\n${userPrompt}\n\nWhat should I focus on?` },
        ],
        stream: false,
        options: {
          temperature: 0.7,
          num_predict: 300, // ~150 words
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return {
        success: false,
        message: '',
        error: `Ollama error: ${response.status} - ${errorText}`,
      };
    }

    const data = await response.json();
    const message = data.message?.content || '';

    return {
      success: true,
      message: message.trim(),
    };
  } catch (error) {
    return {
      success: false,
      message: '',
      error: error instanceof Error ? error.message : 'Failed to connect to Ollama',
    };
  }
}

/**
 * List available models from Ollama
 */
export async function listOllamaModels(): Promise<string[]> {
  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`);
    if (!response.ok) return [];
    const data = await response.json();
    return data.models?.map((m: { name: string }) => m.name) || [];
  } catch {
    return [];
  }
}
