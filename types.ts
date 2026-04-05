export type BandRole = 'Vocal' | 'Guitar' | 'Bass' | 'Drum' | 'Keyboard';

export interface CharacterStats {
  performance: number;
  stamina: number;
  creativity: number;
  professionalism: number;
  ensemble: number;
}

export interface UserProfile {
  id: string;
  name: string;
  role: BandRole;
  avatar: string;
  bio: string;
  stats: CharacterStats;
  location?: string;
  isOnline?: boolean;
  isAdmin?: boolean;
  secretKey?: string;
  paintCount?: number;
  fansCount?: number;
  hasDrawnPersonal?: boolean;
  hasDrawnTeam?: boolean;
  userPaintCount?: number;
  captain_authorized?: boolean;
}

export interface TeamInfo {
  name: string;
  inviteCode: string;
  memberLimit: number;
  captainId: string;
  team_authorized?: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  deadline: string;
  reward: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  assignedTo?: string[];
  type: 'personal' | 'team';
  creatorId?: string;
  progress?: number; // For team tasks
  totalMembers?: number;
  category?: string;
}

export interface GachaState {
  lastDrawTime: number;
  personalPool: Task[];
  teamPool: Task[];
}

export interface Submission {
  id: string;
  taskId: string;
  userId: string;
  userName: string;
  content: string;
  photo?: string;
  video?: string;
  timestamp: number;
  status: 'pending' | 'passed' | 'rejected';
  comment?: string;
  category?: string;
  isQQPerson?: boolean;
  score?: number;
  paintReward?: number;
  fansGrowth?: number;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
}

export interface BandState {
  members: UserProfile[];
  team?: TeamInfo;
  backpack: {
    paintBottles: {
      red: number;
      orange: number;
      yellow: number;
      green: number;
      blue: number;
      indigo: number;
      violet: number;
      blue_gray?: number; // Added for retro feel if needed
    };
  };
  tasks: Task[];
  teamTaskPool: Task[];
  submissions: Submission[];
  messages: Message[];
  bandStats: {
    level: number;
    performances: number;
    fans: number;
  };
}

export interface TeamData {
  team: TeamInfo;
  members: UserProfile[];
  submissions: Submission[];
  lastUpdated: number;
}

export type SyncEvent = 
  | { type: 'JOIN'; profile: UserProfile }
  | { type: 'UPDATE_PROFILE'; profile: UserProfile }
  | { type: 'UPDATE_TASKS'; tasks: Task[] }
  | { type: 'UPDATE_TEAM_TASK_POOL'; teamTaskPool: Task[] }
  | { type: 'UPDATE_SUBMISSIONS'; submissions: Submission[] }
  | { type: 'UPDATE_BACKPACK'; backpack: BandState['backpack'] }
  | { type: 'ADD_MESSAGE'; message: Message }
  | { type: 'CREATE_TEAM'; team: TeamInfo }
  | { type: 'ADMIN_UPDATE_PAINT'; userId: string; paintCount: number }
  | { type: 'ADMIN_UPDATE_SUBMISSION'; submission: Submission }
  | { type: 'ADMIN_SYNC_TEAMS'; teamData: TeamData }
  | { type: 'DRAW_TEAM_CARD'; senderName: string; card: Task }
  | { type: 'RESET_DRAW_COUNT'; targetUserId: string; resetType: 'personal' | 'team' | 'both' }
  | { type: 'DELETE_TEAM'; teamId: string; teamName: string }
  | { type: 'SYNC_TEAM_INFO'; teamData: any }
  | { type: 'SYNC_STATE'; state: BandState }
  | { type: 'UPDATE_GLOBAL_DRAW_LIST'; drawnTeamList: string[] }
  | { type: 'UPDATE_GLOBAL_PVP_RECORDS'; records: any[] }
  | { type: 'UPDATE_AUTH_LOG'; log: any[] };
