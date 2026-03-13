/**
 * 游戏数据管理
 */

import { createPlant } from './PlantTypes.js';
import { simulateDay, simulateOffline } from './Plant.js';

/**
 * 创建新地块
 */
export function createPlot() {
  return {
    soilMoisture: 50,
    plant: null,
    hasShelter: false,
    hasDehumidifier: false,
    lastUpdateAt: Date.now()
  };
}

/**
 * 创建新游戏
 */
export function createNewGame() {
  return {
    plots: [createPlot()],
    totalHarvests: 0,
    createdAt: Date.now(),
    lastPlayedAt: Date.now()
  };
}

/**
 * 种植
 */
export function plantSeed(plot, plantType, hardMode = false) {
  if (plot.plant) return plot;
  
  return {
    ...plot,
    plant: createPlant(plantType, hardMode),
    lastUpdateAt: Date.now()
  };
}

/**
 * 浇水
 */
export function waterPlot(plot) {
  const newMoisture = Math.min(100, (plot.soilMoisture || 50) + 30);
  const newPlot = {
    ...plot,
    soilMoisture: newMoisture,
    lastUpdateAt: Date.now()
  };
  
  if (newPlot.plant) {
    newPlot.plant = {
      ...newPlot.plant,
      lastWateredAt: Date.now(),
      totalWaterReceived: (newPlot.plant.totalWaterReceived || 0) + 1
    };
  }
  
  return newPlot;
}

/**
 * 收获
 */
export function harvestPlot(plot) {
  if (!plot.plant) return { harvested: false, plot };
  
  // 检查是否成熟
  if (plot.plant.growthProgress < 1) {
    return { harvested: false, plot };
  }
  
  return {
    harvested: true,
    plot: {
      ...plot,
      plant: null,
      lastUpdateAt: Date.now()
    }
  };
}

/**
 * 移除植物
 */
export function removePlant(plot) {
  return {
    ...plot,
    plant: null,
    lastUpdateAt: Date.now()
  };
}

/**
 * 安装雨棚
 */
export function installShelter(plot) {
  return { ...plot, hasShelter: true };
}

/**
 * 移除雨棚
 */
export function removeShelter(plot) {
  return { ...plot, hasShelter: false };
}

/**
 * 安装除湿器
 */
export function installDehumidifier(plot) {
  return { ...plot, hasDehumidifier: true };
}

/**
 * 移除除湿器
 */
export function removeDehumidifier(plot) {
  return { ...plot, hasDehumidifier: false };
}

/**
 * 更新地块（模拟时间流逝）
 */
export function updatePlot(plot, weather, deltaHours) {
  if (!plot.plant) return plot;
  
  // 模拟离线
  if (deltaHours >= 24) {
    const result = simulateOffline(
      plot.plant, 
      plot.soilMoisture, 
      weather, 
      deltaHours,
      false, 
      plot.hasShelter
    );
    return {
      ...plot,
      plant: result.plant,
      soilMoisture: result.newSoilMoisture,
      lastUpdateAt: Date.now()
    };
  }
  
  // 少于一天，简单更新
  const result = simulateDay(
    plot.plant,
    plot.soilMoisture,
    weather,
    false,
    plot.hasShelter
  );
  
  return {
    ...plot,
    plant: result.plant,
    soilMoisture: result.newSoilMoisture,
    lastUpdateAt: Date.now()
  };
}
