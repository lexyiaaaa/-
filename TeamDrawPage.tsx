import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, RefreshCw, AlertCircle, Users, Tag, Quote } from 'lucide-react';
import { safeSetItem, safeGetItem } from '../utils/storage';
import { UserProfile } from '../types';

interface TeamDrawPageProps {
  teams: any[];
  currentTeamId?: string;
  isTeamed: boolean;
  userProfile: UserProfile | null;
  drawnTeamList: string[];
  onDrawSuccess: (opponent: any, drawIndex: number) => void;
  onClose: () => void;
}

const TeamDrawPage: React.FC<TeamDrawPageProps> = ({ 
  teams, 
  currentTeamId, 
  isTeamed, 
  userProfile, 
  drawnTeamList,
  onDrawSuccess,
  onClose 
}) => {
  const [isDrawing, setIsDrawing] = useState(false);
  const [selectedOpponent, setSelectedOpponent] = useState<any | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [rollingName, setRollingName] = useState('???');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const rollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Check authorization
  const currentTeam = teams.find(t => t.id === currentTeamId);
  const isCaptain = currentTeam?.team?.captainId === userProfile?.id;
  const isAuthorized = !!userProfile?.captain_authorized;
  const canDraw = isTeamed && isCaptain && isAuthorized;

  // Filter pool
  const pool = teams.filter(t => 
    t.id !== currentTeamId && // Not self
    !t.team?.team_authorized && // Not authorized teams (as per requirement: 排除授权队伍)
    !drawnTeamList.includes(t.id) // Not already drawn
  );

  const poolEmpty = pool.length === 0;

  // Load cooldown from localStorage
  useEffect(() => {
    const lastDraw = safeGetItem('pvp_last_draw_time');
    if (lastDraw) {
      const elapsed = Date.now() - parseInt(lastDraw);
      if (elapsed < 30000) {
        setCooldown(Math.ceil((30000 - elapsed) / 1000));
      }
    }
  }, []);

  // Cooldown timer
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleDraw = () => {
    if (!canDraw || cooldown > 0 || isDrawing || poolEmpty) return;

    setIsDrawing(true);
    setSelectedOpponent(null);
    setShowConfirmation(false);

    // Start rolling animation
    let speed = 50;
    const startRolling = () => {
      rollIntervalRef.current = setInterval(() => {
        const randomTeam = pool[Math.floor(Math.random() * pool.length)];
        setRollingName(randomTeam.name);
      }, speed);
    };

    startRolling();

    // Slow down and stop
    setTimeout(() => {
      if (rollIntervalRef.current) clearInterval(rollIntervalRef.current);
      speed = 150;
      rollIntervalRef.current = setInterval(() => {
        const randomTeam = pool[Math.floor(Math.random() * pool.length)];
        setRollingName(randomTeam.name);
      }, speed);
    }, 1500);

    setTimeout(() => {
      if (rollIntervalRef.current) clearInterval(rollIntervalRef.current);
      const finalOpponent = pool[Math.floor(Math.random() * pool.length)];
      setRollingName(finalOpponent.name);
      setSelectedOpponent(finalOpponent);
      setIsDrawing(false);
      setCooldown(30);
      setShowConfirmation(true);
      safeSetItem('pvp_last_draw_time', Date.now().toString());

      // Update global state
      const drawIndex = drawnTeamList.length + 1;
      onDrawSuccess(finalOpponent, drawIndex);

      // Hide confirmation after 2s
      setTimeout(() => setShowConfirmation(false), 2000);
    }, 3000);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-[100] bg-[#2D2B40] flex flex-col items-center overflow-hidden"
    >
      {/* Header */}
      <div className="pt-12 pb-8 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-[#F5F5F5] tracking-tight mb-2">
          舞台战争·对手抽选
        </h1>
        <p className="text-[#999999] text-sm font-mono uppercase tracking-[0.2em]">
          抽选你的下一个舞台对决对手
        </p>
      </div>

      {/* Gacha Machine Core Area */}
      <div className="flex-[0.6] w-full flex flex-col items-center justify-center space-y-8">
        <div className="relative w-80 h-48 bg-white/5 rounded-2xl border-4 border-[#444444] flex items-center justify-center overflow-hidden">
          {/* Decorative lines */}
          <div className="absolute top-0 left-0 w-full h-1 bg-white/10" />
          <div className="absolute bottom-0 left-0 w-full h-1 bg-white/10" />
          
          <motion.div
            animate={isDrawing ? { y: [0, -2, 2, 0] } : {}}
            transition={{ repeat: Infinity, duration: 0.1 }}
            className="text-3xl font-bold text-white text-center px-4 truncate"
          >
            {poolEmpty ? '' : rollingName}
          </motion.div>

          {/* Glass effect */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
        </div>

        <div className="flex flex-col items-center space-y-4">
          <button
            onClick={handleDraw}
            disabled={!canDraw || cooldown > 0 || isDrawing || poolEmpty}
            className={`
              relative px-12 py-4 rounded-xl font-bold text-lg transition-all active:scale-95
              ${(!canDraw || cooldown > 0 || isDrawing || poolEmpty) 
                ? 'bg-[#AAAAAA] text-[#F5F5F5] cursor-not-allowed' 
                : 'bg-[#444444] text-white hover:bg-[#333333] shadow-lg shadow-black/20'}
            `}
          >
            {isDrawing ? '抽选ing...' : cooldown > 0 ? `冷却中 (${cooldown}s)` : '抽选对手'}
          </button>
          
          <div className="text-[#999999] text-xs font-mono text-center">
            {!isTeamed ? (
              '请先创建/加入队伍，才能参与舞台战争'
            ) : !isCaptain ? (
              '仅管理员授权的队伍队长可参与抽选'
            ) : !isAuthorized ? (
              '仅管理员授权的队伍队长可参与抽选'
            ) : poolEmpty ? (
              '暂无可抽选的队伍'
            ) : null}
          </div>
        </div>
      </div>

      {/* Opponent Info Area */}
      <div className="flex-[0.2] w-full max-w-4xl px-4 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {!selectedOpponent ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-[#999999] font-mono tracking-widest"
            >
              {poolEmpty ? '' : '点击扭蛋机开始抽选'}
            </motion.div>
          ) : (
            <motion.div
              key="selected"
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="bg-white/5 backdrop-blur-sm p-8 rounded-xl border border-white/10 w-[90%] mx-auto space-y-4 shadow-2xl"
            >
              <div className="text-center space-y-2">
                <AnimatePresence>
                  {showConfirmation && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-white text-xs font-mono tracking-[0.3em] uppercase"
                    >
                      对手确定！该队伍后续将不再参与抽选
                    </motion.div>
                  )}
                </AnimatePresence>
                <h2 className="text-4xl font-bold text-white">{selectedOpponent.name}</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[#F5F5F5]/80 text-sm">
                    <Users size={16} className="text-[#AAAAAA]" />
                    <span className="font-bold">成员：</span>
                    <span className="truncate">
                      {selectedOpponent.members?.map((m: any) => m.name).join(' / ') || '未知'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[#F5F5F5]/80 text-sm">
                    <Tag size={16} className="text-[#AAAAAA]" />
                    <span className="font-bold">标签：</span>
                    <div className="flex gap-2">
                      {selectedOpponent.team?.tags?.map((tag: string, idx: number) => (
                        <span key={idx} className="px-2 py-0.5 bg-white/10 rounded text-[10px] text-[#F5F5F5] border border-white/10">
                          {tag}
                        </span>
                      )) || <span className="text-[#999999] italic">暂无标签</span>}
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[#F5F5F5]/80 text-sm">
                    <Quote size={16} className="text-[#AAAAAA]" />
                    <span className="font-bold">舞台宣言：</span>
                  </div>
                  <p className="text-[#F5F5F5]/60 text-xs italic leading-relaxed pl-6">
                    "{selectedOpponent.team?.declaration || '暂无舞台宣言'}"
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-white/5 text-center">
                <span className="text-[#888888] text-[10px] font-mono">
                  该队伍为第 {drawnTeamList.indexOf(selectedOpponent.id) + 1 || drawnTeamList.length} 支被抽选的队伍
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer Button */}
      <div className="pb-12 w-full flex justify-center mt-auto">
        <button
          onClick={onClose}
          className="w-[45%] max-w-[300px] h-12 bg-[#444444] text-white rounded-lg font-bold hover:bg-[#333333] transition-all active:scale-95"
        >
          返回主界面
        </button>
      </div>
    </motion.div>
  );
};

export default TeamDrawPage;
