/**
 * Safe LocalStorage wrapper to handle QuotaExceededError
 */

const NON_ESSENTIAL_KEYS = [
  'allTeamsList',
  'grey_noise_vault',
  'pvp_draw_records',
  'admin_reset_log',
  'admin_delete_log',
  'admin_reset_records',
  'issuanceRecords',
  'grey_noise_messages',
  'grey_noise_submissions',
  'draw_card_synced_ids',
  'draw_card_team_temp',
  'draw_team_temp',
  'admin_reset_log',
  'admin_delete_log'
];

export const safeSetItem = (key: string, value: string) => {
  // 0. Check if the value itself is too large for typical localStorage (5MB)
  const sizeInBytes = new Blob([value]).size;
  const sizeInMB = sizeInBytes / (1024 * 1024);
  
  if (sizeInMB > 4.5) {
    console.error(`Value for ${key} is too large (${sizeInMB.toFixed(2)}MB). LocalStorage limit is usually 5MB.`);
    if (typeof window !== 'undefined') {
      alert(`无法保存数据：数据量过大 (${sizeInMB.toFixed(2)}MB)。\n\n这通常是因为上传的图片或视频分辨率过高。请尝试：\n1. 压缩图片后再上传\n2. 缩短视频长度或降低分辨率\n3. 减少单次提交的内容量`);
    }
    return;
  }

  try {
    localStorage.setItem(key, value);
  } catch (e) {
    if (e instanceof DOMException && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
      console.warn('LocalStorage quota exceeded, attempting to clear non-essential data...');
      
      // 1. Try to clear non-essential data one by one
      for (const nonEssentialKey of NON_ESSENTIAL_KEYS) {
        if (nonEssentialKey !== key) {
          localStorage.removeItem(nonEssentialKey);
          try {
            localStorage.setItem(key, value);
            console.log(`Successfully saved ${key} after clearing ${nonEssentialKey}`);
            return;
          } catch (e2) {
            // Still failing
          }
        }
      }
      
      // 2. Try to clear ALL non-essential data
      NON_ESSENTIAL_KEYS.forEach(k => {
        if (k !== key) localStorage.removeItem(k);
      });
      
      try {
        localStorage.setItem(key, value);
        console.log(`Successfully saved ${key} after clearing all non-essential data`);
        return;
      } catch (e3) {
        // 3. Last resort: Clear EVERYTHING except the current key and core auth keys
        console.warn('Still full. Clearing everything except core auth keys...');
        const essentialKeys = ['grey_noise_profile', 'isLogin', 'loginKey', 'grey_noise_auth_passed', key];
        
        const keysToRemove = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && !essentialKeys.includes(k)) {
            keysToRemove.push(k);
          }
        }
        
        keysToRemove.forEach(k => localStorage.removeItem(k));

        try {
          localStorage.setItem(key, value);
          console.log(`Successfully saved ${key} after emergency clearing`);
          return;
        } catch (e4) {
          console.error('LocalStorage still full even after emergency clearing');
          if (typeof window !== 'undefined') {
            alert('存储空间已严重不足！\n\n由于本地存储空间已满（通常是因为上传了太多大图或视频），系统无法保存新数据。\n请尝试：\n1. 删除一些旧的任务提交记录\n2. 清理浏览器缓存\n3. 减少上传图片的分辨率');
          }
        }
      }
    } else {
      throw e;
    }
  }
};

export const safeGetItem = (key: string): string | null => {
  return localStorage.getItem(key);
};

export const safeRemoveItem = (key: string) => {
  localStorage.removeItem(key);
};

export const safeClear = () => {
  localStorage.clear();
};
