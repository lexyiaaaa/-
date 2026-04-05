import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Users, Clock, Tag } from 'lucide-react';

interface TeamEntry {
  id: string;
  name: string;
  members: any[];
  lastUpdated: number;
  tags?: string[];
}

interface BandDirectoryProps {
  teams: TeamEntry[];
}

const BandDirectory: React.FC<BandDirectoryProps> = ({ teams }) => {
  return (
    <div className="w-full h-full bg-bg border border-white/10 rounded-3xl p-6 flex flex-col overflow-hidden shadow-2xl transition-colors duration-500">
      <div className="mb-6 flex justify-between items-start">
        <div>
          <h2 className="text-xl font-bold text-ink flex items-center gap-2 transition-colors">
            全乐队名录
          </h2>
          <p className="text-[10px] font-mono text-ink/40 uppercase tracking-widest mt-1 transition-colors">
            舞台战争参赛队伍一览 | 仅供查看
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-3">
        <AnimatePresence mode="popLayout">
          {teams.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ 
                opacity: [0.3, 0.6, 0.3],
                transition: { repeat: Infinity, duration: 2 }
              }}
              className="h-full flex items-center justify-center text-ink/20 text-xs font-mono italic"
            >
              暂无参赛队伍
            </motion.div>
          ) : (
            teams.map((team) => (
              <motion.div
                key={team.id}
                layout
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-2 hover:border-white/30 transition-all duration-300"
              >
                <div className="flex justify-between items-start">
                  <h3 className="text-base font-bold text-ink truncate max-w-[70%] transition-colors">
                    {team.name}
                  </h3>
                  <div className="flex items-center gap-1 text-[10px] text-ink/40 font-mono transition-colors">
                    <Users size={10} />
                    成员 {team.members.length} 人
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[9px] text-ink/30 font-mono transition-colors">
                  <Clock size={10} />
                  组建于 {new Date(team.lastUpdated).toLocaleDateString()}
                </div>

                <div className="flex flex-wrap gap-1 mt-1">
                  {(team.tags || ['摇滚风', '舞台战争']).map((tag, idx) => (
                    <span 
                      key={idx}
                      className="px-1.5 py-0.5 rounded text-[8px] border transition-all bg-white/5 text-ink/40 border-white/10"
                    >
                      <Tag size={8} className="inline mr-1" />
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #ffffff11;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #ffffff22;
        }
      `}} />
    </div>
  );
};

export default BandDirectory;
