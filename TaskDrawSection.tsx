import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Users, Clock, Check, AlertCircle, RefreshCw } from 'lucide-react';
import { Task, UserProfile, SyncEvent } from '../types';
import { safeSetItem, safeGetItem, safeRemoveItem } from '../utils/storage';

interface TaskDrawSectionProps {
  userProfile: UserProfile | null;
  team: any;
  onDrawTeamCard: (senderName: string, card: Task) => void;
  onSyncToTasks: (task: Task) => void;
  onEvent?: (event: SyncEvent) => void;
  lastEvent?: SyncEvent | null;
  onUpdateProfile: (profile: UserProfile) => void;
}

const PERSONAL_POOL: Omit<Task, 'id' | 'completed'>[] = [
  { title: '个人练习：指法强化', description: '连续练习指法 30 分钟，并记录视频。', reward: '随机颜料 1-3 瓶', type: 'personal', deadline: '本周内', priority: 'medium' },
  { title: '个人创作：灵感捕捉', description: '在笔记本上记录 3 个旋律片段。', reward: '随机颜料 1-3 瓶', type: 'personal', deadline: '本周内', priority: 'medium' },
  { title: '个人修养：乐理学习', description: '阅读并理解一个复杂的乐理概念。', reward: '随机颜料 1-3 瓶', type: 'personal', deadline: '本周内', priority: 'low' },
  { title: '个人挑战：速弹练习', description: '尝试以 120% 的速度弹奏一段熟悉的旋律。', reward: '随机颜料 1-3 瓶', type: 'personal', deadline: '本周内', priority: 'high' },
  { title: '个人审美：名曲赏析', description: '完整听完一张经典专辑并写下简评。', reward: '随机颜料 1-3 瓶', type: 'personal', deadline: '本周内', priority: 'low' },
];

const TEAM_POOL: Omit<Task, 'id' | 'completed'>[] = [
  { title: '团队合练：默契考验', description: '全队成员共同完成一首曲目的排练。', reward: '全队随机颜料每人 1 份', type: 'team', deadline: '本周内', priority: 'high' },
  { title: '团队演出：街头快闪', description: '在虚拟场景中进行一次 10 分钟的演出。', reward: '全队随机颜料每人 1 份', type: 'team', deadline: '本周内', priority: 'medium' },
  { title: '团队创作：共同谱曲', description: '全队成员每人贡献一段旋律并组合成曲。', reward: '全队随机颜料每人 1 份', type: 'team', deadline: '本周内', priority: 'medium' },
  { title: '团队宣传：粉丝互动', description: '在社交平台上发布一段团队排练花絮。', reward: '全队随机颜料每人 1 份', type: 'team', deadline: '本周内', priority: 'low' },
  { title: '团队建设：风格研讨', description: '全队讨论并确定下一阶段的演出风格。', reward: '全队随机颜料每人 1 份', type: 'team', deadline: '本周内', priority: 'low' },
];

const CYCLE_DURATION = 14 * 24 * 60 * 60 * 1000; // 2 weeks in ms

export const TaskDrawSection: React.FC<TaskDrawSectionProps> = ({ 
  userProfile, 
  team, 
  onDrawTeamCard, 
  onSyncToTasks,
  lastEvent,
  onUpdateProfile
}) => {
  const [activeTab, setActiveTab] = useState<'personal' | 'team'>('personal');
  const [personalCards, setPersonalCards] = useState<Task[]>([]);
  const [teamCards, setTeamCards] = useState<Task[]>([]);
  const [nextCycleTime, setNextCycleTime] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [hasDrawnPersonal, setHasDrawnPersonal] = useState(userProfile?.hasDrawnPersonal || false);
  const [hasDrawnTeam, setHasDrawnTeam] = useState(userProfile?.hasDrawnTeam || false);
  const [syncedTaskIds, setSyncedTaskIds] = useState<Set<string>>(new Set());

  // Animation States
  const [isDrawing, setIsDrawing] = useState(false);
  const [showRipple, setShowRipple] = useState(false);
  const [drawNotification, setDrawNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [teamSyncBar, setTeamSyncBar] = useState<string | null>(null);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const lastProcessedEventRef = useRef<SyncEvent | null>(null);

  // Sync draw status with profile
  useEffect(() => {
    if (userProfile && (userProfile.hasDrawnPersonal !== hasDrawnPersonal || userProfile.hasDrawnTeam !== hasDrawnTeam)) {
      onUpdateProfile({
        ...userProfile,
        hasDrawnPersonal,
        hasDrawnTeam
      });
    }
  }, [hasDrawnPersonal, hasDrawnTeam, userProfile?.id, onUpdateProfile]);

  // Fallback detection: if profile says we haven't drawn but local state says we have (Admin reset fallback)
  useEffect(() => {
    if (userProfile) {
      if (userProfile.hasDrawnPersonal === false && hasDrawnPersonal === true) {
        setHasDrawnPersonal(false);
        safeSetItem('draw_card_personal_count', '0');
      }
      if (userProfile.hasDrawnTeam === false && hasDrawnTeam === true) {
        setHasDrawnTeam(false);
        safeSetItem('draw_card_team_count', '0');
      }
    }
  }, [userProfile?.hasDrawnPersonal, userProfile?.hasDrawnTeam]);

  // Load data from LocalStorage
  useEffect(() => {
    try {
      const savedPersonal = safeGetItem('draw_card_personal_cards');
      const savedTeam = safeGetItem('draw_card_team_cards');
      const savedCycle = safeGetItem('draw_card_cycle_timestamp');
      const savedSynced = safeGetItem('draw_card_synced_ids');

      if (savedPersonal) setPersonalCards(JSON.parse(savedPersonal));
      if (savedTeam) setTeamCards(JSON.parse(savedTeam));
      if (savedSynced) setSyncedTaskIds(new Set(JSON.parse(savedSynced)));

      let cycleStart = savedCycle ? parseInt(savedCycle) : 0;
      const now = Date.now();

      if (!cycleStart || now >= cycleStart + CYCLE_DURATION) {
        cycleStart = now;
        safeSetItem('draw_card_cycle_timestamp', cycleStart.toString());
        setHasDrawnPersonal(false);
        setHasDrawnTeam(false);
        safeSetItem('draw_card_personal_count', '0');
        safeSetItem('draw_card_team_count', '0');
      } else {
        const pCount = parseInt(safeGetItem('draw_card_personal_count') || '0');
        const tCount = parseInt(safeGetItem('draw_card_team_count') || '0');
        setHasDrawnPersonal(pCount > 0);
        setHasDrawnTeam(tCount > 0);
      }
      setNextCycleTime(cycleStart + CYCLE_DURATION);
    } catch (e) {
      console.error('LocalStorage read error:', e);
    }
  }, []);

  // Timer for countdown
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      const diff = nextCycleTime - now;

      if (diff <= 0) {
        const newStart = now;
        setNextCycleTime(newStart + CYCLE_DURATION);
        safeSetItem('draw_card_cycle_timestamp', newStart.toString());
        setHasDrawnPersonal(false);
        setHasDrawnTeam(false);
        safeSetItem('draw_card_personal_count', '0');
        safeSetItem('draw_card_team_count', '0');
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft(`${days}天 ${hours}时 ${mins}分 ${secs}秒`);
    }, 1000);

    return () => clearInterval(timer);
  }, [nextCycleTime]);

  // Handle incoming team cards and reset events
  useEffect(() => {
    if (!lastEvent || lastEvent === lastProcessedEventRef.current) return;
    lastProcessedEventRef.current = lastEvent;

    if (lastEvent.type === 'DRAW_TEAM_CARD') {
      const { senderName, card } = lastEvent;
      try {
        setTeamCards(prev => {
          if (prev.some(c => c.id === card.id)) return prev;
          const newCards = [card, ...prev];
          safeSetItem('draw_card_team_cards', JSON.stringify(newCards));
          return newCards;
        });
        
        setTeamSyncBar(`${senderName} 抽中团队任务卡，已同步全队`);
        setTimeout(() => setTeamSyncBar(null), 5000);
      } catch (e) {
        console.error('Team card sync error:', e);
        const temp = JSON.parse(safeGetItem('draw_card_team_temp') || '[]');
        temp.push(card);
        safeSetItem('draw_card_team_temp', JSON.stringify(temp));
        
        setDrawNotification({ message: '团队卡同步失败，已缓存', type: 'error' });
        setTimeout(() => setDrawNotification(null), 2000);
      }
    } else if (lastEvent.type === 'RESET_DRAW_COUNT') {
      const { targetUserId, resetType } = lastEvent;
      if (userProfile && targetUserId === userProfile.id) {
        try {
          if (resetType === 'personal' || resetType === 'both') {
            setHasDrawnPersonal(false);
            safeSetItem('draw_card_personal_count', '0');
          }
          if (resetType === 'team' || resetType === 'both') {
            setHasDrawnTeam(false);
            safeSetItem('draw_card_team_count', '0');
          }
          
          // Update reset flag and cycle count as requested
          safeSetItem('draw_card_reset_flag', 'true');
          const currentCount = parseInt(safeGetItem('draw_card_cycle_count') || '0');
          safeSetItem('draw_card_cycle_count', (currentCount + 1).toString());

          setDrawNotification({ message: '管理员已重置您的本周抽卡次数', type: 'success' });
          setTimeout(() => setDrawNotification(null), 3000);
        } catch (e) {
          console.error('Reset draw count error:', e);
        }
      }
    }
  }, [lastEvent, userProfile]);

  const drawCard = async (type: 'personal' | 'team') => {
    if (type === 'personal' && hasDrawnPersonal) return;
    if (type === 'team' && hasDrawnTeam) return;
    if (isDrawing) return;

    setIsDrawing(true);
    
    // 0.5s pre-draw loader
    await new Promise(resolve => setTimeout(resolve, 500));

    const pool = type === 'personal' ? PERSONAL_POOL : TEAM_POOL;
    const randomIndex = Math.floor(Math.random() * pool.length);
    const baseCard = pool[randomIndex];
    const newCard: Task = {
      ...baseCard,
      id: `draw_${type}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      completed: false,
      category: '抽卡任务'
    };

    try {
      if (type === 'personal') {
        const newCards = [newCard, ...personalCards];
        setPersonalCards(newCards);
        safeSetItem('draw_card_personal_cards', JSON.stringify(newCards));
        setHasDrawnPersonal(true);
        safeSetItem('draw_card_personal_count', '1');
      } else {
        const newCards = [newCard, ...teamCards];
        setTeamCards(newCards);
        safeSetItem('draw_card_team_cards', JSON.stringify(newCards));
        setHasDrawnTeam(true);
        safeSetItem('draw_card_team_count', '1');
        
        if (userProfile) {
          onDrawTeamCard(userProfile.name, newCard);
        }
      }

      setIsDrawing(false);
      setShowRipple(true);
      setTimeout(() => setShowRipple(false), 600);
      
      setDrawNotification({ message: `获得「${newCard.title}」卡`, type: 'success' });
      setTimeout(() => setDrawNotification(null), 2000);

    } catch (e) {
      console.error('Draw card error:', e);
      setIsDrawing(false);
      setDrawNotification({ message: '抽卡失败，请重试', type: 'error' });
      setTimeout(() => setDrawNotification(null), 2000);
    }
  };

  const syncToTasks = async (card: Task) => {
    if (syncedTaskIds.has(card.id) || syncingId) return;

    setSyncingId(card.id);
    
    // Small delay for animation
    await new Promise(resolve => setTimeout(resolve, 800));

    try {
      onSyncToTasks(card);
      const newSynced = new Set(syncedTaskIds);
      newSynced.add(card.id);
      setSyncedTaskIds(newSynced);
      safeSetItem('draw_card_synced_ids', JSON.stringify(Array.from(newSynced)));
      
      setSyncingId(null);
    } catch (e) {
      console.error('Sync to tasks error:', e);
      setSyncingId(null);
      setDrawNotification({ message: '同步失败，请重试', type: 'error' });
      setTimeout(() => setDrawNotification(null), 2000);
    }
  };

  const isCycleActive = Date.now() < nextCycleTime;

  return (
    <div className="glass p-6 rounded-3xl space-y-6 flex flex-col h-full relative overflow-hidden">
      {/* Team Sync Bar */}
      <AnimatePresence>
        {teamSyncBar && (
          <motion.div 
            initial={{ y: -40 }}
            animate={{ y: 0 }}
            exit={{ y: -40 }}
            className="absolute top-0 left-0 right-0 bg-[#A29BFE]/10 border-b border-[#A29BFE]/20 h-8 flex items-center overflow-hidden z-20"
          >
            <div className="whitespace-nowrap animate-scroll-text text-[#A29BFE] text-[10px] font-mono font-bold w-full text-center">
              {teamSyncBar}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-ink flex items-center gap-2">
          <Sparkles className="text-[#A29BFE]" size={18} />
          任务抽卡
        </h2>
        <div className="flex items-center gap-2 text-ink/40 text-[10px] font-mono">
          <Clock size={12} />
          {isCycleActive && (hasDrawnPersonal && (team ? hasDrawnTeam : true)) ? (
            <span className="animate-color-cycle">本周期已抽满</span>
          ) : (
            <span className="animate-color-cycle">下次抽卡: {timeLeft}</span>
          )}
        </div>
      </div>

      <div className="flex gap-4 border-b border-white/5 pb-2">
        <button 
          onClick={() => setActiveTab('personal')}
          className={`px-3 py-1.5 rounded-xl transition-all text-xs font-bold ${
            activeTab === 'personal' 
              ? 'bg-[#A29BFE]/20 text-[#A29BFE] border border-[#A29BFE]/30' 
              : 'text-ink/40 hover:text-ink/60'
          }`}
        >
          个人任务卡池
        </button>
        {team && (
          <button 
            onClick={() => setActiveTab('team')}
            className={`px-3 py-1.5 rounded-xl transition-all text-xs font-bold ${
              activeTab === 'team' 
                ? 'bg-[#A29BFE]/20 text-[#A29BFE] border border-[#A29BFE]/30' 
                : 'text-ink/40 hover:text-ink/60'
            }`}
          >
            团队任务卡池
          </button>
        )}
      </div>

      <div className="flex-1 flex flex-col gap-6 overflow-hidden">
        {/* Draw Button Area */}
        <div className="flex flex-col items-center justify-center p-6 bg-white/5 rounded-2xl border border-white/5 relative overflow-hidden">
          {/* Ripple Effect */}
          {showRipple && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-20 h-20 bg-[#A29BFE]/30 rounded-full animate-ripple" />
            </div>
          )}

          <AnimatePresence mode="wait">
            {isDrawing ? (
              <motion.div 
                key="drawing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-3"
              >
                <div className="w-10 h-10 border-2 border-[#A29BFE]/30 border-t-[#A29BFE] rounded-full animate-rotate-loader" />
                <p className="text-[#A29BFE] text-[10px] font-mono animate-pulse">正在抽卡...</p>
              </motion.div>
            ) : (activeTab === 'personal' ? hasDrawnPersonal : hasDrawnTeam) ? (
              <motion.div 
                key="drawn"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="text-center space-y-3"
              >
                <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto">
                  <Check className="text-[#A29BFE]/50" size={24} />
                </div>
                <p className="text-ink/30 text-[10px] font-mono uppercase tracking-widest">本周期已抽满</p>
              </motion.div>
            ) : (
              <motion.div 
                key="draw-btn"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="text-center space-y-4"
              >
                <motion.div 
                  whileHover={{ scale: 1.05, rotate: 5 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-16 h-16 bg-gradient-to-br from-[#A29BFE]/20 to-[#7B68EE]/20 rounded-2xl flex items-center justify-center mx-auto border border-[#A29BFE]/30 shadow-lg shadow-[#A29BFE]/5 cursor-pointer"
                  onClick={() => drawCard(activeTab)}
                >
                  {activeTab === 'personal' ? <Sparkles className="text-[#A29BFE]" size={32} /> : <Users className="text-[#A29BFE]" size={32} />}
                </motion.div>
                <motion.button 
                  whileHover={{ scale: 1.05, brightness: 1.1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => drawCard(activeTab)}
                  className="px-6 py-2.5 bg-[#A29BFE] text-bg rounded-xl font-bold text-xs transition-all shadow-lg shadow-[#A29BFE]/20"
                >
                  {activeTab === 'personal' ? '抽取个人卡' : '抽取团队卡'}
                </motion.button>
                <p className="text-ink/30 text-[8px] font-mono uppercase tracking-widest">零消耗 · 每两周一次</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Cards Display Area */}
        <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              {(activeTab === 'personal' ? personalCards : teamCards).length === 0 ? (
                <div className="h-32 flex flex-col items-center justify-center text-ink/20 py-8 border-2 border-dashed border-white/5 rounded-2xl animate-breathe">
                  <AlertCircle size={32} className="mb-2 opacity-20" />
                  <p className="text-[10px] font-mono uppercase tracking-widest">暂无抽卡记录</p>
                </div>
              ) : (
                (activeTab === 'personal' ? personalCards : teamCards).map((card, idx) => (
                  <motion.div 
                    key={card.id}
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ 
                      opacity: 1, 
                      x: 0,
                      y: idx === 0 && showRipple ? [0, -10, 0] : 0,
                      rotate: idx === 0 && showRipple ? [0, 3, -3, 0] : 0
                    }}
                    transition={{ 
                      delay: idx * 0.05,
                      y: { duration: 0.4, ease: "easeOut" },
                      rotate: { duration: 0.4, ease: "easeInOut" }
                    }}
                    className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3 group hover:border-[#A29BFE]/30 transition-colors"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className={`text-[8px] px-1.5 py-0.5 rounded font-mono ${
                          card.priority === 'high' ? 'bg-red-500/20 text-red-400' :
                          card.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-blue-500/20 text-blue-400'
                        }`}>
                          {card.priority.toUpperCase()}
                        </span>
                        <span className="text-[8px] text-ink/30 font-mono uppercase tracking-widest">{card.type === 'personal' ? '个人' : '团队'}</span>
                      </div>
                      <h3 className="text-ink font-bold text-sm leading-tight group-hover:text-[#A29BFE] transition-colors">{card.title}</h3>
                      <p className="text-ink/60 text-[10px] leading-relaxed line-clamp-2">{card.description}</p>
                    </div>
                    
                    <div className="pt-3 border-t border-white/5 space-y-3">
                      <div className="flex items-center justify-between text-[9px] font-mono">
                        <span className="text-ink/30 uppercase tracking-widest">奖励:</span>
                        <span className="text-[#A29BFE]">{card.reward}</span>
                      </div>
                      <button 
                        onClick={() => syncToTasks(card)}
                        disabled={syncedTaskIds.has(card.id) || syncingId === card.id}
                        className={`w-full py-2 rounded-xl text-[10px] font-bold transition-all flex items-center justify-center gap-1.5 ${
                          syncedTaskIds.has(card.id)
                            ? 'bg-white/5 text-ink/20 cursor-not-allowed'
                            : syncingId === card.id
                            ? 'bg-[#A29BFE]/5 text-[#A29BFE] cursor-wait'
                            : 'bg-[#A29BFE]/10 text-[#A29BFE] hover:bg-[#A29BFE]/20 border border-[#A29BFE]/20'
                        }`}
                      >
                        {syncedTaskIds.has(card.id) ? (
                          <><Check size={10} /> 已同步</>
                        ) : syncingId === card.id ? (
                          <>
                            <div className="w-1 h-1 bg-[#A29BFE] rounded-full animate-pulse" />
                            同步中...
                          </>
                        ) : (
                          <><RefreshCw size={10} /> 同步到任务列表</>
                        )}
                      </button>
                    </div>
                  </motion.div>
                ))
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Draw Notification Toast */}
      <AnimatePresence>
        {drawNotification && (
          <motion.div 
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className={`absolute bottom-6 left-6 right-6 p-3 rounded-xl border flex items-center justify-center gap-2 z-30 shadow-2xl ${
              drawNotification.type === 'success' 
                ? 'bg-[#2D2B40] border-[#A29BFE]/50 text-[#A29BFE]' 
                : 'bg-[#2D2B40] border-red-500/50 text-red-400'
            }`}
          >
            {drawNotification.type === 'success' ? <Sparkles size={14} /> : <AlertCircle size={14} />}
            <span className="text-xs font-bold">{drawNotification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
