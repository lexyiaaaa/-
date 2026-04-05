import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sparkles, Users, User } from 'lucide-react';
import { Task } from '../types';

interface GachaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDraw: (type: 'personal' | 'team') => void;
  lastDrawTime: number;
}

export const GachaModal: React.FC<GachaModalProps> = ({ isOpen, onClose, onDraw, lastDrawTime }) => {
  const [activeTab, setActiveTab] = useState<'personal' | 'team'>('personal');
  const [timeLeft, setTimeLeft] = useState<string>('');

  useEffect(() => {
    const checkTime = () => {
      const twoWeeks = 14 * 24 * 60 * 60 * 1000;
      const nextDraw = lastDrawTime + twoWeeks;
      const now = Date.now();
      if (now >= nextDraw) {
        setTimeLeft('');
      } else {
        const diff = nextDraw - now;
        const days = Math.floor(diff / (24 * 60 * 60 * 1000));
        const hours = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
        setTimeLeft(`${days}d ${hours}h`);
      }
    };
    checkTime();
    const interval = setInterval(checkTime, 60000);
    return () => clearInterval(interval);
  }, [lastDrawTime]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[70] flex items-center justify-center p-6"
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0.9 }}
            className="w-full max-w-md glass rounded-3xl p-6 border border-ink/20"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-mono font-bold text-ink">任务抽卡</h2>
              <button onClick={onClose} className="p-2 hover:bg-ink/10 rounded-full">
                <X size={20} />
              </button>
            </div>

            <div className="flex gap-2 mb-6">
              <button
                onClick={() => setActiveTab('personal')}
                className={`flex-1 py-2 rounded-xl font-mono text-xs ${activeTab === 'personal' ? 'bg-ink text-bg' : 'bg-ink/10'}`}
              >
                个人任务
              </button>
              <button
                onClick={() => setActiveTab('team')}
                className={`flex-1 py-2 rounded-xl font-mono text-xs ${activeTab === 'team' ? 'bg-ink text-bg' : 'bg-ink/10'}`}
              >
                团队任务
              </button>
            </div>

            <div className="text-center py-12">
              <Sparkles size={48} className="mx-auto mb-4 text-orange-500" />
              <p className="text-sm font-mono mb-6">消耗 5 瓶颜料进行抽卡</p>
              
              {timeLeft ? (
                <button disabled className="w-full py-3 rounded-xl bg-ink/20 text-ink/50 font-mono text-sm">
                  下次开启: {timeLeft}
                </button>
              ) : (
                <button 
                  onClick={() => onDraw(activeTab)}
                  className="w-full py-3 rounded-xl bg-orange-500 text-white font-mono text-sm hover:bg-orange-600 transition-colors"
                >
                  开始抽卡
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
