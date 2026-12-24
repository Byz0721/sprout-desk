export type ThemeId = 'celadon' | 'apricot' | 'lake' | 'peach';

export type GradeLevel = '三年级' | '四年级' | '五年级' | '六年级';

export type NavTab = 'today' | 'rewards' | 'companion' | 'history' | 'parent';

export type TaskSchedule = 'daily' | 'weekday' | 'weekend' | 'weekly';

export type TaskVerifyMode = 'self' | 'parent';

export type TaskCategory = 'study' | 'habit' | 'reading' | 'sport';

export type CompanionSpeciesId =
  | 'star-owl'
  | 'obsidian-dragon'
  | 'cloud-whale'
  | 'forest-fox'
  | 'moss-turtle'
  | 'wind-lion';

export type HomeworkSubject = '语文' | '数学' | '英语' | '科学' | '其他';

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  schedule: TaskSchedule;
  weeklyTarget?: number;
  verifyMode: TaskVerifyMode;
  points: number;
  exp: number;
  active: boolean;
}

export interface CheckInEntry {
  status: 'pending' | 'approved';
  checkedAt: string;
  approvedAt?: string;
  pointsAwarded?: number;
  expAwarded?: number;
}

export interface HomeworkItem {
  id: string;
  date: string; // YYYY-MM-DD
  subject: HomeworkSubject;
  title: string;
  done: boolean;
  createdAt: string;
}

export interface RewardItem {
  id: string;
  title: string;
  description: string;
  cost: number;
  tier: 'small' | 'wish';
  icon: string;
  active: boolean;
}

export interface RedemptionRecord {
  id: string;
  rewardId: string;
  rewardTitle: string;
  tier: 'small' | 'wish';
  cost: number;
  date: string;
  requestedAt: string;
  status: 'pending' | 'fulfilled' | 'refunded';
  resolvedAt?: string;
}

export interface ActiveCompanion {
  speciesId: CompanionSpeciesId;
  nickname: string;
  exp: number;
  adoptedAt: string;
  lastPetBonusDate: string | null;
  totalPets: number;
}

export interface GraduatedCompanion {
  id: string;
  speciesId: CompanionSpeciesId;
  nickname: string;
  finalExp: number;
  adoptedAt: string;
  graduatedAt: string;
}

export interface FocusSession {
  id: string;
  date: string;
  minutes: number;
  subjectLabel: string;
  pointsEarned: number;
  expEarned: number;
  completedAt: string;
}

export interface PraiseNote {
  id: string;
  date: string;
  author: '爸爸' | '妈妈' | '家长';
  text: string;
  createdAt: string;
}

export interface LedgerEntry {
  id: string;
  date: string;
  createdAt: string;
  deltaPoints: number;
  deltaExp: number;
  reason: string;
  type: 'task' | 'focus' | 'redeem' | 'refund' | 'manual_add' | 'manual_deduct' | 'pet';
}

export interface LeaveRecord {
  reason: string;
  createdAt: string;
}

export interface EvolutionEvent {
  speciesId: CompanionSpeciesId;
  nickname: string;
  fromStage: number; // 0..2
  toStage: number; // 1..3
}

export interface DeskProfile {
  childName: string;
  grade: GradeLevel;
  deskTitle: string;
  parentPin: string;
  theme: ThemeId;
  soundEnabled: boolean;
  createdAt: string;
  lastBackupAt: string | null;
}

export interface DeskState {
  version: number;
  onboarded: boolean;
  profile: DeskProfile;
  points: number;
  totalPointsEarned: number;
  leaveCards: number;
  leaveDates: Record<string, LeaveRecord>;
  tasks: TaskItem[];
  checkIns: Record<string, Record<string, CheckInEntry>>;
  homeworks: HomeworkItem[];
  rewards: RewardItem[];
  redemptions: RedemptionRecord[];
  activeCompanion: ActiveCompanion;
  sanctuary: GraduatedCompanion[];
  focusSessions: FocusSession[];
  praiseNotes: PraiseNote[];
  ledger: LedgerEntry[];
}

export interface StateSnapshot {
  id: string;
  label: string;
  createdAt: string;
  state: DeskState;
}
