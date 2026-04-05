/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  Calendar, 
  Gamepad2, 
  Users, 
  Plus, 
  Send, 
  LogOut, 
  Share2, 
  CheckCircle2, 
  Circle, 
  MessageSquare,
  ChevronRight,
  Info,
  Download,
  Shield,
  Edit3,
  Trash2,
  FileText,
  Check,
  X,
  Clock,
  Crown,
  MapPin,
  LayoutDashboard,
  Coins,
  RefreshCw,
  Sparkles,
  AlertCircle,
  BookOpen
} from 'lucide-react';
import html2canvas from 'html2canvas';
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  ResponsiveContainer 
} from 'recharts';
import { useSync } from './hooks/useSync';
import { safeSetItem, safeGetItem, safeRemoveItem } from './utils/storage';
import { compressImage } from './utils/image';
import { UserProfile, BandRole, CharacterStats, Task, Message, BandState, Submission, TeamInfo, SyncEvent } from './types';
import { translations, Language } from './i18n';
import { QnAPanel } from './components/QnAPanel';

import { TaskDrawSection } from './components/TaskDrawSection';
import BandDirectory from './components/BandDirectory';
import TeamDrawPage from './components/TeamDrawPage';

// --- Components ---

const DyeingPermitCard = ({ color, t, onClose }: { color: string, t: any, onClose: () => void }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleSave = async () => {
    if (cardRef.current) {
      const canvas = await html2canvas(cardRef.current);
      const link = document.createElement('a');
      link.download = `dyeing-permit-${color}.png`;
      link.href = canvas.toDataURL();
      link.click();
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div 
        className="relative bg-white p-8 rounded-2xl shadow-2xl max-w-xs w-full space-y-6 overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Decorative elements */}
        <div 
          className="absolute top-0 left-0 w-full h-2" 
          style={{ backgroundColor: color }}
        />
        
        <div ref={cardRef} className="bg-white p-6 space-y-4 border-2 border-dashed border-gray-200 rounded-xl">
          <div className="flex justify-between items-start">
            <h3 className="text-xl font-bold text-gray-900 uppercase tracking-tighter">{t.dyeingPermit}</h3>
            <div className="w-8 h-8 rounded-full" style={{ backgroundColor: color }} />
          </div>
          
          <div className="space-y-2">
            <div className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">PERMIT ID</div>
            <div className="text-sm font-mono text-gray-900">#DP-{Math.random().toString(36).substr(2, 9).toUpperCase()}</div>
          </div>
          
          <div className="space-y-2">
            <div className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">ISSUED DATE</div>
            <div className="text-sm font-mono text-gray-900">{new Date().toLocaleDateString()}</div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
              <Info size={20} className="text-gray-400" />
            </div>
            <p className="text-[10px] text-gray-500 leading-tight">
              This permit allows the holder to perform one professional dyeing session using the specified color pigment.
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <button 
            onClick={handleSave}
            className="flex-1 py-3 bg-ink text-bg rounded-xl font-mono text-xs flex items-center justify-center gap-2 hover:opacity-90"
          >
            <Download size={14} /> {t.saveToLocal}
          </button>
          <button 
            onClick={onClose}
            className="px-4 py-3 bg-gray-100 text-gray-500 rounded-xl font-mono text-xs hover:bg-gray-200"
          >
            {t.close}
          </button>
        </div>
      </div>
    </motion.div>
  );
};

const IntroScreen = ({ onStart, t }: { onStart: () => void, t: any }) => (
  <div className="fixed inset-0 bg-bg flex flex-col items-center justify-center z-50">
    <motion.h1 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 2 }}
      className="font-cursive text-6xl md:text-8xl text-ink animate-blink mb-12"
    >
      Grey Noise
    </motion.h1>
    <motion.button
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1, duration: 1 }}
      onClick={onStart}
      className="btn-borderless font-cursive text-4xl text-ink"
    >
      {t.start}
    </motion.button>
  </div>
);

const InvitationCode = ({ onSuccess, t }: { onSuccess: () => void, t: any }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code === '0911') {
      onSuccess();
    } else {
      setError(true);
      setTimeout(() => setError(false), 1000);
    }
  };

  return (
    <div className="fixed inset-0 bg-bg flex items-center justify-center z-50 p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass p-8 rounded-3xl w-full max-w-md space-y-8"
      >
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold tracking-tighter">{t.globalInviteCode}</h2>
          <p className="text-xs font-mono opacity-50 uppercase tracking-widest">{t.authWelcome}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <input 
              type="password" 
              value={code}
              onChange={e => setCode(e.target.value)}
              placeholder="••••"
              className={`w-full bg-white/5 border ${error ? 'border-red-500' : 'border-white/10'} rounded-2xl px-6 py-4 text-center text-2xl font-mono tracking-[1em] focus:outline-none focus:border-ink/30 transition-all`}
              autoFocus
            />
            {error && <p className="text-center text-red-500 text-[10px] font-mono uppercase tracking-widest">{t.invalidCode}</p>}
          </div>
          <button 
            type="submit"
            className="w-full py-4 bg-ink text-bg rounded-2xl font-mono font-bold hover:opacity-90 transition-all"
          >
            {t.start}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

const LoginRegister = ({ onLogin, onRegister, t }: { onLogin: (key: string) => Promise<void>, onRegister: () => void, t: any }) => {
  const [key, setKey] = useState('');
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'login' | 'select'>('select');

  const handleKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    // 过滤全角字符并转为半角，移除空格，仅保留数字
    const filteredValue = rawValue
      .replace(/[\uff00-\uffff]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
      .replace(/\s/g, '')
      .replace(/\D/g, '')
      .slice(0, 6);
    setKey(filteredValue);
    setError(false);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (key.length === 6) {
      setLoading(true);
      try {
        await onLogin(key);
      } catch (err: any) {
        setError(true);
        setTimeout(() => setError(false), 2000);
      } finally {
        setLoading(false);
      }
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 bg-bg flex items-center justify-center z-50 p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass p-8 rounded-3xl w-full max-w-md space-y-8"
      >
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold tracking-tighter">{t.loginTitle}</h2>
          <p className="text-xs font-mono opacity-50 uppercase tracking-widest">{t.authWelcome}</p>
        </div>

        {mode === 'select' ? (
          <div className="space-y-4">
            <button 
              onClick={onRegister}
              className="w-full py-6 bg-white/5 border border-white/10 rounded-2xl font-mono font-bold hover:bg-white/10 transition-all flex flex-col items-center gap-2"
            >
              <Plus size={24} />
              <span className="text-xs uppercase tracking-widest">{t.register}</span>
            </button>
            <button 
              onClick={() => setMode('login')}
              className="w-full py-6 bg-ink text-bg rounded-2xl font-mono font-bold hover:opacity-90 transition-all flex flex-col items-center gap-2"
            >
              <Shield size={24} />
              <span className="text-xs uppercase tracking-widest">{t.login}</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <input 
                type="text" 
                maxLength={6}
                value={key}
                onChange={handleKeyChange}
                placeholder="000000"
                disabled={loading}
                className={`w-full bg-white/5 border ${error ? 'border-orange-500' : 'border-white/10'} rounded-2xl px-6 py-4 text-center text-2xl font-mono tracking-[0.5em] focus:outline-none focus:border-ink/30 transition-all ${loading ? 'opacity-50' : ''}`}
                autoFocus
              />
              {error && <p className="text-center text-orange-500 text-[10px] font-mono uppercase tracking-widest">{key.length < 6 ? '请输入6位数字秘钥' : '秘钥不正确'}</p>}
            </div>
            <div className="flex gap-3">
              <button 
                type="button"
                onClick={() => setMode('select')}
                disabled={loading}
                className="flex-1 py-4 bg-white/5 border border-white/10 rounded-2xl font-mono font-bold hover:bg-white/10 transition-all disabled:opacity-50"
              >
                {t.close}
              </button>
              <button 
                type="submit"
                disabled={loading}
                className="flex-[2] py-4 bg-ink text-bg rounded-2xl font-mono font-bold hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-bg/30 border-t-bg rounded-full animate-spin" />
                    <span className="text-[10px] uppercase tracking-widest opacity-70">Loading...</span>
                  </>
                ) : (
                  t.login
                )}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
};

const ProfileSetup = ({ onComplete, t }: { onComplete: (profile: UserProfile) => void, t: any }) => {
  const [name, setName] = useState('');
  const [role, setRole] = useState<BandRole>('Vocal');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState('https://picsum.photos/seed/band/200');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // New state for manual stats
  const [stats, setStats] = useState<CharacterStats>({
    performance: 12,
    stamina: 12,
    creativity: 12,
    professionalism: 12,
    ensemble: 12,
  });

  const roles: BandRole[] = ['Vocal', 'Guitar', 'Bass', 'Drum', 'Keyboard'];
  const statKeys: (keyof CharacterStats)[] = ['performance', 'stamina', 'creativity', 'professionalism', 'ensemble'];
  
  const totalPoints = Object.values(stats).reduce((a, b) => (a as number) + (b as number), 0) as number;
  const MAX_PER_STAT = 20;
  const MAX_TOTAL = 60;

  const handleStatChange = (key: keyof CharacterStats, value: number) => {
    const newValue = Math.max(0, Math.min(MAX_PER_STAT, value));
    setStats(prev => ({ ...prev, [key]: newValue }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (totalPoints > MAX_TOTAL) {
      alert(`${t.overCapacity}！${t.total}：${totalPoints}`);
      return;
    }
    onComplete({
      id: Math.random().toString(36).substr(2, 9),
      name,
      role,
      bio,
      avatar,
      stats,
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 bg-bg flex flex-col items-center justify-center z-30 p-6 overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg glass p-8 rounded-2xl space-y-6 my-auto"
      >
        <h2 className="text-3xl font-cursive text-center">{t.profileTitle}</h2>
        
        <div className="flex flex-col items-center space-y-2">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />
          <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            <img src={avatar} className="w-20 h-20 rounded-full object-cover border-2 border-ink/20" alt="Avatar" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
              <Plus className="text-white" />
            </div>
          </div>
          <p className="text-[10px] opacity-50 font-mono uppercase">{t.changeAvatar}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-mono opacity-50">{t.nickname}</label>
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 p-2 rounded-lg text-sm focus:outline-none focus:border-ink/50"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-mono opacity-50">{t.role}</label>
              <select 
                value={role} 
                onChange={(e) => setRole(e.target.value as BandRole)}
                className="w-full bg-white/5 border border-white/10 p-2 rounded-lg text-sm focus:outline-none focus:border-ink/50"
              >
                {roles.map(r => <option key={r} value={r} className="bg-bg">{r}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-3 glass p-4 rounded-xl border-white/5">
            <div className="flex justify-between items-center mb-2">
              <label className="text-[10px] font-mono opacity-50 tracking-widest">{t.abilityPoints}</label>
              <span className={`text-xs font-mono ${totalPoints > MAX_TOTAL ? 'text-red-500' : 'text-ink/70'}`}>
                {t.total}: {totalPoints} / {MAX_TOTAL}
              </span>
            </div>
            <div className="space-y-3">
              {statKeys.map(key => (
                <div key={key} className="space-y-1">
                  <div className="flex justify-between text-[10px] font-mono uppercase opacity-70">
                    <span>{t.stats[key]}</span>
                    <span>{stats[key]} / {MAX_PER_STAT}</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max={MAX_PER_STAT} 
                    value={stats[key]} 
                    onChange={(e) => handleStatChange(key, parseInt(e.target.value))}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-ink"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-mono opacity-50">{t.bio}</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full bg-white/5 border border-white/10 p-2 rounded-lg text-sm focus:outline-none focus:border-ink/50 h-16 resize-none"
            />
          </div>

          <button 
            type="submit" 
            disabled={totalPoints > MAX_TOTAL}
            className={`w-full py-3 rounded-lg font-mono font-bold transition-all ${totalPoints > MAX_TOTAL ? 'bg-white/5 text-white/20 cursor-not-allowed' : 'bg-ink text-bg hover:opacity-90'}`}
          >
            {totalPoints > MAX_TOTAL ? t.overCapacity : t.joinBand}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

// --- Main App ---

const TASK_CATEGORIES = [
  { label: '黑白漫画 - 勾线', baseScore: 15 },
  { label: '黑白漫画 - 纯黑白', baseScore: 10 },
  { label: '黑白漫画 - 网点', baseScore: 20 },
  { label: '彩色漫画 - 勾线', baseScore: 20 },
  { label: '彩色漫画 - 二分', baseScore: 25 },
  { label: '彩色漫画 - 全彩', baseScore: 30 },
  { label: '手书动画', baseScore: 40 },
  { label: '彩插 - 铺色', baseScore: 15 },
  { label: '彩插 - 二分', baseScore: 20 },
  { label: '彩插 - 全彩', baseScore: 30 },
  { label: '黑白插 - 勾线', baseScore: 10 },
  { label: '黑白插 - 纯黑白', baseScore: 8 },
  { label: '黑白插 - 网点', baseScore: 15 },
  { label: '无背景单图 - 勾线', baseScore: 8 },
  { label: '无背景单图 - 铺色', baseScore: 10 },
  { label: '无背景单图 - 二分', baseScore: 15 },
  { label: '无背景单图 - 全彩', baseScore: 20 },
  { label: '大头 - 勾线', baseScore: 5 },
  { label: '大头 - 二分', baseScore: 8 },
  { label: '大头 - 彩色', baseScore: 12 },
  { label: 'QQ 人形式', baseScore: 0, isQQ: true },
];

export default function App() {
  const [language, setLanguage] = useState<Language>('zh');
  const t = translations[language];

  const [step, setStep] = useState<'intro' | 'code' | 'auth' | 'setup' | 'main'>(() => {
    const isLogin = safeGetItem('isLogin') === 'true';
    const saved = safeGetItem('grey_noise_profile');
    if (isLogin && saved) return 'main';
    return 'intro';
  });
  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => {
    const saved = safeGetItem('grey_noise_profile');
    if (saved) {
        try {
            const profile = JSON.parse(saved);
            const paintKey = profile.secretKey ? `userPaintCount_${profile.secretKey}` : `userPaintCount_${profile.id}`;
            const paintCount = parseInt(safeGetItem(paintKey) || '0');
            return { ...profile, userPaintCount: paintCount };
        } catch (e) {
            return null;
        }
    }
    return null;
  });
  const [activeTab, setActiveTab] = useState(0);
  const [backpackTab, setBackpackTab] = useState<'items' | 'cards'>('items');
  const [dyedCards, setDyedCards] = useState<{name: string, count: number}[]>(() => {
    const saved = safeGetItem('dyed_cards');
    return saved ? JSON.parse(saved) : [];
  });
  const [backpackTheme, setBackpackTheme] = useState<'color' | 'bw'>('color');
  const [showCreateTeamModal, setShowCreateTeamModal] = useState(false);
  const [showJoinTeamModal, setShowJoinTeamModal] = useState(false);
  const [showTeammateId, setShowTeammateId] = useState<string | null>(null);
  const [showPermitColor, setShowPermitColor] = useState<string | null>(null);
  const [allTeamsList, setAllTeamsList] = useState<any[]>(() => {
    try {
      const saved = safeGetItem('allTeamsList');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [issuanceRecords, setIssuanceRecords] = useState<any[]>(() => {
    try {
      const saved = safeGetItem('issuanceRecords');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [expandedTeamId, setExpandedTeamId] = useState<string | null>(null);
  const shownRewardIds = useRef<Set<string>>(new Set());
  const mainFileInputRef = useRef<HTMLInputElement>(null);
  const [showAdminCodeModal, setShowAdminCodeModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState<{ mode: 'create' | 'edit', task?: Task } | null>(null);
  const [showSubmitModal, setShowSubmitModal] = useState<Task | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [submitPhoto, setSubmitPhoto] = useState<string | null>(null);
  const [submitVideo, setSubmitVideo] = useState<{data: string, duration: number} | null>(null);
  const [showJudgeModal, setShowJudgeModal] = useState<Submission | null>(null);
  const [showTeamDetailsModal, setShowTeamDetailsModal] = useState<any | null>(null);
  const [adminResetRecords, setAdminResetRecords] = useState<any[]>([]);
  const [adminAuthorizationLog, setAdminAuthorizationLog] = useState<any[]>(() => {
    try {
      const saved = safeGetItem('admin_authorization_log');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [globalPvpDrawRecords, setGlobalPvpDrawRecords] = useState<any[]>(() => {
    try {
      const saved = safeGetItem('global_pvp_draw_records');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [drawnTeamList, setDrawnTeamList] = useState<string[]>(() => {
    try {
      const saved = safeGetItem('drawn_team_list');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [resettingId, setResettingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2000);
  };

  const [adminCode, setAdminCode] = useState('');
  const [adminCodeError, setAdminCodeError] = useState(false);
  const [teamForm, setTeamForm] = useState({ name: '', limit: 5 });
  const [inviteCodeInput, setInviteCodeInput] = useState('');
  const [lastDrawEvent, setLastDrawEvent] = useState<SyncEvent | null>(null);

  // Get captain's invite code from local storage to use as custom Peer ID
  const savedTeam = JSON.parse(safeGetItem('grey_noise_team') || 'null');
  const isCaptain = savedTeam?.captainId === userProfile?.id;
  const customPeerId = isCaptain ? savedTeam?.inviteCode : undefined;

  const { 
    state, 
    peerId, 
    joinRoom, 
    updateTasks, 
    updateTeamTaskPool,
    updateSubmissions,
    updateBackpack, 
    addMessage, 
    updateProfile,
    createTeam,
    adminUpdatePaint,
    adminUpdateSubmission,
    adminSyncTeams,
    drawTeamCard,
    resetDrawCount,
    deleteTeam,
    updateGlobalDrawList,
    updateGlobalPvpRecords,
    updateAuthLog,
  } = useSync(userProfile, customPeerId, savedTeam, (event) => {
    if (event.type === 'DRAW_TEAM_CARD' || event.type === 'RESET_DRAW_COUNT') {
      setLastDrawEvent(event);
    }
    if (event.type === 'UPDATE_GLOBAL_DRAW_LIST') {
      setDrawnTeamList(event.drawnTeamList);
    }
    if (event.type === 'UPDATE_GLOBAL_PVP_RECORDS') {
      setGlobalPvpDrawRecords(event.records);
    }
    if (event.type === 'UPDATE_AUTH_LOG') {
      setAdminAuthorizationLog(event.log);
    }
    if (event.type === 'DELETE_TEAM') {
      // Update allTeamsList for everyone
      setAllTeamsList(prev => {
        const updated = prev.filter(t => t.id !== event.teamId);
        safeSetItem('allTeamsList', JSON.stringify(updated));
        return updated;
      });

      if (state.team?.inviteCode === event.teamId) {
        safeRemoveItem('grey_noise_team');
        safeRemoveItem('grey_noise_tasks');
        safeRemoveItem('grey_noise_submissions');
        safeRemoveItem('grey_noise_messages');
        alert(`你所在的[${event.teamName}]已被管理员解散`);
        // The useSync hook will update the state automatically
      }
    }
    if (event.type === 'SYNC_TEAM_INFO') {
      // Update allTeamsList when receiving info from others
      setAllTeamsList(prev => {
        const index = prev.findIndex(t => t.id === event.teamData.id);
        
        // Check if data is actually different to avoid unnecessary re-renders
        if (index >= 0) {
          const current = prev[index];
          // Compare without lastUpdated if possible, or just compare the whole thing
          // For simplicity, let's compare members and submissions count/ids
          if (JSON.stringify(current.members) === JSON.stringify(event.teamData.members) &&
              JSON.stringify(current.submissions) === JSON.stringify(event.teamData.submissions) &&
              current.name === event.teamData.name) {
            return prev;
          }
        }

        let updated;
        if (index >= 0) {
          updated = [...prev];
          updated[index] = event.teamData;
        } else {
          updated = [...prev, event.teamData];
        }
        safeSetItem('allTeamsList', JSON.stringify(updated));
        return updated;
      });
    }
    if (event.type === 'UPDATE_PROFILE' && event.profile.id === userProfile?.id) {
      setUserProfile(event.profile);
      safeSetItem('grey_noise_profile', JSON.stringify(event.profile));
    }
    if (event.type === 'ADMIN_UPDATE_PAINT' && event.userId === userProfile?.id) {
      const newCount = event.paintCount;
      setUserProfile(prev => {
        if (!prev) return null;
        const updated = { ...prev, userPaintCount: newCount };
        safeSetItem('grey_noise_profile', JSON.stringify(updated));
        if (prev.secretKey) {
          safeSetItem(`userPaintCount_${prev.secretKey}`, newCount.toString());
        }
        return updated;
      });
    }
    if (event.type === 'ADMIN_UPDATE_SUBMISSION') {
      // Update local submissions if they are mine
      const updatedSubmissions = state.submissions.map(s => 
        // @ts-ignore
        s.id === event.submission.id ? event.submission : s
      );
      updateSubmissions(updatedSubmissions);
    }
  });

  const handleUpdateProfile = (profile: UserProfile) => {
    setUserProfile(profile);
    updateProfile(profile);
    safeSetItem('grey_noise_profile', JSON.stringify(profile));
  };

  useEffect(() => {
    const handleUpdate = () => {
      const saved = safeGetItem('allTeamsList');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) setAllTeamsList(parsed);
        } catch (e) {
          console.error('Failed to parse allTeamsList', e);
        }
      }
    };
    window.addEventListener('teamsListUpdated', handleUpdate);
    return () => window.removeEventListener('teamsListUpdated', handleUpdate);
  }, []);

  // Get location on mount and update periodically
  useEffect(() => {
    if (!userProfile) return;

    const updateLocation = () => {
      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition((position) => {
          const { latitude, longitude } = position.coords;
          // Mock a vague region name for privacy (e.g., "Beijing Chaoyang District" style)
          // Since we don't have a reverse geocoding API, we'll use a mock format.
          const mockRegion = `Sector (${latitude.toFixed(1)}, ${longitude.toFixed(1)})`;
          
          if (userProfile.location !== mockRegion) {
            const updatedProfile = { ...userProfile, location: mockRegion, isOnline: true };
            setUserProfile(updatedProfile);
            updateProfile(updatedProfile);
            safeSetItem('grey_noise_profile', JSON.stringify(updatedProfile));
          }
        }, (error) => {
          console.error("Geolocation error:", error);
          if (!userProfile.location) {
            const updatedProfile = { ...userProfile, location: 'Unknown', isOnline: true };
            setUserProfile(updatedProfile);
            updateProfile(updatedProfile);
            safeSetItem('grey_noise_profile', JSON.stringify(updatedProfile));
          }
        });
      }
    };

    updateLocation();
    const interval = setInterval(updateLocation, 60000); // Update every minute
    return () => clearInterval(interval);
  }, [userProfile?.id]);

  const generateInviteCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  const handleCreateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;

    const inviteCode = generateInviteCode();
    const newTeam: TeamInfo = {
      name: teamForm.name,
      memberLimit: teamForm.limit,
      inviteCode: inviteCode,
      captainId: userProfile.id,
    };

    createTeam(newTeam);
    setShowCreateTeamModal(false);
    
    // Store team info locally
    safeSetItem('grey_noise_team', JSON.stringify(newTeam));

    // We still need to reload to re-initialize Peer with the new inviteCode as custom ID
    // This is because PeerJS ID is set at initialization.
    window.location.reload();
  };

  const handleJoinTeam = () => {
    if (!inviteCodeInput.trim()) return;
    
    // In this P2P setup, joining means connecting to the room/peer with that invite code
    joinRoom(inviteCodeInput.trim());
    
    // Save team info locally (minimal info until synced)
    const joinedTeam: TeamInfo = {
      name: 'Joining...',
      inviteCode: inviteCodeInput.trim(),
      memberLimit: 5,
      captainId: ''
    };
    safeSetItem('grey_noise_team', JSON.stringify(joinedTeam));
    
    setShowJoinTeamModal(false);
    setInviteCodeInput('');
  };

  const handleSyncToTasks = (card: Task) => {
    const newTask = { ...card, category: '抽卡任务' };
    const newTasks = [...state.tasks, newTask];
    updateTasks(newTasks);
  };

  useEffect(() => {
    const initApp = async () => {
      const saved = safeGetItem('grey_noise_profile');
      const isLogin = safeGetItem('isLogin') === 'true';
      const loginKey = safeGetItem('loginKey');
      const authPassed = safeGetItem('grey_noise_auth_passed') === 'true';
      
      if (saved) {
        try {
          const profile = JSON.parse(saved);
          const loginKey = safeGetItem('loginKey') || profile.secretKey;
          
          // 数据校验
          if (!profile.name || !profile.role || !profile.id || profile.secretKey !== loginKey) {
            throw new Error('账号数据异常');
          }
          
          // Load paint count from its specific key
          const paintKey = profile.secretKey ? `userPaintCount_${profile.secretKey}` : `userPaintCount_${profile.id}`;
          const paintCount = parseInt(safeGetItem(paintKey) || '0');
          
          safeSetItem('isLogin', 'true');
          safeSetItem('loginKey', loginKey);
          
          setUserProfile({ ...profile, userPaintCount: paintCount });
          setStep('main');
        } catch (e) {
          console.error(e);
          // Only alert if it's a real error, not just missing login
          if (safeGetItem('isLogin') === 'true') {
            alert('账号数据异常，请重新注册或联系管理员');
          }
          safeRemoveItem('grey_noise_profile');
          safeRemoveItem('isLogin');
          safeRemoveItem('loginKey');
          setStep('auth');
        }
      } else if (authPassed) {
        setStep('intro');
      }
    };
    
    initApp();
  }, []);

  const handleStart = () => {
    setStep('code');
  };
  
  const handleCodeSuccess = () => {
    safeSetItem('grey_noise_auth_passed', 'true');
    setStep('auth');
  };
  
  const handleLogin = async (key: string) => {
    // Simulate loading
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const vault = JSON.parse(safeGetItem('grey_noise_vault') || '{}');
    const userData = vault[key];
    
    if (userData) {
      const profile = userData.profile;
      const paintKey = key ? `userPaintCount_${key}` : `userPaintCount_${profile.id}`;
      const paintCount = parseInt(safeGetItem(paintKey) || '0');
      const updatedProfile = { ...profile, userPaintCount: paintCount };
      
      setUserProfile(updatedProfile);
      safeSetItem('grey_noise_profile', JSON.stringify(updatedProfile));
      safeSetItem('isLogin', 'true');
      safeSetItem('loginKey', key);
      if (userData.team) {
        safeSetItem('grey_noise_team', JSON.stringify(userData.team));
      }
      setStep('main');
    } else {
      throw new Error('秘钥不存在');
    }
  };

  const handleRegister = () => setStep('setup');

  const handleSetupComplete = (profile: UserProfile) => {
    // Generate 6-digit secret key
    const secretKey = Math.floor(100000 + Math.random() * 900000).toString();
    const paintKey = `userPaintCount_${profile.id}`;
    const paintCount = parseInt(safeGetItem(paintKey) || '0');
    const profileWithKey = { ...profile, secretKey, userPaintCount: paintCount };
    
    setUserProfile(profileWithKey);
    safeSetItem('grey_noise_profile', JSON.stringify(profileWithKey));
    
    // Save to vault
    const vault = JSON.parse(safeGetItem('grey_noise_vault') || '{}');
    vault[secretKey] = { profile: profileWithKey };
    safeSetItem('grey_noise_vault', JSON.stringify(vault));
    
    safeSetItem('isLogin', 'true');
    safeSetItem('loginKey', secretKey);
    
    setStep('main');
  };

  const handleLogout = () => {
    safeRemoveItem('grey_noise_profile');
    safeRemoveItem('grey_noise_team');
    safeRemoveItem('isLogin');
    safeRemoveItem('loginKey');
    // Keep authPassed so they don't have to enter 0911 again
    setUserProfile(null);
    setStep('auth');
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && userProfile) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const compressed = await compressImage(reader.result as string, 400, 0.7);
        const updatedProfile = { ...userProfile, avatar: compressed };
        setUserProfile(updatedProfile);
        updateProfile(updatedProfile);
        safeSetItem('grey_noise_profile', JSON.stringify(updatedProfile));
      };
      reader.readAsDataURL(file);
    }
  };

  // Keep vault in sync with profile and team changes
  useEffect(() => {
    if (userProfile?.secretKey) {
      const vault = JSON.parse(safeGetItem('grey_noise_vault') || '{}');
      const currentData = vault[userProfile.secretKey] || {};
      
      const newData = {
        ...currentData,
        profile: userProfile,
        team: state.team
      };
      
      vault[userProfile.secretKey] = newData;
      safeSetItem('grey_noise_vault', JSON.stringify(vault));
    }
  }, [userProfile, state.team]);

  const handleAdminAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminCode === '0225') {
      const updatedProfile = { ...userProfile!, isAdmin: true };
      setUserProfile(updatedProfile);
      updateProfile(updatedProfile);
      safeSetItem('grey_noise_profile', JSON.stringify(updatedProfile));
      
      setShowAdminCodeModal(false);
      setAdminCode('');
    } else {
      setAdminCodeError(true);
      setTimeout(() => setAdminCodeError(false), 1000);
    }
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    
    const newTask: Task = {
      id: showTaskModal?.mode === 'edit' ? showTaskModal.task!.id : Math.random().toString(36).substr(2, 9),
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      deadline: formData.get('deadline') as string,
      reward: formData.get('reward') as string,
      completed: showTaskModal?.mode === 'edit' ? showTaskModal.task!.completed : false,
      priority: 'medium',
      type: 'personal',
    };

    let newTasks;
    if (showTaskModal?.mode === 'edit') {
      newTasks = state.tasks.map(t => t.id === newTask.id ? newTask : t);
    } else {
      newTasks = [...state.tasks, newTask];
    }

    updateTasks(newTasks);
    setShowTaskModal(null);
  };

  const handleDeleteTask = (taskId: string) => {
    const newTasks = state.tasks.filter(t => t.id !== taskId);
    updateTasks(newTasks);
  };

  const handleSubmitTask = async (content: string, photo?: string | null, video?: string | null, category?: string) => {
    if (!showSubmitModal || !userProfile || !category) return;
    
    const cat = TASK_CATEGORIES.find(c => c.label === category);
    
    let compressedPhoto = photo;
    if (photo && photo.startsWith('data:image')) {
      compressedPhoto = await compressImage(photo, 1000, 0.7);
    }

    const newSubmission: Submission = {
      id: Math.random().toString(36).substr(2, 9),
      taskId: showSubmitModal.id,
      userId: userProfile.id,
      userName: userProfile.name,
      content: content,
      photo: compressedPhoto || undefined,
      video: video || undefined,
      timestamp: Date.now(),
      status: 'pending',
      category: category,
      isQQPerson: cat?.isQQ || false,
    };

    const newSubmissions = [...state.submissions, newSubmission];
    updateSubmissions(newSubmissions);
    setShowSubmitModal(null);
    setSelectedCategory('');
  };

  const handleJudgeTask = (status: 'passed' | 'rejected', comment: string, score?: number) => {
    if (!showJudgeModal) return;
    
    let paintReward = 0;
    let fansGrowth = 0;
    
    if (status === 'passed' && score !== undefined) {
      // 计算颜料
      if (score >= 10 && score < 20) paintReward = Math.floor(Math.random() * 3) + 1;
      else if (score >= 20 && score < 30) paintReward = Math.floor(Math.random() * 3) + 4;
      else if (score >= 30 && score < 40) paintReward = Math.floor(Math.random() * 4) + 7;
      else if (score >= 40) {
        const level = Math.floor((score - 30) / 10);
        paintReward = Math.floor(Math.random() * (4 + level * 4)) + (7 + level * 3);
      }
      
      // 计算粉丝
      fansGrowth = Math.floor(score / 10) * 100;
      
      // 更新用户数据
      const user = state.members.find(m => m.id === showJudgeModal.userId);
      if (user) {
        const updatedUser = {
          ...user,
          paintCount: (user.paintCount || 0) + paintReward,
          fansCount: (user.fansCount || 0) + fansGrowth
        };
        updateProfile(updatedUser);
      }
    }
    
    const newSubmissions = state.submissions.map(s => 
      s.id === showJudgeModal.id ? { ...s, status, comment, score, paintReward, fansGrowth } : s
    );
    
    updateSubmissions(newSubmissions);

    // If passed, mark task as completed and award reward
    if (status === 'passed') {
      const task = state.tasks.find(t => t.id === showJudgeModal.taskId);
      if (task) {
        const newTasks = state.tasks.map(t => 
          t.id === showJudgeModal.taskId ? { ...t, completed: true } : t
        );
        updateTasks(newTasks);

        // Award paint to team backpack
        const newBackpack = { ...state.backpack };
        const colorKey = paintColors[Math.floor(Math.random() * paintColors.length)].key;
        // @ts-ignore
        if (newBackpack.paintBottles[colorKey] < 20) {
          // @ts-ignore
          newBackpack.paintBottles[colorKey] += 1;
          updateBackpack(newBackpack);
          
          // Show card for the admin as confirmation
          setShowPermitColor(paintColors.find(c => c.key === colorKey)?.color || '#ffffff');
        }

        // Special logic for team draw tasks: award 1 paint to every member
        if (task.category === '抽卡任务' && task.type === 'team') {
          state.members.forEach(member => {
            adminUpdatePaint(member.id, (member.userPaintCount || 0) + 1);
          });
          // Also for the current user if they are the one being judged (though usually admin judges others)
          if (userProfile && userProfile.id === showJudgeModal.userId) {
            // This is already handled by the general individual reward logic above
          } else {
            // Award to the person who submitted if they are not in state.members (e.g. captain)
            // Actually state.members includes everyone except the current user usually? 
            // In useSync, members are other peers.
          }
        }
      }
    }

    setShowJudgeModal(null);
  };

  // Effect to show reward card to player when their submission is passed
  useEffect(() => {
    if (!userProfile) return;
    
    const myPassedSubmissions = state.submissions.filter(
      s => s.userId === userProfile.id && s.status === 'passed'
    );
    
    myPassedSubmissions.forEach(sub => {
      if (!shownRewardIds.current.has(sub.id)) {
        // Only show if it was passed recently (to avoid showing old ones on login)
        // Or if it's a new state update and we haven't seen it yet.
        // For simplicity, we'll just show it once per session if it's passed.
        setShowPermitColor(paintColors[Math.floor(Math.random() * paintColors.length)].color);
        shownRewardIds.current.add(sub.id);
      }
    });
  }, [state.submissions, userProfile]);

  // Sync userProfile with state.members (especially for paint count)
  useEffect(() => {
    if (userProfile) {
      const me = state.members.find(m => m.id === userProfile.id);
      if (me && me.userPaintCount !== userProfile.userPaintCount) {
        const updatedProfile = { ...userProfile, userPaintCount: me.userPaintCount };
        setUserProfile(updatedProfile);
        safeSetItem('grey_noise_profile', JSON.stringify(updatedProfile));
        
        // Save to secret key based storage as requested
        if (userProfile.secretKey) {
          safeSetItem(`userPaintCount_${userProfile.secretKey}`, (me.userPaintCount || 0).toString());
        }
      }
    }
  }, [state.members, userProfile]);

  // Admin aggregation logic
  useEffect(() => {
    if (!userProfile?.isAdmin) return;

    // Load existing teams from localStorage
    let storedTeams: any[] = [];
    try {
      const parsed = JSON.parse(safeGetItem('allTeamsList') || '[]');
      storedTeams = Array.isArray(parsed) ? parsed : [];
    } catch {
      storedTeams = [];
    }
    
    // Update with current team if exists
    if (state.team) {
      const currentTeamData = {
        id: state.team.inviteCode,
        name: state.team.name,
        captainId: state.team.captainId,
        captainName: state.members.find(m => m.id === state.team?.captainId)?.name || userProfile.name,
        memberCount: state.members.length + 1,
        pendingCount: state.submissions.filter(s => s.status === 'pending').length,
        submissions: state.submissions,
        members: [userProfile, ...state.members]
      };

      const teamIndex = storedTeams.findIndex((t: any) => t.id === state.team?.inviteCode);
      if (teamIndex > -1) {
        storedTeams[teamIndex] = currentTeamData;
      } else {
        storedTeams.push(currentTeamData);
      }
      safeSetItem('allTeamsList', JSON.stringify(storedTeams));
      setAllTeamsList(storedTeams);
    } else {
      setAllTeamsList(storedTeams);
    }

    // Load issuance records
    let storedRecords: any[] = [];
    try {
      const parsed = JSON.parse(safeGetItem('issuanceRecords') || '[]');
      storedRecords = Array.isArray(parsed) ? parsed : [];
    } catch {
      storedRecords = [];
    }
    setIssuanceRecords(storedRecords);

    // Load reset records
    let storedResetRecords: any[] = [];
    try {
      const parsed = JSON.parse(safeGetItem('admin_reset_records') || '[]');
      storedResetRecords = Array.isArray(parsed) ? parsed : [];
    } catch {
      storedResetRecords = [];
    }
    setAdminResetRecords(storedResetRecords);
  }, [state.team, state.submissions, state.members, userProfile]);

  const handleAdminJudge = (teamId: string, submissionId: string, status: 'passed' | 'rejected' | 'pending', comment: string) => {
    const updatedTeams = allTeamsList.map(team => {
      if (team.id === teamId) {
        const updatedSubmissions = team.submissions.map((s: Submission) => 
          s.id === submissionId ? { ...s, status, comment } : s
        );
        
        // If this is the current team, also update the live state
        if (state.team?.inviteCode === teamId) {
          updateSubmissions(updatedSubmissions);
        }

        return { ...team, submissions: updatedSubmissions, pendingCount: updatedSubmissions.filter((s: any) => s.status === 'pending').length };
      }
      return team;
    });

    setAllTeamsList(updatedTeams);
    safeSetItem('allTeamsList', JSON.stringify(updatedTeams));
  };

  const handleIssuePaint = (teamId: string, userId: string, userName: string, amountOverride?: string) => {
    const amount = parseInt(amountOverride || '0');
    if (isNaN(amount) || amount <= 0 || amount > 999) return;

    // Find the player to get their current paint count
    const team = allTeamsList.find(t => t.id === teamId);
    const player = team?.members?.find((m: any) => m.id === userId);
    const currentCount = player?.userPaintCount || 0;
    const newCount = currentCount + amount;

    // Sync via WebRTC if the player is in the current team
    const member = state.members.find(m => m.id === userId);
    if (member || userProfile?.id === userId) {
      adminUpdatePaint(userId, newCount);
    }

    // Update the aggregated list
    const updatedTeams = allTeamsList.map(t => {
      if (t.id === teamId) {
        const updatedMembers = t.members.map((m: any) => 
          m.id === userId ? { ...m, userPaintCount: newCount } : m
        );
        return { ...t, members: updatedMembers };
      }
      return t;
    });
    setAllTeamsList(updatedTeams);
    safeSetItem('allTeamsList', JSON.stringify(updatedTeams));

    // Record issuance
    const newRecord = {
      id: Math.random().toString(36).substr(2, 9),
      userId,
      userName,
      amount,
      timestamp: Date.now()
    };
    const updatedRecords = [newRecord, ...issuanceRecords];
    setIssuanceRecords(updatedRecords);
    safeSetItem('issuanceRecords', JSON.stringify(updatedRecords));
  };

  const handleResetDrawCount = async (teamId: string, userId: string, userName: string, resetType: 'personal' | 'team' | 'both') => {
    if (!userProfile?.isAdmin) return;
    
    const typeLabel = resetType === 'personal' ? '个人' : resetType === 'team' ? '团队' : '全部';
    const confirmMsg = `确认重置 [${userName}] 本周${typeLabel}抽卡次数？重置后可立即重新抽卡`;
    if (!window.confirm(confirmMsg)) return;

    setResettingId(`${userId}_${resetType}`);
    
    // Simulate network delay for "Resetting..." state
    await new Promise(resolve => setTimeout(resolve, 800));

    try {
      // 1. Sync via WebRTC (Real-time push)
      resetDrawCount(userId, resetType);

      // 2. Update local state (Admin view & Fallback for sync)
      const updatedTeams = allTeamsList.map(team => {
        if (team.id === teamId) {
          return {
            ...team,
            members: team.members.map((m: any) => {
              if (m.id === userId) {
                const updated = { ...m };
                if (resetType === 'personal' || resetType === 'both') updated.hasDrawnPersonal = false;
                if (resetType === 'team' || resetType === 'both') updated.hasDrawnTeam = false;
                return updated;
              }
              return m;
            }),
            lastUpdated: Date.now()
          };
        }
        return team;
      });
      setAllTeamsList(updatedTeams);
      safeSetItem('allTeamsList', JSON.stringify(updatedTeams));

      // Update modal if open
      if (showTeamDetailsModal?.id === teamId) {
        setShowTeamDetailsModal(prev => {
          if (!prev) return null;
          return {
            ...prev,
            members: prev.members.map((m: any) => {
              if (m.id === userId) {
                const updated = { ...m };
                if (resetType === 'personal' || resetType === 'both') updated.hasDrawnPersonal = false;
                if (resetType === 'team' || resetType === 'both') updated.hasDrawnTeam = false;
                return updated;
              }
              return m;
            })
          };
        });
      }

      // 3. Record reset log
      const newRecord = {
        id: Math.random().toString(36).substr(2, 9),
        adminName: userProfile.name,
        targetUserId: userId,
        targetUserName: userName,
        teamId,
        resetType,
        beforeCount: 1,
        afterCount: 0,
        timestamp: Date.now()
      };
      const updatedRecords = [newRecord, ...adminResetRecords];
      setAdminResetRecords(updatedRecords);
      safeSetItem('admin_reset_records', JSON.stringify(updatedRecords));
      
      // Detailed log for auditing
      const logs = JSON.parse(safeGetItem('admin_reset_log') || '[]');
      logs.unshift({
        time: new Date().toLocaleString(),
        admin: userProfile.name,
        target: userName,
        team: allTeamsList.find(t => t.id === teamId)?.name || '未知队伍',
        type: typeLabel,
        before: '1',
        after: '0'
      });
      safeSetItem('admin_reset_log', JSON.stringify(logs.slice(0, 100)));

      setResettingId(null);
      showToast(`[${userName}] 本周${typeLabel}抽卡次数重置成功，可立即重新抽卡`, 'success');
    } catch (e) {
      console.error('Reset draw count error:', e);
      setResettingId(null);
      showToast('重置失败，请检查网络或刷新重试', 'error');
    }
  };

  const handleResetTeamDrawCount = async (teamId: string, members: any[], resetType: 'personal' | 'team') => {
    if (!userProfile?.isAdmin) return;
    
    const typeLabel = resetType === 'personal' ? '个人' : '团队';
    const confirmMsg = `确认重置全队本周${typeLabel}抽卡次数？重置后可立即重新抽卡`;
    if (!window.confirm(confirmMsg)) return;

    setResettingId(`team_${teamId}_${resetType}`);
    
    await new Promise(resolve => setTimeout(resolve, 1000));

    try {
      // 1. Sync via WebRTC
      members.forEach(member => {
        resetDrawCount(member.id, resetType);
      });

      // 2. Update local state
      const updatedTeams = allTeamsList.map(team => {
        if (team.id === teamId) {
          return {
            ...team,
            members: team.members.map((m: any) => {
              const updated = { ...m };
              if (resetType === 'personal') updated.hasDrawnPersonal = false;
              if (resetType === 'team') updated.hasDrawnTeam = false;
              return updated;
            }),
            lastUpdated: Date.now()
          };
        }
        return team;
      });
      setAllTeamsList(updatedTeams);
      safeSetItem('allTeamsList', JSON.stringify(updatedTeams));

      // Update modal if open
      if (showTeamDetailsModal?.id === teamId) {
        setShowTeamDetailsModal(prev => {
          if (!prev) return null;
          return {
            ...prev,
            members: prev.members.map((m: any) => {
              const updated = { ...m };
              if (resetType === 'personal') updated.hasDrawnPersonal = false;
              if (resetType === 'team') updated.hasDrawnTeam = false;
              return updated;
            })
          };
        });
      }

      // 3. Record reset log
      const newRecord = {
        id: Math.random().toString(36).substr(2, 9),
        adminName: userProfile.name,
        targetUserId: 'TEAM_BATCH',
        targetUserName: '全队成员',
        teamId,
        resetType,
        beforeCount: 'N/A',
        afterCount: 0,
        timestamp: Date.now()
      };
      const updatedRecords = [newRecord, ...adminResetRecords];
      setAdminResetRecords(updatedRecords);
      safeSetItem('admin_reset_records', JSON.stringify(updatedRecords));

      const logs = JSON.parse(safeGetItem('admin_reset_log') || '[]');
      logs.unshift({
        time: new Date().toLocaleString(),
        admin: userProfile.name,
        target: `全队 (${members.length}人)`,
        team: allTeamsList.find(t => t.id === teamId)?.name || '未知队伍',
        type: typeLabel,
        before: '已抽/未抽',
        after: '0'
      });
      safeSetItem('admin_reset_log', JSON.stringify(logs.slice(0, 100)));

      setResettingId(null);
      showToast(`全队本周${typeLabel}抽卡次数重置成功，可立即重新抽卡`, 'success');
    } catch (e) {
      console.error('Reset team draw count error:', e);
      setResettingId(null);
      showToast('重置失败，请检查网络或刷新重试', 'error');
    }
  };

  const handleToggleAuthorization = (teamId: string, captainId: string, currentStatus: boolean) => {
    if (!userProfile?.isAdmin) return;

    const updatedTeams = allTeamsList.map(t => {
      if (t.id === teamId) {
        const updatedTeamInfo = { ...t.team, team_authorized: !currentStatus };
        const updatedMembers = t.members.map((m: UserProfile) => {
          if (m.id === captainId) {
            return { ...m, captain_authorized: !currentStatus };
          }
          return m;
        });
        return {
          ...t,
          team: updatedTeamInfo,
          members: updatedMembers,
          lastUpdated: Date.now()
        };
      }
      return t;
    });

    setAllTeamsList(updatedTeams);
    safeSetItem('allTeamsList', JSON.stringify(updatedTeams));
    adminSyncTeams({ teams: updatedTeams, lastUpdated: Date.now() });

    if (showTeamDetailsModal?.id === teamId) {
      setShowTeamDetailsModal(prev => {
        if (!prev) return null;
        const updatedTeamInfo = { ...prev.team, team_authorized: !currentStatus };
        const updatedMembers = prev.members.map((m: UserProfile) => {
          if (m.id === captainId) {
            return { ...m, captain_authorized: !currentStatus };
          }
          return m;
        });
        return {
          ...prev,
          team: updatedTeamInfo,
          members: updatedMembers,
          lastUpdated: Date.now()
        };
      });
    }

    // Log the authorization
    const team = allTeamsList.find(t => t.id === teamId);
    const captain = team?.members.find((m: any) => m.id === captainId);
    const newLog = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      adminName: userProfile?.name || 'Admin',
      teamName: team?.name || 'Unknown',
      captainName: captain?.name || 'Unknown',
      action: !currentStatus ? 'authorized' : 'unauthorized'
    };
    
    const updatedLogs = [newLog, ...adminAuthorizationLog];
    setAdminAuthorizationLog(updatedLogs);
    safeSetItem('admin_authorization_log', JSON.stringify(updatedLogs));
    updateAuthLog(updatedLogs);

    showToast(!currentStatus ? '已授权该队伍舞台抽选权限' : '已取消该队伍舞台抽选权限', 'success');
  };

  const handleDeleteTeam = async (teamId: string, teamName: string) => {
    if (!userProfile?.isAdmin) return;

    const confirmMsg = `确认删除[${teamName}]？删除后将清除该队伍所有成员的团队任务、队伍数据，不可恢复！`;
    if (!window.confirm(confirmMsg)) return;
    if (!window.confirm("再次确认：此操作将永久删除该队伍及所有相关任务数据！")) return;

    try {
      // 1. Sync via WebRTC to all members
      deleteTeam(teamId, teamName);

      // 2. Update local state (Admin view)
      const updatedTeams = allTeamsList.filter(t => t.id !== teamId);
      setAllTeamsList(updatedTeams);
      safeSetItem('allTeamsList', JSON.stringify(updatedTeams));

      // 3. Cleanup drawn list
      const updatedDrawnList = drawnTeamList.filter(id => id !== teamId);
      if (updatedDrawnList.length !== drawnTeamList.length) {
        setDrawnTeamList(updatedDrawnList);
        safeSetItem('drawn_team_list', JSON.stringify(updatedDrawnList));
        updateGlobalDrawList(updatedDrawnList);
      }

      // 4. Log the action
      const deleteLog = JSON.parse(safeGetItem('admin_delete_log') || '[]');
      deleteLog.unshift({
        time: new Date().toLocaleString(),
        admin: userProfile.name,
        teamName: teamName,
        teamId: teamId
      });
      safeSetItem('admin_delete_log', JSON.stringify(deleteLog.slice(0, 100)));

      // 5. Clear current team state if it matches (Admin might be in the team)
      if (state.team?.inviteCode === teamId) {
        safeRemoveItem('grey_noise_team');
        safeRemoveItem('grey_noise_tasks');
        safeRemoveItem('grey_noise_submissions');
        safeRemoveItem('grey_noise_messages');
      }

      setShowTeamDetailsModal(null);
      showToast(`[${teamName}]已删除，队内任务已全部清除`, 'success');
    } catch (e) {
      console.error('Delete team error:', e);
      showToast('删除失败，请刷新重试', 'error');
    }
  };

  const handleDrawSuccess = (opponent: any, drawIndex: number) => {
    // 1. Update drawn list
    const newDrawnList = [...drawnTeamList, opponent.id];
    setDrawnTeamList(newDrawnList);
    safeSetItem('drawn_team_list', JSON.stringify(newDrawnList));
    updateGlobalDrawList(newDrawnList);

    // 2. Update global records
    const newRecord = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      captainName: userProfile?.name || 'Unknown',
      opponentName: opponent.name,
      drawIndex
    };
    const newRecords = [newRecord, ...globalPvpDrawRecords];
    setGlobalPvpDrawRecords(newRecords);
    safeSetItem('global_pvp_draw_records', JSON.stringify(newRecords));
    updateGlobalPvpRecords(newRecords);
  };

  if (step === 'intro') return <IntroScreen onStart={handleStart} t={t} />;
  if (step === 'code') return <InvitationCode onSuccess={handleCodeSuccess} t={t} />;
  if (step === 'auth') return <LoginRegister onLogin={handleLogin} onRegister={handleRegister} t={t} />;
  if (step === 'setup') return <ProfileSetup onComplete={handleSetupComplete} t={t} />;

  const tabs = [
    { label: t.tabs.user, icon: User },
    { label: t.tabs.timetable, icon: Calendar },
    { label: t.tabs.game, icon: Gamepad2 },
    { label: t.tabs.band, icon: Users },
    { label: "队伍介绍", icon: BookOpen },
    { label: "队伍抽选", icon: Sparkles },
    ...(userProfile?.isAdmin ? [{ label: t.tabs.admin, icon: LayoutDashboard }] : []),
  ];

  const paintColors = [
    { key: 'red', color: 'var(--color-rainbow-red)' },
    { key: 'orange', color: 'var(--color-rainbow-orange)' },
    { key: 'yellow', color: 'var(--color-rainbow-yellow)' },
    { key: 'green', color: 'var(--color-rainbow-green)' },
    { key: 'blue', color: 'var(--color-rainbow-blue)' },
    { key: 'indigo', color: 'var(--color-rainbow-indigo)' },
    { key: 'violet', color: 'var(--color-rainbow-violet)' },
  ];

  const statsData = (stats: CharacterStats) => [
    { subject: t.stats.performance, A: stats.performance, fullMark: 20 },
    { subject: t.stats.stamina, A: stats.stamina, fullMark: 20 },
    { subject: t.stats.creativity, A: stats.creativity, fullMark: 20 },
    { subject: t.stats.professionalism, A: stats.professionalism, fullMark: 20 },
    { subject: t.stats.ensemble, A: stats.ensemble, fullMark: 20 },
  ];

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* Global Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[9999] px-6 py-3 rounded-2xl glass shadow-2xl border border-white/10 flex items-center gap-3"
          >
            {toast.type === 'success' ? (
              <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center text-green-500">
                <Check size={18} />
              </div>
            ) : (
              <div className="w-8 h-8 bg-red-500/20 rounded-full flex items-center justify-center text-red-500">
                <AlertCircle size={18} />
              </div>
            )}
            <span className="text-sm font-medium text-white/90">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <QnAPanel />
      {/* Header */}
      <header className="p-6 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-4">
          <h1 className="font-cursive text-2xl">Grey Noise</h1>
          {userProfile?.isAdmin && (
            <span className="px-2 py-0.5 bg-red-500/10 border border-red-500/50 text-red-500 text-[8px] font-mono rounded uppercase tracking-widest">
              {t.adminIdentity}
            </span>
          )}
        </div>
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => setLanguage(prev => prev === 'zh' ? 'en' : 'zh')}
            className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[10px] font-mono hover:bg-white/10 transition-colors"
          >
            {language === 'zh' ? 'EN' : '中文'}
          </button>
          <button 
            onClick={() => setShowCreateTeamModal(true)}
            className="p-2 hover:bg-white/5 rounded-full transition-colors"
            title={t.createTeam}
          >
            <Plus size={20} />
          </button>
          <button 
            onClick={() => setShowJoinTeamModal(true)}
            className="p-2 hover:bg-white/5 rounded-full transition-colors"
            title={t.joinTeam}
          >
            <Share2 size={20} />
          </button>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-ink/10 border border-white/10 flex items-center justify-center text-xs font-mono">
              {state.members.length + 1}
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto p-6 pb-24">
        <AnimatePresence mode="wait">
          {activeTab === 0 && (
            <motion.div 
              key="user"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-8"
            >
              <div className="glass p-8 rounded-3xl flex flex-col md:flex-row items-center gap-8">
                <div className="flex flex-col items-center space-y-2">
                  <input 
                    type="file" 
                    ref={mainFileInputRef} 
                    onChange={handleAvatarChange} 
                    accept="image/*" 
                    className="hidden" 
                  />
                  <div className="relative group cursor-pointer" onClick={() => mainFileInputRef.current?.click()}>
                    <img src={userProfile?.avatar} className="w-32 h-32 rounded-3xl object-cover border-2 border-white/10" alt="Avatar" referrerPolicy="no-referrer" />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity">
                      <Plus className="text-white w-8 h-8" />
                    </div>
                  </div>
                  <p className="text-[10px] opacity-50 font-mono uppercase">{t.changeAvatar}</p>
                </div>
                <div className="flex-1 text-center md:text-left space-y-2">
                  <div className="flex flex-col md:flex-row md:items-baseline md:gap-4">
                    <h2 className="text-3xl font-bold">{userProfile?.name}</h2>
                    <span className="text-ink/50 font-mono text-sm uppercase tracking-widest">{userProfile?.role}</span>
                  </div>
                  <p className="opacity-70 leading-relaxed">{userProfile?.bio}</p>
                  <div className="pt-4 flex flex-wrap gap-2 justify-center md:justify-start">
                    <span className="px-3 py-1 bg-white/5 rounded-full text-[10px] font-mono border border-white/10">ID: {userProfile?.id}</span>
                    <span className="px-3 py-1 bg-white/5 rounded-full text-[10px] font-mono border border-white/10">{t.bandStats.level.toUpperCase()}: {state.bandStats.level}</span>
                    <span className="px-3 py-1 bg-ink text-bg rounded-full text-[10px] font-mono border border-white/10 flex items-center gap-1">
                      <Coins size={10} /> {t.paintLabel}: {userProfile?.userPaintCount || 0}
                    </span>
                    <span className="px-3 py-1 bg-[#ff7f50] text-bg rounded-full text-[10px] font-mono border border-white/10 flex items-center gap-1">
                      <Users size={10} /> 粉丝: {userProfile?.fansCount || 0}
                    </span>
                    {userProfile?.secretKey && (
                      <span className="px-3 py-1 bg-ink text-bg rounded-full text-[10px] font-mono border border-white/10">KEY: {userProfile.secretKey}</span>
                    )}
                  </div>
                  <div className="pt-4 flex justify-center md:justify-start">
                    <button 
                      onClick={handleLogout}
                      className="flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl text-xs font-mono hover:bg-red-500/20 transition-all"
                    >
                      <LogOut size={14} />
                      {t.logout}
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass p-6 rounded-3xl space-y-4">
                  <h3 className="text-xs font-mono opacity-50 tracking-widest">{t.stats.performance.toUpperCase()}</h3>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={statsData(userProfile!.stats)}>
                        <PolarGrid stroke="#ffffff20" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#ffffff50', fontSize: 10 }} />
                        <Radar
                          name={t.stats.performance}
                          dataKey="A"
                          stroke="var(--color-ink)"
                          fill="var(--color-ink)"
                          fillOpacity={0.3}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="glass p-6 rounded-3xl space-y-4">
                  <h3 className="text-xs font-mono opacity-50 tracking-widest">{t.skills}</h3>
                  <div className="space-y-3">
                    {t.skillList.map(skill => (
                      <div key={skill} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                        <span className="text-sm">{skill}</span>
                        <span className="text-xs font-mono text-ink/50">LVL 1</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </motion.div>
          )}

          {activeTab === 1 && (
            <motion.div 
              key="timetable"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-cursive">{t.tabs.timetable}</h2>
                <div className="text-xs font-mono opacity-50">APRIL 2026</div>
              </div>
              
              <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: 30 }).map((_, i) => (
                  <div key={i} className={`aspect-square glass rounded-lg flex items-center justify-center text-[10px] font-mono ${i + 1 === 15 ? 'bg-ink text-bg' : ''}`}>
                    {i + 1}
                  </div>
                ))}
              </div>

              <div className="space-y-8 pt-4">
                {/* Normal Tasks Group */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-mono opacity-50 tracking-widest">{t.upcomingTasks}</h3>
                    {userProfile?.isAdmin && (
                      <button 
                        onClick={() => setShowTaskModal({ mode: 'create' })}
                        className="p-1 hover:bg-white/5 rounded-full text-red-500 transition-colors border border-red-500/30"
                      >
                        <Plus size={14} />
                      </button>
                    )}
                  </div>
                  {state.tasks.filter(t => !t.category || t.category !== '抽卡任务').map(task => {
                    const mySubmission = state.submissions.find(s => s.taskId === task.id && s.userId === userProfile?.id);
                    
                    return (
                      <div key={task.id} className="glass p-5 rounded-2xl flex items-start gap-4 relative group">
                        <div className="mt-1">
                          {task.completed ? <CheckCircle2 className="text-green-500" /> : <Circle className="opacity-20" />}
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between">
                            <h4 className={`font-semibold ${task.completed ? 'line-through opacity-50' : ''}`}>{task.title}</h4>
                            <div className="flex items-center gap-2">
                              {userProfile?.isAdmin && (
                                <>
                                  <button 
                                    onClick={() => setShowTaskModal({ mode: 'edit', task })}
                                    className="p-1 hover:bg-white/10 rounded text-ink/50 hover:text-ink"
                                  >
                                    <Edit3 size={12} />
                                  </button>
                                  <button 
                                    onClick={() => handleDeleteTask(task.id)}
                                    className="p-1 hover:bg-white/10 rounded text-red-500/50 hover:text-red-500"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </>
                              )}
                              <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                                task.priority === 'high' ? 'border-red-500/50 text-red-500' : 'border-white/10 opacity-50'
                              }`}>
                                {task.priority.toUpperCase()}
                              </span>
                            </div>
                          </div>
                          <p className="text-sm opacity-60">{task.description}</p>
                          <div className="flex flex-wrap items-center gap-4 pt-2">
                            <span className="text-[10px] font-mono opacity-40 flex items-center gap-1">
                              <Clock size={10} /> {task.deadline}
                            </span>
                            <span className="text-[10px] font-mono text-yellow-500/70 flex items-center gap-1">
                              <Gamepad2 size={10} /> {task.reward}
                            </span>
                          </div>

                          {/* Submission Status for Player */}
                          {!userProfile?.isAdmin && (
                            <div className="pt-3 border-t border-white/5 mt-3">
                              {mySubmission ? (
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-mono opacity-40">{t.result}</span>
                                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                                      mySubmission.status === 'passed' ? 'bg-green-500/20 text-green-500' :
                                      mySubmission.status === 'rejected' ? 'bg-orange-500/20 text-orange-500' :
                                      'bg-white/10 text-white/50'
                                    }`}>
                                      {(mySubmission.status === 'passed' ? t.pass : mySubmission.status === 'rejected' ? t.reject : 'PENDING').toUpperCase()}
                                    </span>
                                  </div>
                                  {mySubmission.comment && (
                                    <p className="text-[10px] italic opacity-50 bg-white/5 p-2 rounded-lg">
                                      "{mySubmission.comment}"
                                    </p>
                                  )}
                                </div>
                              ) : !task.completed && (
                                <button 
                                  onClick={() => setShowSubmitModal(task)}
                                  className="w-full py-2 bg-white/5 border border-white/10 rounded-xl text-[10px] font-mono hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
                                >
                                  <FileText size={12} /> {t.submitTask}
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Draw Tasks Group */}
                {state.tasks.some(t => t.category === '抽卡任务') && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-mono text-[#A29BFE] tracking-widest">抽卡任务</h3>
                    </div>
                    {state.tasks.filter(t => t.category === '抽卡任务').map(task => {
                      const mySubmission = state.submissions.find(s => s.taskId === task.id && s.userId === userProfile?.id);
                      
                      return (
                        <div key={task.id} className="bg-[#3D3A5C]/30 p-5 rounded-2xl flex items-start gap-4 relative group border border-[#8D8BA7]/20">
                          <div className="mt-1">
                            {task.completed ? <CheckCircle2 className="text-[#A29BFE]" /> : <Circle className="opacity-20 text-[#8D8BA7]" />}
                          </div>
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between">
                              <h4 className={`font-semibold text-[#F5F5F5] ${task.completed ? 'line-through opacity-50' : ''}`}>{task.title}</h4>
                              <div className="flex items-center gap-2">
                                {userProfile?.isAdmin && (
                                  <button 
                                    onClick={() => handleDeleteTask(task.id)}
                                    className="p-1 hover:bg-white/10 rounded text-red-500/50 hover:text-red-500"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                )}
                                <span className={`text-[10px] font-mono px-2 py-0.5 rounded border border-[#8D8BA7]/30 text-[#8D8BA7]`}>
                                  {task.priority.toUpperCase()}
                                </span>
                              </div>
                            </div>
                            <p className="text-sm text-[#F5F5F5] opacity-60">{task.description}</p>
                            <div className="flex flex-wrap items-center gap-4 pt-2">
                              <span className="text-[10px] font-mono text-[#8D8BA7] flex items-center gap-1">
                                <Clock size={10} /> {task.deadline}
                              </span>
                              <span className="text-[10px] font-mono text-[#A29BFE] flex items-center gap-1">
                                <Gamepad2 size={10} /> {task.reward}
                              </span>
                            </div>

                            {!userProfile?.isAdmin && (
                              <div className="pt-3 border-t border-[#8D8BA7]/10 mt-3">
                                {mySubmission ? (
                                  <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                      <span className="text-[10px] font-mono text-[#8D8BA7]">{t.result}</span>
                                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                                        mySubmission.status === 'passed' ? 'bg-green-500/20 text-green-500' :
                                        mySubmission.status === 'rejected' ? 'bg-orange-500/20 text-orange-500' :
                                        'bg-white/10 text-white/50'
                                      }`}>
                                        {(mySubmission.status === 'passed' ? t.pass : mySubmission.status === 'rejected' ? t.reject : 'PENDING').toUpperCase()}
                                      </span>
                                    </div>
                                    {mySubmission.comment && (
                                      <p className="text-[10px] italic opacity-50 text-[#F5F5F5] bg-white/5 p-2 rounded-lg">
                                        "{mySubmission.comment}"
                                      </p>
                                    )}
                                  </div>
                                ) : !task.completed && (
                                  <button 
                                    onClick={() => setShowSubmitModal(task)}
                                    className="w-full py-2 bg-[#A29BFE]/10 border border-[#A29BFE]/20 rounded-xl text-[10px] font-mono text-[#A29BFE] hover:bg-[#A29BFE]/20 transition-colors flex items-center justify-center gap-2"
                                  >
                                    <FileText size={12} /> {t.submitTask}
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 2 && (
            <motion.div 
              key="game"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Backpack */}
                <div className="glass p-6 rounded-3xl space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-4">
                      <button 
                        onClick={() => setBackpackTab('items')}
                        className={`text-xs font-mono tracking-widest ${backpackTab === 'items' ? 'text-ink border-b-2 border-ink' : 'opacity-50'}`}
                      >
                        {t.backpack}
                      </button>
                      <button 
                        onClick={() => setBackpackTab('cards')}
                        className={`text-xs font-mono tracking-widest ${backpackTab === 'cards' ? 'text-ink border-b-2 border-ink' : 'opacity-50'}`}
                      >
                        已兑换染色卡
                      </button>
                    </div>
                    <button onClick={() => setBackpackTheme(prev => prev === 'color' ? 'bw' : 'color')} className="p-1 rounded bg-white/10 text-[10px] font-mono">
                      {backpackTheme === 'color' ? '彩色' : '黑白'}
                    </button>
                    {backpackTab === 'items' && <span className="text-[10px] font-mono opacity-30">{Object.values(state.backpack.paintBottles).reduce((a, b) => (a as number) + (b as number), 0)} {t.messages}</span>}
                  </div>
                  
                  {backpackTab === 'items' ? (
                    <div className="grid grid-cols-4 gap-4">
                      {paintColors.map(({ key, color }) => {
                        // @ts-ignore
                        const count = state.backpack.paintBottles[key];
                        const canUse = count >= 5;
                        
                        return (
                          <div key={key} className="flex flex-col items-center space-y-2">
                            <div 
                              className="w-12 h-16 rounded-lg relative overflow-hidden flex items-end justify-center pb-2 group"
                              style={{ backgroundColor: `${backpackTheme === 'bw' ? '#333' : color}20`, border: `1px solid ${backpackTheme === 'bw' ? '#666' : color}40` }}
                            >
                              <div 
                                className="absolute bottom-0 left-0 right-0 transition-all duration-500"
                                style={{ 
                                  backgroundColor: backpackTheme === 'bw' ? '#666' : color, 
                                  height: `${Math.min(count * 5, 100)}%`,
                                  opacity: 0.6
                                }}
                              />
                              <span className="relative text-xs font-mono font-bold">
                                {count}
                              </span>
                              {count >= 20 && (
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                  <span className="text-[6px] font-mono text-white uppercase rotate-[-45deg]">{t.maxLimitReached}</span>
                                </div>
                              )}
                            </div>
                            <span className="text-[8px] font-mono opacity-40 uppercase">{key}</span>
                            {canUse && (
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const newBackpack = { ...state.backpack };
                                  // @ts-ignore
                                  newBackpack.paintBottles[key] -= 5;
                                  updateBackpack(newBackpack);
                                  setShowPermitColor(color);
                                }}
                                className="px-2 py-1 bg-ink text-bg rounded text-[8px] font-mono hover:opacity-80 transition-opacity"
                              >
                                {t.use}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-4">
                      {dyedCards.length === 0 ? (
                        <div className="col-span-2 h-32 flex items-center justify-center border-2 border-dashed border-white/5 rounded-2xl opacity-30 text-xs font-mono">
                          暂无已兑换染色卡
                        </div>
                      ) : (
                        dyedCards.map((card, index) => (
                          <div key={index} className="flex items-center gap-3 p-3 bg-white/5 rounded-2xl border border-white/5">
                            <div className="w-8 h-8 rounded-lg" style={{ backgroundColor: backpackTheme === 'bw' ? '#666' : (card.name === '烈焰红' ? '#ef4444' : card.name === '星空蓝' ? '#3b82f6' : '#9ca3af') }} />
                            <div>
                              <div className="text-xs font-bold">{card.name}</div>
                              <div className="text-[10px] opacity-50">x{card.count}</div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>

                {/* Teammates */}
                <div className="glass p-6 rounded-3xl space-y-6">
                  <h3 className="text-xs font-mono opacity-50 tracking-widest">{t.teammates}</h3>
                  <div className="space-y-4">
                    {state.members.length === 0 ? (
                      <div className="h-32 flex flex-col items-center justify-center border-2 border-dashed border-white/5 rounded-2xl opacity-30">
                        <Users size={24} className="mb-2" />
                        <p className="text-xs font-mono">{t.noTeammates}</p>
                      </div>
                    ) : (
                      [...state.members].sort((a, b) => (b.fansCount || 0) - (a.fansCount || 0)).map((member, index) => (
                        <div 
                          key={member.id} 
                          className="flex items-center justify-between p-3 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                          onClick={() => setShowTeammateId(member.id)}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-mono opacity-50">#{index + 1}</span>
                            <div className="relative">
                              <img src={member.avatar} className="w-10 h-10 rounded-full object-cover" alt="" referrerPolicy="no-referrer" />
                              {state.team?.captainId === member.id && (
                                <div className="absolute -top-1 -right-1 bg-yellow-500 rounded-full p-0.5 border border-bg">
                                  <Crown size={8} className="text-bg" />
                                </div>
                              )}
                            </div>
                            <div className="relative">
                              <div className="font-semibold text-sm flex items-center gap-2">
                                {member.name}
                                {state.team?.captainId === member.id && <span className="text-[8px] bg-yellow-500/20 text-yellow-500 px-1 rounded uppercase tracking-tighter font-mono">{t.captain}</span>}
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-mono opacity-50 uppercase tracking-widest">{member.role}</span>
                                <span className="text-[10px] font-mono text-[#ff7f50]">粉丝: {member.fansCount || 0}</span>
                                <span className={`w-1.5 h-1.5 rounded-full ${member.isOnline ? 'bg-green-500' : 'bg-gray-500'}`} />
                                <span className="text-[8px] font-mono opacity-30 flex items-center gap-1">
                                  <MapPin size={8} /> {member.location || t.unknownLocation}
                                </span>
                              </div>
                            </div>
                          </div>
                          <ChevronRight size={16} className="opacity-30" />
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Current Project */}
              <div className="glass p-8 rounded-3xl space-y-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                  <Gamepad2 size={120} />
                </div>
                <div className="relative z-10 space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-xs font-mono opacity-50 tracking-widest">{t.currentProject}</h3>
                    <h2 className="text-3xl font-bold">{t.upcomingTasks}</h2>
                  </div>
                  
                  <div className="space-y-4">
                    {state.tasks.slice(0, 2).map(task => (
                      <div key={task.id} className="bg-white/5 p-4 rounded-2xl border border-white/10 flex items-center justify-between">
                        <div className="space-y-1">
                          <div className="text-sm font-bold">{task.title}</div>
                          <div className="text-[10px] font-mono opacity-40">{task.deadline}</div>
                        </div>
                        <div className={`text-[10px] font-mono px-2 py-1 rounded border ${
                          task.completed ? 'border-green-500/50 text-green-500' : 'border-white/10 opacity-50'
                        }`}>
                          {task.completed ? 'DONE' : 'TODO'}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-6 pt-4">
                    <div className="space-y-1">
                      <div className="text-[10px] font-mono opacity-40">PROGRESS</div>
                      <div className="w-32 h-1 bg-white/10 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-ink transition-all duration-1000" 
                          style={{ width: `${(state.tasks.filter(t => t.completed).length / state.tasks.length) * 100}%` }}
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-[10px] font-mono opacity-40">{t.total}</div>
                      <div className="text-sm font-mono">{state.tasks.length} {t.tasks}</div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 3 && (
            <motion.div 
              key="band"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6 flex flex-col h-full"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-6">
                  {(!state.team || state.team.name === 'Joining...') ? (
                    <div className="bg-[#2D2B40] border border-[#8D8BA7]/30 p-10 rounded-3xl flex flex-col items-center justify-center space-y-6 min-h-[300px]">
                      <button 
                        onClick={() => setShowCreateTeamModal(true)}
                        className="w-[90%] md:w-[80%] py-6 bg-gradient-to-r from-[#A29BFE] to-[#7B68EE] text-bg rounded-2xl text-lg font-bold hover:brightness-110 hover:scale-[1.02] transition-all shadow-xl shadow-[#A29BFE]/20 flex items-center justify-center gap-3"
                      >
                        <Plus size={24} /> {t.createTeam}
                      </button>
                      <button 
                        onClick={() => setShowJoinTeamModal(true)}
                        className="w-[90%] md:w-[80%] py-6 bg-[#8D8BA7]/10 border-2 border-[#A29BFE]/30 text-[#A29BFE] rounded-2xl text-lg font-bold hover:bg-[#A29BFE]/10 hover:scale-[1.02] transition-all flex items-center justify-center gap-3"
                      >
                        <Share2 size={24} /> {t.joinTeam}
                      </button>
                    </div>
                  ) : (
                    <div className="glass p-6 rounded-3xl space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-ink/10 rounded-xl flex items-center justify-center">
                            <Users size={20} />
                          </div>
                          <div>
                            <h3 className="text-lg font-bold">{state.team.name}</h3>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-mono opacity-50 uppercase tracking-widest">{t.inviteCode}: {state.team.inviteCode}</span>
                              {userProfile?.id === state.team.captainId && (
                                <span className="text-[10px] text-yellow-500 font-mono flex items-center gap-1">
                                  <Info size={10} /> {t.captain}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] font-mono opacity-40 uppercase">{t.memberLimit}</div>
                          <div className="text-sm font-bold">{state.members.length + 1} / {state.team.memberLimit}</div>
                        </div>
                      </div>
                      {!userProfile?.isAdmin && (
                        <button 
                          onClick={() => setShowAdminCodeModal(true)}
                          className="w-full py-2 border border-red-500/30 text-red-500/70 rounded-xl text-[10px] font-mono hover:bg-red-500/5 transition-colors flex items-center justify-center gap-2"
                        >
                          <Shield size={12} /> {t.adminMode}
                        </button>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-4">
                    <div className="glass p-4 rounded-2xl text-center space-y-1">
                      <div className="text-[10px] font-mono opacity-40 uppercase">{t.bandStats.level}</div>
                      <div className="text-xl font-bold">{state.bandStats.level}</div>
                    </div>
                    <div className="glass p-4 rounded-2xl text-center space-y-1">
                      <div className="text-[10px] font-mono opacity-40 uppercase">{t.bandStats.shows}</div>
                      <div className="text-xl font-bold">{state.bandStats.performances}</div>
                    </div>
                    <div className="glass p-4 rounded-2xl text-center space-y-1">
                      <div className="text-[10px] font-mono opacity-40 uppercase">{t.bandStats.fans}</div>
                      <div className="text-xl font-bold">{state.bandStats.fans}</div>
                    </div>
                  </div>
                </div>

                <div className="h-full">
                  <TaskDrawSection 
                    userProfile={userProfile}
                    team={state.team}
                    onDrawTeamCard={drawTeamCard}
                    onSyncToTasks={handleSyncToTasks}
                    lastEvent={lastDrawEvent}
                    onUpdateProfile={handleUpdateProfile}
                  />
                </div>
              </div>

              <div className="flex-1 glass rounded-3xl flex flex-col overflow-hidden min-h-[400px]">
                {userProfile?.isAdmin ? (
                  <div className="flex flex-col h-full">
                    <div className="p-4 border-b border-white/5 flex items-center justify-between bg-red-500/5">
                      <div className="flex items-center gap-2">
                        <FileText size={16} className="text-red-500" />
                        <span className="text-xs font-mono text-red-500">{t.submissions}</span>
                      </div>
                      <span className="text-[10px] font-mono opacity-30">{state.submissions.length} {t.total}</span>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                      {state.submissions.length === 0 ? (
                        <div className="h-full flex items-center justify-center opacity-20 text-xs font-mono">
                          {t.noSubmissions}
                        </div>
                      ) : (
                        [...state.submissions].reverse().map(sub => {
                          const task = state.tasks.find(t => t.id === sub.taskId);
                          return (
                            <div key={sub.id} className="glass p-4 rounded-2xl border-white/5 space-y-3">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-bold">{sub.userName}</span>
                                  <span className="text-[8px] font-mono opacity-30">{new Date(sub.timestamp).toLocaleString()}</span>
                                </div>
                                <span className={`text-[8px] font-mono px-2 py-0.5 rounded ${
                                  sub.status === 'passed' ? 'bg-green-500/20 text-green-500' :
                                  sub.status === 'rejected' ? 'bg-orange-500/20 text-orange-500' :
                                  'bg-white/10 text-white/50'
                                }`}>
                                  {sub.status.toUpperCase()}
                                </span>
                              </div>
                              <div className="space-y-1">
                                <div className="text-[8px] font-mono opacity-40 uppercase">{t.taskName}: {task?.title}</div>
                                <p className="text-xs opacity-70 line-clamp-2">{sub.content}</p>
                              </div>
                              {sub.status === 'pending' && (
                                <button 
                                  onClick={() => setShowJudgeModal(sub)}
                                  className="w-full py-2 bg-white/5 border border-white/10 rounded-xl text-[10px] font-mono hover:bg-white/10 transition-colors"
                                >
                                  {t.judge}
                                </button>
                              )}
                              {sub.comment && (
                                <div className="pt-2 border-t border-white/5 text-[10px] italic opacity-40">
                                  {t.comment}: {sub.comment}
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="p-4 border-b border-white/5 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <MessageSquare size={16} className="opacity-50" />
                        <span className="text-xs font-mono opacity-50">{t.chat}</span>
                      </div>
                      <span className="text-[10px] font-mono opacity-30">{state.messages.length} {t.messages}</span>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                      {state.messages.length === 0 ? (
                        <div className="h-full flex items-center justify-center opacity-20 text-xs font-mono">
                          {t.chat.toUpperCase()}
                        </div>
                      ) : (
                        state.messages.map(msg => (
                          <div key={msg.id} className={`flex flex-col ${msg.senderId === userProfile?.id ? 'items-end' : 'items-start'}`}>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-[10px] font-mono opacity-40">{msg.senderName}</span>
                              <span className="text-[8px] font-mono opacity-20">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            <div className={`px-4 py-2 rounded-2xl text-sm max-w-[80%] ${
                              msg.senderId === userProfile?.id ? 'bg-ink text-bg rounded-tr-none' : 'bg-white/5 border border-white/10 rounded-tl-none'
                            }`}>
                              {msg.text}
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <form 
                      className="p-4 bg-white/5 flex gap-2"
                      onSubmit={(e) => {
                        e.preventDefault();
                        const input = e.currentTarget.elements.namedItem('message') as HTMLInputElement;
                        if (input.value.trim()) {
                          addMessage({
                            id: Math.random().toString(36).substr(2, 9),
                            senderId: userProfile!.id,
                            senderName: userProfile!.name,
                            text: input.value,
                            timestamp: Date.now()
                          });
                          input.value = '';
                        }
                      }}
                    >
                      <input 
                        name="message"
                        autoComplete="off"
                        placeholder={t.typeMessage}
                        className="flex-1 bg-transparent border-none focus:outline-none text-sm"
                      />
                      <button type="submit" className="p-2 hover:bg-white/10 rounded-full transition-colors">
                        <Send size={18} />
                      </button>
                    </form>
                  </>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 4 && (
            <motion.div 
              key="directory"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="h-full"
            >
              <BandDirectory teams={allTeamsList} />
            </motion.div>
          )}

          {activeTab === 5 && (
            <motion.div 
              key="gacha"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="h-full"
            >
              <TeamDrawPage 
                teams={allTeamsList} 
                currentTeamId={state.team?.inviteCode}
                isTeamed={!!state.team}
                userProfile={userProfile}
                drawnTeamList={drawnTeamList}
                onDrawSuccess={handleDrawSuccess}
                onClose={() => setActiveTab(0)} 
              />
            </motion.div>
          )}

          {activeTab === 6 && userProfile?.isAdmin && (
            <motion.div 
              key="admin"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6 flex flex-col h-full"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">{t.adminTitle}</h2>
                <div className="px-3 py-1 bg-red-500/10 border border-red-500/50 text-red-500 text-[10px] font-mono rounded uppercase tracking-widest">
                  {t.adminIdentity}
                </div>
              </div>

              <div className="space-y-4 overflow-y-auto pr-2">
                <div className="flex items-center gap-2 mb-2">
                  <Users size={18} className="opacity-50" />
                  <span className="text-sm font-mono opacity-50">{t.teamList}</span>
                </div>

                {allTeamsList.length === 0 ? (
                  <div className="glass p-8 rounded-3xl text-center opacity-40 italic text-sm">
                    {t.noTeams}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3">
                    {allTeamsList.map(team => (
                      <button 
                        key={team.id}
                        onClick={() => setShowTeamDetailsModal(team)}
                        className="glass p-4 rounded-2xl flex items-center justify-between hover:bg-white/5 transition-all group border border-white/5"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-[#A29BFE]/10 rounded-xl flex items-center justify-center text-[#A29BFE] group-hover:scale-110 transition-transform">
                            <Users size={20} />
                          </div>
                          <div className="text-left">
                            <div className="font-bold text-[#F5F5F5]">{team.name}</div>
                            <div className="text-[10px] font-mono opacity-40">
                              {team.memberCount} {t.teammates}
                            </div>
                          </div>
                        </div>
                        <ChevronRight size={16} className="opacity-20 group-hover:opacity-100 transition-opacity" />
                      </button>
                    ))}
                  </div>
                )}

                <div className="pt-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Clock size={18} className="opacity-50" />
                    <span className="text-sm font-mono opacity-50">{t.issuanceRecord}</span>
                  </div>
                  <div className="glass rounded-3xl p-4 space-y-3">
                    {issuanceRecords.length === 0 ? (
                      <div className="text-center py-4 opacity-30 text-xs italic">No records</div>
                    ) : (
                      issuanceRecords.map(record => (
                        <div key={record.id} className="flex items-center justify-between text-[10px] font-mono py-2 border-b border-white/5 last:border-0">
                          <div className="flex flex-col">
                            <span className="font-bold">{record.userName}</span>
                            <span className="opacity-30">{new Date(record.timestamp).toLocaleString()}</span>
                          </div>
                          <div className="text-green-500 font-bold">+{record.amount} {t.paintLabel}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 p-4 z-20">
        <div className="max-w-lg mx-auto glass rounded-full p-2 flex items-center justify-between">
          {tabs.map((tab, i) => (
            <button
              key={i}
              onClick={() => setActiveTab(i)}
              className={`flex-1 flex flex-col items-center py-2 rounded-full transition-all ${activeTab === i ? 'bg-ink text-bg' : 'opacity-40 hover:opacity-100'}`}
            >
              <tab.icon size={18} />
              <span className="text-[8px] font-mono mt-1">{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Modals */}
      <AnimatePresence>
        {showCreateTeamModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-center justify-center p-6"
            onClick={() => setShowCreateTeamModal(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass p-8 rounded-3xl w-full max-w-sm space-y-6"
              onClick={e => e.stopPropagation()}
            >
              <div className="text-center space-y-2">
                <h3 className="text-xl font-bold">{t.createTeam}</h3>
                <p className="text-xs opacity-50">{t.inviteDesc}</p>
              </div>
              <form onSubmit={handleCreateTeam} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-mono opacity-50 uppercase tracking-widest">{t.teamName}</label>
                  <input 
                    type="text" 
                    required
                    value={teamForm.name}
                    onChange={e => setTeamForm({...teamForm, name: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 p-3 rounded-xl focus:outline-none focus:border-ink font-mono text-sm"
                    placeholder="GREY NOISE"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-mono opacity-50 uppercase tracking-widest">{t.memberLimit} (2-5)</label>
                  <input 
                    type="number" 
                    min="2"
                    max="5"
                    required
                    value={teamForm.limit}
                    onChange={e => setTeamForm({...teamForm, limit: parseInt(e.target.value)})}
                    className="w-full bg-white/5 border border-white/10 p-3 rounded-xl focus:outline-none focus:border-ink font-mono text-sm"
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full py-3 bg-ink text-bg rounded-xl font-mono font-bold hover:opacity-90 transition-all"
                >
                  {t.createTeam}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}

        {showJoinTeamModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-center justify-center p-6"
            onClick={() => setShowJoinTeamModal(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass p-8 rounded-3xl w-full max-w-sm space-y-6 text-center"
              onClick={e => e.stopPropagation()}
            >
              <div className="w-16 h-16 bg-ink/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Share2 size={32} />
              </div>
              <h3 className="text-xl font-bold">{t.joinTeam}</h3>
              <p className="text-sm opacity-60 font-mono">{t.inviteDesc}</p>
              <form onSubmit={handleJoinTeam} className="space-y-4">
                <input 
                  type="text" 
                  placeholder={t.inviteCode}
                  value={inviteCodeInput}
                  onChange={e => setInviteCodeInput(e.target.value.toUpperCase())}
                  className="w-full bg-white/5 border border-white/10 p-3 rounded-xl text-center font-mono text-lg tracking-widest focus:outline-none focus:border-ink"
                  maxLength={6}
                  required
                />
                <button 
                  type="submit"
                  className="w-full py-3 bg-ink text-bg rounded-xl font-mono font-bold hover:opacity-90 transition-all"
                >
                  {t.joinTeam}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}

        {showTeamDetailsModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 md:p-6"
            onClick={() => setShowTeamDetailsModal(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-[#2D2B40] border border-[#8D8BA7]/30 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/5">
                <div>
                  <h3 className="text-xl font-bold text-[#F5F5F5]">{showTeamDetailsModal.name}</h3>
                  <p className="text-[10px] font-mono text-[#8D8BA7] uppercase tracking-widest mt-1">
                    创建时间: {new Date(showTeamDetailsModal.lastUpdated || Date.now()).toLocaleString()}
                  </p>
                </div>
                <button 
                  onClick={() => setShowTeamDetailsModal(null)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors text-[#8D8BA7]"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal Content */}
              <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
                {/* Left: Member List */}
                <div className="flex-1 overflow-y-auto p-6 border-r border-white/5 custom-scrollbar">
                  <div className="text-[10px] font-mono text-[#8D8BA7] uppercase tracking-widest mb-4">队伍成员信息</div>
                  {showTeamDetailsModal.members.length === 0 ? (
                    <div className="text-center py-12 text-[#8D8BA7] opacity-50 italic">该队伍暂无成员</div>
                  ) : (
                    <div className="space-y-3">
                      {showTeamDetailsModal.members.map((member: any) => (
                        <div key={member.id} className="bg-white/5 border border-white/5 rounded-2xl p-4 flex flex-col gap-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-[#A29BFE]/10 rounded-xl flex items-center justify-center text-[#A29BFE] font-bold">
                                {member.name.charAt(0)}
                              </div>
                              <div>
                                <div className="text-sm font-bold text-[#F5F5F5]">{member.name}</div>
                                <div className="flex items-center gap-2">
                                  <div className="text-[10px] font-mono text-[#8D8BA7]">{member.role}</div>
                                  {member.id === showTeamDetailsModal.team.captainId && (
                                    <button
                                      onClick={() => handleToggleAuthorization(showTeamDetailsModal.id, member.id, !!showTeamDetailsModal.team.team_authorized)}
                                      className={`flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-mono transition-all ${
                                        showTeamDetailsModal.team.team_authorized 
                                          ? 'bg-[#444444] text-white' 
                                          : 'bg-[#777777] text-white/70'
                                      }`}
                                    >
                                      {showTeamDetailsModal.team.team_authorized ? <Check size={10} /> : null}
                                      授权舞台抽选
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-1">
                              <div className="flex items-center gap-2">
                                <span className="text-[8px] font-mono text-[#8D8BA7] uppercase">个人卡:</span>
                                <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded ${
                                  member.hasDrawnPersonal ? 'bg-[#A29BFE]/20 text-[#A29BFE]' : 'bg-white/10 text-[#8D8BA7]'
                                }`}>
                                  {member.hasDrawnPersonal ? '已抽' : '未抽'}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-[8px] font-mono text-[#8D8BA7] uppercase">团队卡:</span>
                                <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded ${
                                  member.hasDrawnTeam ? 'bg-[#A29BFE]/20 text-[#A29BFE]' : 'bg-white/10 text-[#8D8BA7]'
                                }`}>
                                  {member.hasDrawnTeam ? '已抽' : '未抽'}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Individual Reset Buttons */}
                          <div className="flex gap-2 pt-2 border-t border-white/5">
                            <button 
                              onClick={() => handleResetDrawCount(showTeamDetailsModal.id, member.id, member.name, 'personal')}
                              disabled={resettingId === `${member.id}_personal`}
                              className="flex-1 py-1.5 bg-[#A29BFE]/10 border border-[#A29BFE]/20 text-[#A29BFE] rounded-lg text-[9px] font-bold hover:bg-[#A29BFE]/20 hover:scale-[1.02] transition-all flex items-center justify-center gap-1"
                            >
                              {resettingId === `${member.id}_personal` ? (
                                <><div className="w-1 h-1 bg-[#A29BFE] rounded-full animate-pulse" /> 重置中...</>
                              ) : (
                                <><RefreshCw size={10} /> 本周重置个人抽卡次数</>
                              )}
                            </button>
                            <button 
                              onClick={() => handleResetDrawCount(showTeamDetailsModal.id, member.id, member.name, 'team')}
                              disabled={resettingId === `${member.id}_team`}
                              className="flex-1 py-1.5 bg-[#A29BFE]/10 border border-[#A29BFE]/20 text-[#A29BFE] rounded-lg text-[9px] font-bold hover:bg-[#A29BFE]/20 hover:scale-[1.02] transition-all flex items-center justify-center gap-1"
                            >
                              {resettingId === `${member.id}_team` ? (
                                <><div className="w-1 h-1 bg-[#A29BFE] rounded-full animate-pulse" /> 重置中...</>
                              ) : (
                                <><RefreshCw size={10} /> 本周重置团队抽卡次数</>
                              )}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right: Batch Actions & Info */}
                <div className="w-full md:w-72 bg-white/5 p-6 flex flex-col gap-6">
                  <div className="space-y-4">
                    <div className="text-[10px] font-mono text-[#8D8BA7] uppercase tracking-widest">全队批量操作</div>
                    <div className="space-y-2">
                      <button 
                        onClick={() => handleResetTeamDrawCount(showTeamDetailsModal.id, showTeamDetailsModal.members, 'personal')}
                        disabled={resettingId === `team_${showTeamDetailsModal.id}_personal`}
                        className="w-full py-3 bg-gradient-to-r from-[#A29BFE] to-[#7B68EE] text-bg rounded-xl text-xs font-bold hover:brightness-110 hover:scale-[1.02] transition-all shadow-lg shadow-[#A29BFE]/10 flex items-center justify-center gap-2"
                      >
                        {resettingId === `team_${showTeamDetailsModal.id}_personal` ? (
                          <><div className="w-1.5 h-1.5 bg-bg rounded-full animate-pulse" /> 处理中...</>
                        ) : (
                          <><Sparkles size={14} /> 全队本周重置个人抽卡次数</>
                        )}
                      </button>
                      <button 
                        onClick={() => handleResetTeamDrawCount(showTeamDetailsModal.id, showTeamDetailsModal.members, 'team')}
                        disabled={resettingId === `team_${showTeamDetailsModal.id}_team`}
                        className="w-full py-3 bg-gradient-to-r from-[#A29BFE] to-[#7B68EE] text-bg rounded-xl text-xs font-bold hover:brightness-110 hover:scale-[1.02] transition-all shadow-lg shadow-[#A29BFE]/10 flex items-center justify-center gap-2"
                      >
                        {resettingId === `team_${showTeamDetailsModal.id}_team` ? (
                          <><div className="w-1.5 h-1.5 bg-bg rounded-full animate-pulse" /> 处理中...</>
                        ) : (
                          <><Users size={14} /> 全队本周重置团队抽卡次数</>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="mt-auto space-y-4">
                    <div className="text-[10px] font-mono text-[#8D8BA7] uppercase tracking-widest">重置规则说明</div>
                    <ul className="text-[10px] text-[#8D8BA7] space-y-2 leading-relaxed">
                      <li>• 重置后成员可重新进行本周期的抽卡。</li>
                      <li>• 重置不会删除成员已获得的任务卡。</li>
                      <li>• 操作将通过 WebRTC 实时同步至成员端。</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t border-white/5 bg-white/5 flex justify-between items-center">
                <button 
                  onClick={() => handleDeleteTeam(showTeamDetailsModal.id, showTeamDetailsModal.name)}
                  className="px-6 py-2 bg-[#5A2E40] text-white rounded-xl text-xs font-bold hover:bg-[#7A3E50] transition-all flex items-center gap-2"
                >
                  <Trash2 size={14} /> 危险操作：删除该队伍
                </button>
                <button 
                  onClick={() => setShowTeamDetailsModal(null)}
                  className="px-8 py-2 bg-white/10 text-[#F5F5F5] rounded-xl text-xs font-bold hover:bg-white/20 transition-all"
                >
                  关闭弹窗
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {showTeammateId && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-center justify-center p-6"
            onClick={() => setShowTeammateId(null)}
          >
            {(() => {
              const member = state.members.find(m => m.id === showTeammateId);
              if (!member) return null;
              return (
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  className="glass p-8 rounded-3xl w-full max-w-md space-y-6"
                  onClick={e => e.stopPropagation()}
                >
                  <div className="flex items-center gap-4">
                    <img src={member.avatar} className="w-16 h-16 rounded-2xl object-cover" alt="" referrerPolicy="no-referrer" />
                    <div>
                      <h3 className="text-xl font-bold">{member.name}</h3>
                      <p className="text-xs font-mono opacity-50 uppercase tracking-widest">{member.role}</p>
                    </div>
                  </div>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={statsData(member.stats)}>
                        <PolarGrid stroke="#ffffff20" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#ffffff50', fontSize: 10 }} />
                        <Radar
                          name={t.stats.performance}
                          dataKey="A"
                          stroke="var(--color-ink)"
                          fill="var(--color-ink)"
                          fillOpacity={0.3}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                  <p className="text-sm opacity-70 italic">"{member.bio}"</p>
                  <button 
                    onClick={() => setShowTeammateId(null)}
                    className="w-full py-3 bg-white/5 rounded-xl text-xs font-mono hover:bg-white/10 transition-colors"
                  >
                    {t.close}
                  </button>
                </motion.div>
              );
            })()}
          </motion.div>
        )}

        {showPermitColor && (
          <DyeingPermitCard 
            color={showPermitColor} 
            t={t} 
            onClose={() => setShowPermitColor(null)} 
          />
        )}

        {/* Admin Code Modal */}
        {showAdminCodeModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-center justify-center p-6"
            onClick={() => setShowAdminCodeModal(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass p-8 rounded-3xl w-full max-w-sm space-y-6"
              onClick={e => e.stopPropagation()}
            >
              <div className="text-center space-y-2">
                <Shield className="mx-auto text-red-500" size={32} />
                <h3 className="text-xl font-bold">{t.enterAdminCode}</h3>
              </div>
              <form onSubmit={handleAdminAuth} className="space-y-4">
                <input 
                  type="password" 
                  value={adminCode}
                  onChange={e => setAdminCode(e.target.value)}
                  className={`w-full bg-white/5 border ${adminCodeError ? 'border-red-500' : 'border-white/10'} p-3 rounded-xl text-center font-mono text-lg tracking-widest focus:outline-none focus:border-red-500/50`}
                  placeholder="----"
                  autoFocus
                />
                {adminCodeError && <p className="text-red-500 text-center text-[10px] font-mono">{t.adminCodeError}</p>}
                <button 
                  type="submit"
                  className="w-full py-3 bg-red-500 text-white rounded-xl font-mono font-bold hover:bg-red-600 transition-all"
                >
                  {t.adminMode}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}

        {/* Task Create/Edit Modal */}
        {showTaskModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-center justify-center p-6"
            onClick={() => setShowTaskModal(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass p-8 rounded-3xl w-full max-w-md space-y-6"
              onClick={e => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold">{showTaskModal.mode === 'create' ? t.publishTask : t.editTask}</h3>
              <form onSubmit={handleCreateTask} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono opacity-50 uppercase">{t.taskName}</label>
                  <input 
                    name="title"
                    required
                    defaultValue={showTaskModal.task?.title}
                    className="w-full bg-white/5 border border-white/10 p-3 rounded-xl focus:outline-none focus:border-ink text-sm"
                    placeholder={t.taskTitlePlaceholder}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono opacity-50 uppercase">{t.taskDesc}</label>
                  <textarea 
                    name="description"
                    required
                    defaultValue={showTaskModal.task?.description}
                    className="w-full bg-white/5 border border-white/10 p-3 rounded-xl focus:outline-none focus:border-ink text-sm h-24 resize-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono opacity-50 uppercase">{t.taskDeadline}</label>
                    <input 
                      name="deadline"
                      type="date"
                      required
                      defaultValue={showTaskModal.task?.deadline}
                      className="w-full bg-white/5 border border-white/10 p-3 rounded-xl focus:outline-none focus:border-ink text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono opacity-50 uppercase">{t.taskReward}</label>
                    <input 
                      name="reward"
                      required
                      defaultValue={showTaskModal.task?.reward}
                      className="w-full bg-white/5 border border-white/10 p-3 rounded-xl focus:outline-none focus:border-ink text-sm"
                      placeholder={t.rewardPlaceholder}
                    />
                  </div>
                </div>
                <button 
                  type="submit"
                  className="w-full py-3 bg-ink text-bg rounded-xl font-mono font-bold hover:opacity-90 transition-all"
                >
                  {showTaskModal.mode === 'create' ? t.publishTask : t.editTask}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}

        {/* Task Submit Modal */}
        {showSubmitModal && (() => {
          const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'photo' | 'video') => {
            const file = e.target.files?.[0];
            if (!file) return;
            
            if (type === 'photo') {
              if (file.size > 2 * 1024 * 1024) { alert('照片过大'); return; }
              const reader = new FileReader();
              reader.onload = (e) => setSubmitPhoto(e.target?.result as string);
              reader.readAsDataURL(file);
            } else {
              if (file.size > 5 * 1024 * 1024) { alert('视频过大'); return; } // 严格限制
              const reader = new FileReader();
              reader.onload = (e) => {
                const videoEl = document.createElement('video');
                videoEl.src = e.target?.result as string;
                videoEl.onloadedmetadata = () => {
                  setSubmitVideo({ data: e.target?.result as string, duration: videoEl.duration });
                };
              };
              reader.readAsDataURL(file);
            }
          };

          const handleSubmit = (e: React.FormEvent) => {
            e.preventDefault();
            const form = e.target as HTMLFormElement;
            const content = (form.elements.namedItem('content') as HTMLTextAreaElement).value;
            handleSubmitTask(content, submitPhoto, submitVideo?.data, selectedCategory);
            setSubmitPhoto(null);
            setSubmitVideo(null);
          };

          return (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-center justify-center p-6"
              onClick={() => { setShowSubmitModal(null); setSubmitPhoto(null); setSubmitVideo(null); }}
            >
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="glass p-8 rounded-3xl w-full max-w-md space-y-6"
                onClick={e => e.stopPropagation()}
              >
                <div className="space-y-2">
                  <h3 className="text-xl font-bold">{t.submitTask}</h3>
                  <p className="text-sm opacity-60">{showSubmitModal.title}</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono opacity-50 uppercase">任务分类</label>
                    <select 
                      required
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full bg-[#333] border border-[#ff7f50] p-3 rounded-xl focus:outline-none focus:border-ink text-sm text-white"
                    >
                      <option value="">请选择任务作品分类</option>
                      {TASK_CATEGORIES.map(c => <option key={c.label} value={c.label}>{c.label}{c.isQQ ? ' (QQ人倍率×0.8)' : ''}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono opacity-50 uppercase">{t.content}</label>
                    <textarea 
                      name="content"
                      required
                      className="w-full bg-white/5 border border-white/10 p-3 rounded-xl focus:outline-none focus:border-ink text-sm h-32 resize-none"
                      placeholder="..."
                    />
                  </div>
                  <div className="flex gap-2">
                    <input type="file" id="photo-upload" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'photo')} />
                    <label htmlFor="photo-upload" className="flex-1 py-2 bg-white/5 rounded-xl text-center text-[10px] font-mono cursor-pointer hover:bg-white/10">上传照片</label>
                    <input type="file" id="video-upload" accept="video/*" className="hidden" onChange={(e) => handleFileChange(e, 'video')} />
                    <label htmlFor="video-upload" className="flex-1 py-2 bg-white/5 rounded-xl text-center text-[10px] font-mono cursor-pointer hover:bg-white/10">上传视频</label>
                  </div>
                  {submitPhoto && <img src={submitPhoto} className="w-full h-32 object-cover rounded-xl" alt="Preview" />}
                  {submitVideo && <video src={submitVideo.data} className="w-full h-32 object-cover rounded-xl" controls />}
                  <button 
                    type="submit"
                    className="w-full py-3 bg-ink text-bg rounded-xl font-mono font-bold hover:opacity-90 transition-all"
                  >
                    {t.submitTask}
                  </button>
                </form>
              </motion.div>
            </motion.div>
          );
        })()}

        {/* Judge Modal */}
        {showJudgeModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-center justify-center p-6"
            onClick={() => setShowJudgeModal(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass p-8 rounded-3xl w-full max-w-md space-y-6"
              onClick={e => e.stopPropagation()}
            >
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-bold">{t.judge}</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono bg-[#333] text-white px-2 py-1 rounded">{showJudgeModal.category}</span>
                    {showJudgeModal.isQQPerson && <span className="text-[10px] text-[#ff7f50]">QQ人倍率×0.8</span>}
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono opacity-50 uppercase">积分</label>
                  <input 
                    type="number"
                    id="score-input"
                    defaultValue={Math.floor((TASK_CATEGORIES.find(c => c.label === showJudgeModal.category)?.baseScore || 0) * (showJudgeModal.isQQPerson ? 0.8 : 1))}
                    className="w-full bg-[#333] border border-[#ff7f50] p-3 rounded-xl focus:outline-none focus:border-ink text-sm text-white"
                  />
                </div>
                <span className="text-[10px] font-mono opacity-40">{showJudgeModal.userName}</span>
                <div className="bg-white/5 p-4 rounded-xl border border-white/10 max-h-48 overflow-y-auto space-y-2">
                  <p className="text-sm opacity-80 whitespace-pre-wrap">{showJudgeModal.content}</p>
                  {showJudgeModal.photo && <img src={showJudgeModal.photo} className="w-full h-32 object-cover rounded-xl" alt="Task" />}
                  {showJudgeModal.video && <video src={showJudgeModal.video} className="w-full h-32 object-cover rounded-xl" controls />}
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-mono opacity-50 uppercase">{t.comment}</label>
                  <textarea 
                    id="judge-comment"
                    className="w-full bg-white/5 border border-white/10 p-3 rounded-xl focus:outline-none focus:border-ink text-sm h-20 resize-none"
                    placeholder="..."
                  />
                </div>
                <div className="flex gap-4">
                  <button 
                    onClick={() => {
                      const comment = (document.getElementById('judge-comment') as HTMLTextAreaElement).value;
                      const score = parseInt((document.getElementById('score-input') as HTMLInputElement).value);
                      handleJudgeTask('passed', comment, score);
                    }}
                    className="flex-1 py-3 bg-green-500 text-white rounded-xl font-mono font-bold hover:bg-green-600 transition-all flex items-center justify-center gap-2"
                  >
                    <Check size={16} /> {t.pass}
                  </button>
                  <button 
                    onClick={() => {
                      const comment = (document.getElementById('judge-comment') as HTMLTextAreaElement).value;
                      handleJudgeTask('rejected', comment);
                    }}
                    className="flex-1 py-3 bg-orange-500 text-white rounded-xl font-mono font-bold hover:bg-orange-600 transition-all flex items-center justify-center gap-2"
                  >
                    <X size={16} /> {t.reject}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

