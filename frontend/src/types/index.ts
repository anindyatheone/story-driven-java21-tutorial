export type CharacterRole = 'protagonist' | 'ally' | 'antagonist' | 'neutral' | 'ai';
export type Classification = 'UNCLASSIFIED' | 'CONFIDENTIAL' | 'SECRET' | 'TOP SECRET' | 'EYES ONLY';
export type ActType = 'narration' | 'dialogue' | 'action' | 'revelation' | 'briefing' | 'transmission';
export type Mood = 'tense' | 'calm' | 'shocked' | 'mysterious' | 'urgent' | 'triumphant' | 'ominous';
export type ViewMode = 'story' | 'code' | 'terminal' | 'progress' | 'map';

export interface Character {
  id: string;
  name: string;
  codename: string;
  role: CharacterRole;
  avatar: string;
  bio: string;
  affiliation: string;
}

export interface JavaConcept {
  name: string;
  tag: string;
  description: string;
  javaVersion: string;
  isNew: boolean;
  docsUrl?: string;
}

export interface TestCase {
  id: string;
  description: string;
  input?: string;
  expectedOutput: string;
  isHidden: boolean;
}

export interface CodeChallenge {
  id: string;
  title: string;
  description: string;
  context: string;
  starterCode: string;
  solutionCode: string;
  testCases: TestCase[];
  hints: string[];
  allowedImports: string[];
}

export interface Act {
  id: string;
  type: ActType;
  speaker?: string;
  content: string;
  mood?: Mood;
  isTyped?: boolean;
}

export interface PlotTwist {
  title: string;
  revelation: string;
  impact: string;
  nextEpisodeHook: string;
}

export interface Episode {
  id: number;
  number: number;
  title: string;
  subtitle: string;
  classification: Classification;
  synopsis: string;
  duration: number;
  javaConcepts: JavaConcept[];
  characters: string[];
  acts: Act[];
  challenge: CodeChallenge;
  plotTwist: PlotTwist;
  completionMessage: string;
  xpReward: number;
  isFinale?: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  earnedAt?: string;
}

export interface UserProgress {
  currentEpisode: number;
  completedEpisodes: number[];
  unlockedEpisodes: number[];
  totalXP: number;
  achievements: Achievement[];
  hintsUsedPerEpisode: Record<number, number>;
}

export interface ExecutionResult {
  success: boolean;
  output: string;
  error?: string;
  executionTime: number;
  testResults?: TestResult[];
  compilationErrors?: string;
}

export interface TestResult {
  testId: string;
  passed: boolean;
  actualOutput: string;
  expectedOutput: string;
  description: string;
}

export interface CodeSubmission {
  episodeId: number;
  challengeId: string;
  code: string;
}
