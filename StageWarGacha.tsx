import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Users, Clock, Tag, Shield, AlertCircle, RefreshCw, Send, Palette } from 'lucide-react';
import { safeSetItem, safeGetItem } from '../utils/storage';

interface TeamEntry {
  id: string;
  name: string;
  members: any[];
  lastUpdated: number;
  tags?: string[];
  manifesto?: string;
}

interface StageWarGachaProps {
  teams: TeamEntry[];
  currentTeamId?: string;
  isTeamed: boolean;
  onDrawSuccess: (opponent: TeamEntry) => void;
}

const StageWarGacha: React.FC<StageWarGachaProps> = ({ teams, currentTeamId, isTeamed, onDrawSuccess }) => {
  const [isDrawing, setIsDrawing] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [opponent, setOpponent] = useState<TeamEntry | null>(null);
  const [rollingName, setRollingName] = useState('舞台战争·对手抽选');
  const rollInterval = useRef<any>(null);

  // Cooldown timer
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setInterval(() => setCooldown(c => c - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [cooldown]);

  // Filter out own team
  const pool = teams.filter(t => t.id !== currentTeamId);

  const startDraw = () => {
    if (!isTeamed || isDrawing || cooldown > 0 || pool.length === 0) return;

    setIsDrawing(true);
    setRollingName('抽选ing...');
    
    let speed = 50;
    let duration = 0;
    const maxDuration = 2500; // 2.5 seconds

    const roll = () => {
      const randomTeam = pool[Math.floor(Math.random() * pool.length)];
      setRollingName(randomTeam.name);
      
      duration += speed;
      if (duration < maxDuration) {
        speed += 10; // Slow down
        rollInterval.current = setTimeout(roll, speed);
      } else {
        // Final result
        const finalOpponent = pool[Math.floor(Math.random() * pool.length)];
        setRollingName(finalOpponent.name);
        setOpponent(finalOpponent);
        setIsDrawing(false);
        setCooldown(30);
        onDrawSuccess(finalOpponent);
        
        // Save to records
        const records = JSON.parse(safeGetItem('pvp_draw_records') || '[]');
        records.unshift({
          id: Math.random().toString(36).substr(2, 9),
          opponentId: finalOpponent.id,
          opponentName: finalOpponent.name,
          timestamp: Date.now()
        });
        safeSetItem('pvp_draw_records', JSON.stringify(records.slice(0, 50)));
      }
    };

    roll();
  };

  return (
    <div className="w-full h-full bg-bg border border-white/10 rounded-3xl p-6 flex flex-col overflow-hidden shadow-2xl transition-colors duration-500">
      <div className="mb-6 flex justify-between items-start">
        <div>
          <h2 className="text-xl font-bold text-ink flex items-center gap-2 transition-colors">
            舞台战争·对手抽选
          </h2>
          <p className="text-[10px] font-mono text-ink/40 uppercase tracking-widest mt-1 transition-colors">
            扭蛋抽选你的下一个舞台对手
          </p>
        </div>
      </div>

      {/* Gacha Machine Area */}
      <div className="flex-[0.6] bg-white/5 rounded-2xl border border-white/5 p-4 flex flex-col items-center justify-center relative overflow-hidden transition-colors">
        {/* Machine Shell Decoration */}
        <div className="absolute inset-0 border-4 border-white/5 rounded-2xl pointer-events-none" />
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />

        {/* Rolling Window */}
        <div className="w-full h-24 bg-white/5 border-white/20 rounded-xl border-2 flex items-center justify-center overflow-hidden relative shadow-inner transition-colors">
          <motion.div
            key={rollingName}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className={`text-xl font-bold text-ink text-center px-4 truncate ${isDrawing ? 'animate-pulse' : ''} transition-colors`}
          >
            {rollingName}
          </motion.div>
          
          {/* Scanline effect */}
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-white/5 to-transparent opacity-20" />
        </div>

        {/* Draw Button */}
        <div className="mt-8 w-full flex flex-col items-center gap-2">
          <button
            onClick={startDraw}
            disabled={!isTeamed || isDrawing || cooldown > 0 || pool.length === 0}
            className={`
              w-[80%] py-4 rounded-2xl text-base font-bold transition-all transform active:scale-95
              ${(!isTeamed || pool.length === 0) 
                ? 'bg-white/5 text-ink/20 border-white/10 cursor-not-allowed' 
                : (isDrawing || cooldown > 0)
                  ? 'bg-white/10 text-ink border-white/20 cursor-wait'
                  : 'bg-white text-bg hover:bg-white/90 shadow-lg shadow-white/5'
              }
            `}
          >
            {isDrawing ? (
              <span className="flex items-center justify-center gap-2">
                <RefreshCw size={18} className="animate-spin" /> 抽选ing...
              </span>
            ) : cooldown > 0 ? (
              <span className="flex items-center justify-center gap-2">
                <Clock size={18} /> 冷却中 {cooldown}s
              </span>
            ) : !isTeamed ? (
              '请先加入队伍'
            ) : pool.length === 0 ? (
              '暂无其他对手'
            ) : (
              '抽选对手'
            )}
          </button>
          
          {!isTeamed && (
            <p className="text-[9px] text-ink/40 font-mono transition-colors">
              请先创建/加入队伍，才能参与舞台战争
            </p>
          )}
        </div>
      </div>

      {/* Opponent Info Area */}
      <div className="flex-[0.4] mt-4 bg-white/5 rounded-2xl border border-white/5 p-4 flex flex-col overflow-hidden transition-colors">
        <AnimatePresence mode="wait">
          {!opponent ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full flex flex-col items-center justify-center text-center space-y-2"
            >
              <Sparkles size={24} className="text-ink/20 opacity-30 transition-colors" />
              <p className="text-xs text-ink/40 font-mono italic transition-colors">
                点击扭蛋机抽选你的舞台对手
              </p>
              <p className="text-[8px] text-ink/20 uppercase tracking-tighter transition-colors">
                舞台战争规则：抽选对手→舞台对决→胜者晋级
              </p>
            </motion.div>
          ) : (
            <motion.div
              key={opponent.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="h-full flex flex-col space-y-3"
            >
              <div className="text-center">
                <div className="text-[8px] text-ink/60 font-mono uppercase tracking-[0.2em] mb-1 transition-colors">对手确定！</div>
                <h3 className="text-2xl font-black text-ink truncate transition-colors">
                  {opponent.name}
                </h3>
              </div>

              <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                <div className="flex items-center gap-2 text-[10px] text-ink/80 transition-colors">
                  <Users size={12} className="text-ink" />
                  <span className="font-bold">成员:</span>
                  <span className="truncate opacity-70">
                    {opponent.members.map((m: any) => m.name).join(' / ')}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1">
                  {(opponent.tags || ['硬核摇滚', '流行乐队']).map((tag, idx) => (
                    <span 
                      key={idx}
                      className="px-2 py-0.5 rounded-full text-[8px] border transition-all bg-white/10 text-ink border-white/20"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="bg-white/5 rounded-lg p-2 border border-white/5">
                  <div className="text-[8px] text-ink/40 uppercase mb-1 flex items-center gap-1 transition-colors">
                    <Send size={8} /> 舞台宣言
                  </div>
                  <p className="text-[10px] text-ink/60 italic leading-relaxed transition-colors">
                    "{opponent.manifesto || '暂无宣言'}"
                  </p>
                </div>
              </div>

              <button
                onClick={startDraw}
                disabled={isDrawing || cooldown > 0}
                className="w-full py-2 bg-white/5 border border-white/10 rounded-xl text-[10px] font-bold text-ink/40 hover:bg-white/10 transition-all flex items-center justify-center gap-2"
              >
                <RefreshCw size={12} className={isDrawing ? 'animate-spin' : ''} />
                再战一局 {cooldown > 0 ? `(${cooldown}s)` : ''}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #ffffff11;
          border-radius: 10px;
        }
      `}} />
    </div>
  );
};

export default StageWarGacha;
