import React, { useState } from 'react';
import { HelpCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const QnAPanel: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed top-4 right-4 z-[100]">
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => setIsOpen(true)}
            className="flex items-center justify-center w-12 h-12 bg-ink text-bg rounded-full border-2 border-orange-500 shadow-lg hover:bg-orange-500 hover:text-ink transition-colors"
            title="积分规则说明"
          >
            <HelpCircle size={24} />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="absolute top-0 right-0 w-80 sm:w-96 glass text-ink border border-orange-500/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
          >
            <div className="flex items-center justify-between p-4 border-b border-orange-500/30 bg-white/5">
              <h3 className="text-lg font-bold text-orange-500 flex items-center gap-2">
                <HelpCircle size={20} />
                积分规则说明
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/10 rounded-full transition-colors text-ink/70 hover:text-ink"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-4 overflow-y-auto space-y-6 text-sm custom-scrollbar">
              <RuleSection title="【黑白漫画】">
                <RuleItem label="勾线" points="15分/页" />
                <RuleItem label="纯黑白" points="20分/页" />
                <RuleItem label="网点等精细处理" points="24分/页" />
              </RuleSection>

              <RuleSection title="【彩色漫画】">
                <RuleItem label="勾线" points="20分/页" />
                <RuleItem label="二分" points="24分/页" />
                <RuleItem label="全彩" points="30分/页" />
              </RuleSection>

              <RuleSection title="【手书动画】">
                <div className="text-ink/80">按提交作品质量评定，最低 <span className="font-bold text-orange-500">20分</span> 起加</div>
              </RuleSection>

              <RuleSection title="【彩插】">
                <RuleItem label="铺色" points="15分" />
                <RuleItem label="二分" points="20分" />
                <RuleItem label="全彩" points="24分" />
              </RuleSection>

              <RuleSection title="【黑白插】">
                <RuleItem label="勾线" points="10分" />
                <RuleItem label="纯黑白" points="15分" />
                <RuleItem label="黑白网点" points="18分" />
              </RuleSection>

              <RuleSection title="【无背景单图】">
                <RuleItem label="勾线" points="3分" />
                <RuleItem label="铺色" points="5分" />
                <RuleItem label="二分" points="10分" />
                <RuleItem label="全彩" points="15分" />
              </RuleSection>

              <RuleSection title="【大头】">
                <RuleItem label="勾线" points="1分" />
                <RuleItem label="二分" points="3分" />
                <RuleItem label="彩色" points="5分" />
              </RuleSection>

              <div className="p-3 bg-orange-500/10 border border-orange-500/30 rounded-xl">
                <h4 className="font-bold text-orange-500 mb-1">【特殊规则】</h4>
                <p className="text-ink/80">
                  QQ人形式作品：所有类型分值 <span className="font-bold text-orange-500">× 0.8</span> 计算最终积分
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const RuleSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="space-y-2">
    <h4 className="font-bold text-ink border-l-2 border-orange-500 pl-2">{title}</h4>
    <div className="space-y-1 pl-3">
      {children}
    </div>
  </div>
);

const RuleItem: React.FC<{ label: string; points: string }> = ({ label, points }) => (
  <div className="flex justify-between items-center text-ink/80">
    <span>{label}</span>
    <span className="font-bold text-orange-500">{points}</span>
  </div>
);
