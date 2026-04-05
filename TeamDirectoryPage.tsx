import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';

interface TeamDirectoryPageProps {
  teams: any[];
  onClose: () => void;
}

const TeamDirectoryPage: React.FC<TeamDirectoryPageProps> = ({ teams, onClose }) => {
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
        <h1 className="text-4xl md:text-5xl font-bold text-[#A29BFE] tracking-tight mb-2">
          全乐队名录 - 舞台战争参赛档案
        </h1>
        <p className="text-[#8D8BA7] text-sm font-mono uppercase tracking-[0.2em]">
          仅供查看，禁止干预
        </p>
      </div>

      {/* Team List Area */}
      <div className="flex-1 w-full max-w-4xl px-4 overflow-y-auto custom-scrollbar mb-8">
        <div className="space-y-4 py-4">
          <AnimatePresence mode="popLayout">
            {teams.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center h-64 text-[#8D8BA7]"
              >
                <div className="animate-pulse text-lg">暂无参赛乐队，等待更多队伍组建</div>
              </motion.div>
            ) : (
              teams.map((team) => (
                <motion.div
                  key={team.id}
                  layout
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-[#3D3A5C]/50 backdrop-blur-sm p-6 rounded-lg border border-white/5 w-[90%] mx-auto"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-2">
                      <h2 className="text-2xl font-bold text-[#A29BFE]">{team.name}</h2>
                      <div className="flex flex-wrap gap-4 text-[#F5F5F5]/60 text-xs font-mono">
                        <span>成员 {team.members?.length || 0} 人</span>
                        <span>组建于 {new Date(team.lastUpdated || Date.now()).toLocaleDateString()}</span>
                      </div>
                    </div>
                    {team.team?.tags && team.team.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {team.team.tags.map((tag: string, idx: number) => (
                          <span key={idx} className="px-2 py-0.5 bg-white/5 rounded text-[10px] text-[#8D8BA7] border border-white/5">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Footer Button */}
      <div className="pb-12 w-full flex justify-center">
        <button
          onClick={onClose}
          className="w-[45%] max-w-[300px] h-12 bg-[#8D8BA7] text-[#F5F5F5] rounded-lg font-bold hover:bg-[#8D8BA7]/80 transition-all active:scale-95"
        >
          返回主界面
        </button>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #A29BFE;
          border-radius: 10px;
        }
      `}</style>
    </motion.div>
  );
};

export default TeamDirectoryPage;
