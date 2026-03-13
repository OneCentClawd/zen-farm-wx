/**
 * 植物实例 - 单棵植物的状态管理
 */

import { PLANT_CONFIGS, HealthState, StressType, createPlant as createPlantData } from './PlantTypes.js';
import { updateSoilMoisture } from './Environment.js';

// 导出创建函数
export { createPlant as createNewPlant } from './PlantTypes.js';

/**
 * 生成初始根系结构
 */
function generateInitialRoots() {
  const branches = [];
  const count = 3 + Math.floor(Math.random() * 4);
  for (let i = 0; i < count; i++) {
    branches.push({
      angle: (i % 2 === 0 ? 1 : -1) * (20 + Math.random() * 40) * Math.PI / 180,
      length: 0.4 + Math.random() * 0.5,
      depth: 0.1 + (i / count) * 0.6,
      thickness: 0.5 + Math.random() * 0.5,
      subBranches: Math.floor(1 + Math.random() * 3),
      createdAt: 0.02 + Math.random() * 0.1,
    });
  }
  return branches;
}

/**
 * 根据进度获取当前阶段
 */
export function getCurrentStage(plant) {
  const config = PLANT_CONFIGS[plant.type];
  if (!config) return { id: 'seed', name: '种子', emoji: '🌰', progress: 0 };
  
  const stages = config.stages;
  
  if (plant.healthState === HealthState.DEAD) {
    return { id: 'dead', name: '枯萎', emoji: '🥀', progress: 0, description: '植物已经枯萎' };
  }
  
  for (let i = stages.length - 1; i >= 0; i--) {
    const stage = stages[i];
    if (stage.condition === 'vernalization' && !plant.canBloom) {
      continue;
    }
    if (plant.growthProgress >= stage.progress) {
      return stage;
    }
  }
  
  return stages[0];
}

/**
 * 获取植物 emoji
 */
export function getPlantEmoji(plant) {
  const stage = getCurrentStage(plant);
  return stage.emoji;
}

/**
 * 获取健康状态 emoji
 */
export function getHealthEmoji(state) {
  switch (state) {
    case HealthState.HEALTHY: return '🟢';
    case HealthState.MINOR_DAMAGE: return '🟡';
    case HealthState.DAMAGED: return '🟠';
    case HealthState.SEVERE: return '🔴';
    case HealthState.DEAD: return '⚫';
    default: return '🟢';
  }
}

/**
 * 健康值转状态
 */
function healthValueToState(value) {
  if (value <= 0) return HealthState.DEAD;
  if (value < 25) return HealthState.SEVERE;
  if (value < 50) return HealthState.DAMAGED;
  if (value < 75) return HealthState.MINOR_DAMAGE;
  return HealthState.HEALTHY;
}

/**
 * 获取胁迫类型名称
 */
function getStressName(stress) {
  switch (stress) {
    case StressType.HEAT: return '热害';
    case StressType.COLD: return '冻害';
    case StressType.DROUGHT: return '干旱';
    case StressType.WATERLOG: return '积涝';
    case StressType.LOW_LIGHT: return '缺光';
    default: return '未知';
  }
}

/**
 * 检查温度胁迫
 */
function checkTemperatureStress(plant, config, temperature) {
  if (temperature >= config.tempLethalHigh) {
    return { damage: 50, stressType: StressType.HEAT };
  }
  if (temperature <= config.tempLethalLow) {
    return { damage: 50, stressType: StressType.COLD };
  }
  if (temperature >= config.tempHeatDamage) {
    const severity = (temperature - config.tempHeatDamage) / 10;
    const damage = severity * (1 - config.heatTolerance) * 5;
    return { damage, stressType: StressType.HEAT };
  }
  if (temperature <= config.tempColdDamage) {
    const severity = (config.tempColdDamage - temperature) / 10;
    const damage = severity * (1 - config.coldTolerance) * 8;
    return { damage, stressType: StressType.COLD };
  }
  return { damage: 0, stressType: null };
}

/**
 * 检查水分胁迫
 */
function checkWaterStress(plant, config, soilMoisture) {
  if (soilMoisture < config.moistureMin) {
    const severity = (config.moistureMin - soilMoisture) / config.moistureMin;
    const damage = severity * (1 - config.droughtTolerance) * 8;
    return { damage, stressType: StressType.DROUGHT };
  }
  if (soilMoisture > config.moistureMax) {
    const severity = (soilMoisture - config.moistureMax) / (100 - config.moistureMax);
    const damage = severity * (1 - config.waterlogTolerance) * 10;
    return { damage, stressType: StressType.WATERLOG };
  }
  return { damage: 0, stressType: null };
}

/**
 * 检查光照胁迫
 */
function checkLightStress(plant, config, sunlight) {
  if (sunlight < config.sunlightMin) {
    const severity = (config.sunlightMin - sunlight) / config.sunlightMin;
    const damage = severity * 3;
    return { damage, stressType: StressType.LOW_LIGHT };
  }
  return { damage: 0, stressType: null };
}

/**
 * 计算生长速度
 */
function calculateGrowthRate(plant, config, weather, soilMoisture) {
  let rate = 1.0;
  
  rate *= plant.healthValue / 100;
  
  const temp = weather.temperature;
  if (temp >= config.tempMin && temp <= config.tempMax) {
    rate *= 1.0;
  } else if (temp < config.tempMin) {
    rate *= Math.max(0.1, 1 - (config.tempMin - temp) / 20);
  } else {
    rate *= Math.max(0.1, 1 - (temp - config.tempMax) / 20);
  }
  
  if (soilMoisture < config.moistureMin || soilMoisture > config.moistureMax) {
    rate *= 0.5;
  } else if (Math.abs(soilMoisture - config.moistureOptimal) < 10) {
    rate *= 1.2;
  }
  
  if (weather.sunlight < config.sunlightMin) {
    rate *= 0.5;
  }
  
  return Math.max(0, rate);
}

/**
 * 获取天气描述
 */
function getWeatherDescription(weather) {
  const temp = weather.temperature.toFixed(0);
  if (weather.precipitation > 5) return `🌧️ 雨天 ${temp}°C`;
  if (weather.precipitation > 0) return `🌦️ 小雨 ${temp}°C`;
  if (weather.cloudCover > 80) return `☁️ 多云 ${temp}°C`;
  if (weather.cloudCover > 40) return `⛅ 少云 ${temp}°C`;
  return `☀️ 晴天 ${temp}°C`;
}

/**
 * 模拟一天的变化
 */
export function simulateDay(plant, soilMoisture, weather, watered = false, inShelter = false) {
  const config = PLANT_CONFIGS[plant.type];
  
  if (plant.healthState === HealthState.DEAD) {
    return { plant, newSoilMoisture: soilMoisture };
  }
  
  // 创建副本
  const updated = {
    ...plant,
    stressDays: { ...plant.stressDays },
    milestones: [...plant.milestones],
    rootStructure: [...(plant.rootStructure || [])],
  };
  
  if (inShelter) {
    updated.daysInShelter = (updated.daysInShelter || 0) + 1;
  }
  
  if (watered) {
    updated.totalWaterReceived = (updated.totalWaterReceived || 0) + 1;
    updated.lastWateredAt = Date.now();
  }
  
  // 更新土壤湿度
  const newSoilMoisture = updateSoilMoisture(soilMoisture, weather, 24, watered);
  
  // 检查胁迫
  let totalDamage = 0;
  
  const tempStress = checkTemperatureStress(updated, config, weather.temperature);
  totalDamage += tempStress.damage;
  if (tempStress.stressType) {
    updated.stressDays[tempStress.stressType] = (updated.stressDays[tempStress.stressType] || 0) + 1;
    if (updated.stressDays[tempStress.stressType] === 1) {
      const date = new Date().toISOString().split('T')[0];
      updated.stressHistory = updated.stressHistory || [];
      updated.stressHistory.push(`${date} ${getStressName(tempStress.stressType)}`);
    }
  }
  
  const waterStress = checkWaterStress(updated, config, newSoilMoisture);
  totalDamage += waterStress.damage;
  if (waterStress.stressType) {
    updated.stressDays[waterStress.stressType] = (updated.stressDays[waterStress.stressType] || 0) + 1;
    if (updated.stressDays[waterStress.stressType] === 1) {
      const date = new Date().toISOString().split('T')[0];
      updated.stressHistory = updated.stressHistory || [];
      updated.stressHistory.push(`${date} ${getStressName(waterStress.stressType)}`);
    }
  }
  
  const lightStress = checkLightStress(updated, config, weather.sunlight || 0.5);
  totalDamage += lightStress.damage;
  if (lightStress.stressType) {
    updated.stressDays[lightStress.stressType] = (updated.stressDays[lightStress.stressType] || 0) + 1;
    if (updated.stressDays[lightStress.stressType] === 1) {
      const date = new Date().toISOString().split('T')[0];
      updated.stressHistory = updated.stressHistory || [];
      updated.stressHistory.push(`${date} ${getStressName(lightStress.stressType)}`);
    }
  }
  
  // 恢复或受伤
  if (totalDamage === 0 && updated.healthValue < 100) {
    updated.healthValue = Math.min(100, updated.healthValue + 5);
  } else {
    updated.healthValue = Math.max(0, updated.healthValue - totalDamage);
  }
  
  updated.healthState = healthValueToState(updated.healthValue);
  updated.wiltLevel = 1 - updated.healthValue / 100;
  
  // 生长
  if (updated.healthState !== HealthState.DEAD) {
    const oldStageId = getCurrentStage(updated).id;
    
    const growthRate = calculateGrowthRate(updated, config, weather, newSoilMoisture);
    const dailyGrowth = growthRate / config.growthDays;
    updated.growthProgress = Math.min(1, updated.growthProgress + dailyGrowth);
    
    // 物理特征
    const baseHeightGrowth = (config.maxHeight / config.growthDays) * growthRate;
    
    let heightMultiplier = 1.0;
    if (inShelter) {
      heightMultiplier = 1.3;
    } else if ((weather.sunlight || 0.5) > 0.7) {
      heightMultiplier = 0.9;
    }
    updated.height = (updated.height || 0) + baseHeightGrowth * heightMultiplier * (0.9 + Math.random() * 0.2);
    updated.height = Math.min(updated.height, config.maxHeight);
    
    // 茎秆
    let stemMultiplier = 1.0;
    if (weather.windSpeed > 20) {
      stemMultiplier = 1.5;
    } else if (inShelter) {
      stemMultiplier = 0.7;
    }
    updated.stemWidth = (updated.stemWidth || 0) + baseHeightGrowth * 0.02 * stemMultiplier;
    
    // 倾斜
    if (!inShelter && weather.windSpeed > 10) {
      const stiffness = Math.min(1, (updated.stemWidth || 0) / 5);
      const tiltForce = (weather.windSpeed / 50) * (1 - stiffness);
      updated.tiltAngle = Math.min(30, (updated.tiltAngle || 0) + tiltForce * 2);
    } else if ((updated.tiltAngle || 0) > 0) {
      const recovery = Math.min(1, (updated.stemWidth || 0) / 3) * 0.5;
      updated.tiltAngle = Math.max(0, updated.tiltAngle - recovery);
    }
    
    // 叶片
    const leafChance = (weather.sunlight || 0.5) > 0.5 ? 0.4 : 0.15;
    if (updated.growthProgress > 0.1 && Math.random() < leafChance * growthRate) {
      updated.leafCount = (updated.leafCount || 0) + 1;
    }
    
    // 根系
    let rootMultiplier = 1.0;
    if (newSoilMoisture < config.moistureMin) {
      rootMultiplier = 1.5;
    } else if (newSoilMoisture > config.moistureMax) {
      rootMultiplier = 0.6;
    }
    updated.rootDepth = (updated.rootDepth || 0) + baseHeightGrowth * 0.5 * rootMultiplier * (0.8 + Math.random() * 0.4);
    updated.rootSpread = (updated.rootSpread || 0) + baseHeightGrowth * 0.3 * (0.8 + Math.random() * 0.4);
    
    // 叶色
    const targetColor = (weather.sunlight || 0.5) > 0.5 ? updated.growthProgress * 1.2 : updated.growthProgress * 0.8;
    updated.leafColor = Math.min(1, ((updated.leafColor || 0) * 0.9 + targetColor * 0.1));
    
    // 累计数据
    updated.totalSunlightHours = (updated.totalSunlightHours || 0) + (weather.sunlight || 0.5) * 12;
    updated.totalRainfallReceived = (updated.totalRainfallReceived || 0) + (weather.precipitation || 0);
    updated.totalWindExposure = (updated.totalWindExposure || 0) + weather.windSpeed;
    
    updated.maxTempSeen = Math.max(updated.maxTempSeen || 20, weather.temperature);
    updated.minTempSeen = Math.min(updated.minTempSeen || 20, weather.temperature);
    updated.maxWindSeen = Math.max(updated.maxWindSeen || 0, weather.windSpeed);
    
    // 阶段变化
    const newStage = getCurrentStage(updated);
    if (newStage.id !== oldStageId) {
      updated.currentStageId = newStage.id;
      updated.milestones.push({
        stageId: newStage.id,
        date: Date.now(),
        weather: getWeatherDescription(weather),
        height: updated.height,
      });
      console.log(`🌱 ${config.name} 进入新阶段: ${newStage.name}`);
    }
    
    // 樱花春化
    if (config.needsVernalization && weather.temperature < 7) {
      updated.vernalizationDays = (updated.vernalizationDays || 0) + 1;
      if (updated.vernalizationDays >= (config.vernalizationDays || 30)) {
        updated.canBloom = true;
      }
    }
    
    // 一年生超龄
    if (config.lifespan > 0) {
      const age = (Date.now() - updated.plantedAt) / (24 * 60 * 60 * 1000);
      if (age > config.lifespan) {
        updated.healthValue = Math.max(0, updated.healthValue - 5);
        updated.healthState = healthValueToState(updated.healthValue);
      }
    }
  }
  
  return { plant: updated, newSoilMoisture };
}

/**
 * 模拟离线时间
 */
export function simulateOffline(plant, soilMoisture, weather, hours, watered = false, inShelter = false) {
  const days = Math.floor(hours / 24);
  let currentPlant = plant;
  let currentMoisture = soilMoisture;
  
  for (let i = 0; i < days; i++) {
    const result = simulateDay(currentPlant, currentMoisture, weather, watered && i === 0, inShelter);
    currentPlant = result.plant;
    currentMoisture = result.newSoilMoisture;
  }
  
  return { plant: currentPlant, newSoilMoisture: currentMoisture };
}
