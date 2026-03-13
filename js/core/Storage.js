/**
 * 存储管理
 */

const SAVE_KEY = 'zen_farm_save';

/**
 * 保存游戏
 */
export function saveGame(data) {
  try {
    wx.setStorageSync(SAVE_KEY, data);
    console.log('💾 保存成功');
  } catch (e) {
    console.error('保存失败:', e);
  }
}

/**
 * 加载游戏
 */
export function loadGame() {
  try {
    const data = wx.getStorageSync(SAVE_KEY);
    if (data) {
      console.log('📂 加载成功');
      return data;
    }
    return null;
  } catch (e) {
    console.error('加载失败:', e);
    return null;
  }
}

/**
 * 创建新游戏
 */
export function createNewGame() {
  return {
    plots: [
      { soilMoisture: 50, plant: null, hasShelter: false, hasDehumidifier: false }
    ],
    totalHarvests: 0,
    createdAt: Date.now()
  };
}
