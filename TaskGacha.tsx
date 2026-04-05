import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { safeSetItem, safeGetItem, safeRemoveItem } from '../utils/storage';
import { 
  Gamepad2, 
  X, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle,
  Clock,
  Coins,
  Users,
  Send
} from 'lucide-react';

interface GachaCard {
  id: string;
  name: string;
  type: 'personal' | 'team';
  requirement: string;
  baseScore: number;
  drawnAt: number;
  synced?: boolean;
}

interface TaskGachaProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: any;
  teamInfo: any;
  onSyncTask: (card: GachaCard) => void;
  onUpdatePaint: (amount: number) => void;
  broadcastSync?: (event: any) => void;
}

const PERSONAL_POOL = [
  { name: '单人练习：音阶往复', requirement: '录制一段 30 秒的音阶练习视频', baseScore: 10 },
  { name: '单人练习：节奏稳固', requirement: '使用节拍器进行 15 分钟的基础节奏练习', baseScore: 12 },
  { name: '灵感捕捉：随笔旋律', requirement: '记录一段不少于 4 小节的原创旋律片段', baseScore: 15 },
  { name: '器材保养：深度清洁', requirement: '拍摄一张清洁乐器前后的对比照片', baseScore: 8 },
  { name: '理论学习：乐理笔记', requirement: '分享一张今日学习乐理知识的手写笔记照片', baseScore: 10 },
  { name: '单人练习：高难片段', requirement: '攻克一段曲目中的难点，录制成功演奏的视频', baseScore: 18 },
  { name: '形象管理：演出服构思', requirement: '绘制或分享一张下场演出的服装搭配草图', baseScore: 12 },
  { name: '体能训练：舞台耐力', requirement: '进行 20 分钟的有氧运动以提升舞台表现力', baseScore: 15 },
];

const TEAM_POOL = [
  { name: '合奏磨合：经典翻唱', requirement: '全员参与，录制一段 1 分钟的经典曲目合奏片段', baseScore: 25 },
  { name: '团队会议：企划讨论', requirement: '全员在线，讨论并记录下一次演出的主题与曲目单', baseScore: 20 },
  { name: '默契挑战：节奏同步', requirement: '两名及以上成员配合，完成一段对点节奏练习', baseScore: 22 },
  { name: '团队宣传：社交媒体', requirement: '共同构思并发布一条乐队动态，截图留存', baseScore: 18 },
  { name: '原创攻坚：编曲优化', requirement: '针对一段原创 Demo 提出至少三条具体的修改建议', baseScore: 30 },
  { name: '团队建设：共同赏析', requirement: '全员一起观看并讨论一场专业乐队的现场演出录像', baseScore: 15 },
  { name: '合奏磨合：动态平衡', requirement: '练习调整各乐器音量比例，录制一段平衡后的音频', baseScore: 28 },
];

export const TaskGacha: React.FC<TaskGachaProps> = ({ 
  isOpen, 
  onClose, 
  userProfile, 
  teamInfo,
  onSyncTask,
  onUpdatePaint,
  broadcastSync
}) => {
  const [activeTab, setActiveTab] = useState<'personal' | 'team'>('personal');
  const [personalCards, setPersonalCards] = useState<GachaCard[]>([]);
  const [teamCards, setTeamCards] = useState<GachaCard[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [lastDrawTime, setLastDrawTime] = useState<number>(0);

  // Load data from LocalStorage with try-catch
  useEffect(() => {
    if (!isOpen) return;
    
    try {
      const cycle = safeGetItem('draw_card_cycle');
      if (cycle) setLastDrawTime(parseInt(cycle));

      const personal = safeGetItem('draw_personal_cards');
      if (personal) setPersonalCards(JSON.parse(personal));

      const team = safeGetItem('draw_team_cards');
      if (team) setTeamCards(JSON.parse(team));
      
      // Check for temp team cards and try to sync
      const temp = safeGetItem('draw_team_temp');
      if (temp && broadcastSync && teamInfo) {
        const tempCards = JSON.parse(temp);
        if (tempCards.length > 0) {
          broadcastSync({ type: 'GACHA_SYNC_TEAM', cards: tempCards });
          safeRemoveItem('draw_team_temp');
        }
      }
    } catch (e) {
      setError('数据加载失败，请刷新重试');
    }
  }, [isOpen, broadcastSync, teamInfo]);

  // Save data to LocalStorage with try-catch
  const saveData = useCallback((key: string, data: any) => {
    try {
      safeSetItem(key, JSON.stringify(data));
    } catch (e) {
      setMessage({ text: '存储失败，空间可能已满', type: 'error' });
    }
  }, []);

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'info') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleDraw = () => {
    if (loading) return;
    
    // Check cycle (2 weeks = 14 days = 1209600000 ms)
    const now = Date.now();
    const TWO_WEEKS = 14 * 24 * 60 * 60 * 1000;
    // For testing/demo purposes, we might want to skip this or make it shorter, 
    // but the requirement says "every 2 weeks automatically open once".
    // Actually, "每2周自动开启1次" usually means a cooldown.
    if (lastDrawTime && now - lastDrawTime < TWO_WEEKS) {
      const remainingDays = Math.ceil((TWO_WEEKS - (now - lastDrawTime)) / (24 * 60 * 60 * 1000));
      showToast(`抽卡冷却中，还剩 ${remainingDays} 天`, 'info');
      return;
    }

    // Check paint count
    let currentPaint = 0;
    try {
      // The requirement says "read from existing paintCount field"
      // In App.tsx, it's userProfile.userPaintCount or state.members[...].userPaintCount
      currentPaint = userProfile?.userPaintCount || 0;
    } catch (e) {
      showToast('数据异常，无法抽卡', 'error');
      return;
    }

    if (currentPaint < 5) {
      showToast('颜料不足（需5瓶）', 'error');
      return;
    }

    setLoading(true);
    
    // Simulate gacha animation delay
    setTimeout(() => {
      try {
        const pool = activeTab === 'personal' ? PERSONAL_POOL : TEAM_POOL;
        const randomItem = pool[Math.floor(Math.random() * pool.length)];
        
        const newCard: GachaCard = {
          id: Math.random().toString(36).substr(2, 9),
          name: randomItem.name,
          type: activeTab,
          requirement: randomItem.requirement,
          baseScore: randomItem.baseScore,
          drawnAt: Date.now(),
          synced: false
        };

        if (activeTab === 'personal') {
          const updated = [newCard, ...personalCards];
          setPersonalCards(updated);
          saveData('draw_personal_cards', updated);
        } else {
          const updated = [newCard, ...teamCards];
          setTeamCards(updated);
          saveData('draw_team_cards', updated);
          
          // Sync team card
          if (broadcastSync && teamInfo) {
            try {
              broadcastSync({ type: 'GACHA_NEW_CARD', card: newCard });
            } catch (e) {
              // Fallback to temp storage
              const temp = JSON.parse(safeGetItem('draw_team_temp') || '[]');
              temp.push(newCard);
              safeSetItem('draw_team_temp', JSON.stringify(temp));
            }
          }
        }

        // Update paint count and cycle
        onUpdatePaint(-5);
        setLastDrawTime(now);
        safeSetItem('draw_card_cycle', now.toString());

        showToast(`抽卡成功：${newCard.name}`, 'success');
      } catch (e) {
        showToast('抽卡过程出错', 'error');
      } finally {
        setLoading(false);
      }
    }, 1000);
  };

  const handleSyncToTasks = (card: GachaCard) => {
    if (card.synced) {
      showToast('该任务已同步', 'info');
      return;
    }

    try {
      onSyncTask(card);
      
      // Update local state
      if (card.type === 'personal') {
        const updated = personalCards.map(c => c.id === card.id ? { ...c, synced: true } : c);
        setPersonalCards(updated);
        saveData('draw_personal_cards', updated);
      } else {
        const updated = teamCards.map(c => c.id === card.id ? { ...c, synced: true } : c);
        setTeamCards(updated);
        saveData('draw_team_cards', updated);
      }
      
      showToast('已同步到任务列表', 'success');
    } catch (e) {
      showToast('同步失败', 'error');
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
        onClick={onClose}
      >
        <motion.div 
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="relative bg-[#1a1a1a] border-2 border-[#ff7f50] w-full max-w-2xl max-h-[90vh] rounded-xl shadow-[0_0_30px_rgba(255,127,80,0.2)] overflow-hidden flex flex-col"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-6 border-b border-white/10 flex items-center justify-between bg-[#222]">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#ff7f50]/10 rounded-lg">
                <Gamepad2 className="text-[#ff7f50]" size={24} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white tracking-tighter">任务抽卡 <span className="text-[10px] font-mono opacity-50 ml-2">TASK GACHA</span></h2>
                <p className="text-[10px] text-[#ff7f50] font-mono uppercase tracking-widest">Retro Rock Edition</p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-white/5 rounded-full transition-colors text-white/50 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex p-2 bg-[#111] gap-2">
            <button 
              onClick={() => setActiveTab('personal')}
              className={`flex-1 py-3 rounded-lg font-mono text-xs transition-all border ${
                activeTab === 'personal' 
                ? 'border-[#ff7f50] text-[#ff7f50] bg-[#ff7f50]/5' 
                : 'border-white/5 text-white/40 hover:bg-white/5'
              }`}
            >
              个人任务卡池
            </button>
            {teamInfo && (
              <button 
                onClick={() => setActiveTab('team')}
                className={`flex-1 py-3 rounded-lg font-mono text-xs transition-all border ${
                  activeTab === 'team' 
                  ? 'border-[#ff7f50] text-[#ff7f50] bg-[#ff7f50]/5' 
                  : 'border-white/5 text-white/40 hover:bg-white/5'
                }`}
              >
                团队任务卡池
              </button>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
            {error ? (
              <div className="h-64 flex flex-col items-center justify-center space-y-4 text-center">
                <AlertCircle className="text-red-500" size={48} />
                <p className="text-white/70 font-mono">{error}</p>
                <button 
                  onClick={() => window.location.reload()}
                  className="px-6 py-2 bg-white/5 border border-white/10 rounded-lg text-xs font-mono hover:bg-white/10"
                >
                  刷新重试
                </button>
              </div>
            ) : (
              <>
                {/* Draw Action */}
                <div className="glass p-8 rounded-2xl border-[#ff7f50]/20 flex flex-col items-center space-y-6 bg-gradient-to-b from-white/5 to-transparent">
                  <div className="text-center space-y-2">
                    <h3 className="text-lg font-bold text-white">消耗 5 瓶颜料进行抽取</h3>
                    <p className="text-xs text-white/50 font-mono">当前拥有: {userProfile?.userPaintCount || 0} 瓶</p>
                  </div>
                  
                  <button 
                    onClick={handleDraw}
                    disabled={loading}
                    className={`relative group px-12 py-4 bg-[#ff7f50] text-black font-bold rounded-xl transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:scale-100 shadow-[0_4px_0_rgb(200,80,40)] active:shadow-none active:translate-y-1`}
                  >
                    {loading ? (
                      <div className="flex items-center gap-3">
                        <RefreshCw className="animate-spin" size={20} />
                        <span>抽取中...</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <Gamepad2 size={20} />
                        <span>立即抽取</span>
                      </div>
                    )}
                  </button>
                  
                  {lastDrawTime > 0 && (
                    <p className="text-[10px] font-mono text-white/30 flex items-center gap-2">
                      <Clock size={10} /> 上次抽取: {new Date(lastDrawTime).toLocaleString()}
                    </p>
                  )}
                </div>

                {/* History */}
                <div className="space-y-4">
                  <h3 className="text-xs font-mono text-white/40 uppercase tracking-widest flex items-center gap-2">
                    {activeTab === 'personal' ? <Users size={12} /> : <Users size={12} />}
                    {activeTab === 'personal' ? '已抽取的个人卡片' : '已抽取的团队卡片'}
                  </h3>
                  
                  <div className="grid grid-cols-1 gap-3">
                    {(activeTab === 'personal' ? personalCards : teamCards).length === 0 ? (
                      <div className="h-32 flex flex-col items-center justify-center border-2 border-dashed border-white/5 rounded-2xl opacity-20">
                        <p className="text-xs font-mono">暂无卡片</p>
                      </div>
                    ) : (
                      (activeTab === 'personal' ? personalCards : teamCards).map(card => (
                        <div key={card.id} className="bg-[#222] border border-white/5 p-4 rounded-xl flex items-center justify-between group hover:border-[#ff7f50]/30 transition-colors">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-white">{card.name}</span>
                              <span className="text-[8px] font-mono px-1.5 py-0.5 rounded bg-white/5 text-white/40 border border-white/10 uppercase">
                                {card.type}
                              </span>
                            </div>
                            <p className="text-xs text-white/50">{card.requirement}</p>
                            <div className="flex items-center gap-3 pt-1">
                              <span className="text-[10px] font-mono text-[#ff7f50] flex items-center gap-1">
                                <Coins size={10} /> 基础积分: {card.baseScore}
                              </span>
                              <span className="text-[10px] font-mono text-white/20">
                                {new Date(card.drawnAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                          
                          <button 
                            onClick={() => handleSyncToTasks(card)}
                            disabled={card.synced}
                            className={`px-4 py-2 rounded-lg font-mono text-[10px] transition-all flex items-center gap-2 ${
                              card.synced 
                              ? 'bg-green-500/10 text-green-500 border border-green-500/20' 
                              : 'bg-white/5 text-white hover:bg-white/10 border border-white/10'
                            }`}
                          >
                            {card.synced ? <CheckCircle2 size={12} /> : <Send size={12} />}
                            {card.synced ? '已同步' : '同步到任务'}
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Toast Message */}
          <AnimatePresence>
            {message && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="absolute bottom-6 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full shadow-2xl z-[1000] flex items-center gap-3 border"
                style={{ 
                  backgroundColor: message.type === 'error' ? '#451a1a' : message.type === 'success' ? '#1a451a' : '#1a1a1a',
                  borderColor: message.type === 'error' ? '#ff4444' : message.type === 'success' ? '#44ff44' : '#ff7f50',
                  color: message.type === 'error' ? '#ffcccc' : message.type === 'success' ? '#ccffcc' : '#ffffff'
                }}
              >
                {message.type === 'error' ? <AlertCircle size={16} /> : message.type === 'success' ? <CheckCircle2 size={16} /> : <RefreshCw size={16} />}
                <span className="text-xs font-mono font-bold">{message.text}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
