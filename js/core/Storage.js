/**
 * 存储管理
 */

import { createNewGame } from './GameData.js';

const SAVE_KEY = 'zen_farm_save';
const WEATHER_CACHE_KEY = 'zen_farm_weather';

/**
 * 保存游戏
 */
export function saveGame(data) {
  try {
    data.lastPlayedAt = Date.now();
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
 * 删除存档
 */
export function deleteSave() {
  try {
    wx.removeStorageSync(SAVE_KEY);
    console.log('🗑️ 存档已删除');
  } catch (e) {
    console.error('删除失败:', e);
  }
}

/**
 * 加载或创建新游戏
 */
export function loadOrCreateGame() {
  const saved = loadGame();
  if (saved) return saved;
  return createNewGame();
}

/**
 * 缓存天气
 */
export function cacheWeather(weather) {
  try {
    wx.setStorageSync(WEATHER_CACHE_KEY, {
      data: weather,
      timestamp: Date.now()
    });
  } catch (e) {
    console.error('缓存天气失败:', e);
  }
}

/**
 * 获取缓存的天气（1小时内有效）
 */
export function getCachedWeather() {
  try {
    const cache = wx.getStorageSync(WEATHER_CACHE_KEY);
    if (!cache) return null;
    
    const age = Date.now() - cache.timestamp;
    if (age > 60 * 60 * 1000) return null;  // 超过1小时
    
    return cache.data;
  } catch (e) {
    return null;
  }
}

/**
 * 计算离线时长（小时）
 */
export function getOfflineHours(gameData) {
  if (!gameData.lastPlayedAt) return 0;
  const hours = (Date.now() - gameData.lastPlayedAt) / (1000 * 60 * 60);
  return Math.max(0, hours);
}
