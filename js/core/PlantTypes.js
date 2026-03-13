/**
 * 植物类型定义
 */

// 植物类型枚举
export const PlantType = {
  CLOVER: 'clover',           // 幸运草 ★
  SUNFLOWER: 'sunflower',     // 向日葵 ★★
  STRAWBERRY: 'strawberry',   // 草莓 ★★★★
  SAKURA: 'sakura',           // 樱花 ★★★★★
};

// 健康状态枚举
export const HealthState = {
  HEALTHY: 'healthy',              // 健康
  MINOR_DAMAGE: 'minor_damage',    // 轻微受损
  DAMAGED: 'damaged',              // 明显受损
  SEVERE: 'severe',                // 严重衰弱
  DEAD: 'dead',                    // 死亡
};

// 胁迫类型枚举
export const StressType = {
  HEAT: 'heat',           // 热害
  COLD: 'cold',           // 冻害
  DROUGHT: 'drought',     // 干旱
  WATERLOG: 'waterlog',   // 积涝
  LOW_LIGHT: 'low_light', // 缺光
};

/**
 * 植物配置表
 */
export const PLANT_CONFIGS = {
  [PlantType.CLOVER]: {
    type: PlantType.CLOVER,
    name: '幸运草',
    emoji: '🍀',
    difficulty: 1,
    maxHeight: 15,
    stages: [
      { id: 'seed', name: '种子', emoji: '🌰', progress: 0, description: '一粒小小的种子' },
      { id: 'sprout', name: '发芽', emoji: '🌱', progress: 0.05, description: '破土而出' },
      { id: 'leaf', name: '展叶', emoji: '🌿', progress: 0.15, description: '长出第一片叶子' },
      { id: 'clump', name: '成丛', emoji: '🍀', progress: 0.40, description: '叶片渐渐增多' },
      { id: 'bloom', name: '开花', emoji: '🍀', progress: 0.70, description: '小白花悄然绽放' },
      { id: 'lucky', name: '四叶', emoji: '☘️', progress: 1.0, description: '也许会遇到四叶草？' },
    ],
    tempMin: 10, tempMax: 25,
    tempHeatDamage: 30, tempColdDamage: -5,
    tempLethalHigh: 45, tempLethalLow: -20,
    moistureMin: 20, moistureMax: 70, moistureOptimal: 45,
    sunlightMin: 0.2,
    growthDays: 7,
    lifespan: -1,
    droughtTolerance: 0.8, waterlogTolerance: 0.5,
    heatTolerance: 0.6, coldTolerance: 0.9,
  },
  
  [PlantType.SUNFLOWER]: {
    type: PlantType.SUNFLOWER,
    name: '向日葵',
    emoji: '🌻',
    difficulty: 2,
    maxHeight: 200,
    stages: [
      { id: 'seed', name: '种子', emoji: '🌰', progress: 0, description: '葵花籽静静躺着' },
      { id: 'sprout', name: '破土', emoji: '🌱', progress: 0.03, description: '小芽钻出泥土' },
      { id: 'seedling', name: '幼苗', emoji: '🌿', progress: 0.08, description: '两片子叶舒展开' },
      { id: 'stem', name: '抽茎', emoji: '🌿', progress: 0.20, description: '茎秆开始长高' },
      { id: 'bud', name: '花苞', emoji: '🌻', progress: 0.50, description: '顶端鼓起花苞' },
      { id: 'bloom', name: '盛开', emoji: '🌻', progress: 0.70, description: '金黄花盘向阳开放' },
      { id: 'seed_head', name: '结籽', emoji: '🌻', progress: 1.0, description: '花盘里结满葵花籽' },
    ],
    tempMin: 18, tempMax: 30,
    tempHeatDamage: 35, tempColdDamage: 10,
    tempLethalHigh: 45, tempLethalLow: -5,
    moistureMin: 30, moistureMax: 60, moistureOptimal: 45,
    sunlightMin: 0.6,
    growthDays: 30,
    lifespan: 120,
    droughtTolerance: 0.5, waterlogTolerance: 0.4,
    heatTolerance: 0.7, coldTolerance: 0.2,
    isAnnual: true,
  },
  
  [PlantType.STRAWBERRY]: {
    type: PlantType.STRAWBERRY,
    name: '草莓',
    emoji: '🍓',
    difficulty: 4,
    maxHeight: 30,
    stages: [
      { id: 'seed', name: '种子', emoji: '🌰', progress: 0, description: '细小的草莓种子' },
      { id: 'sprout', name: '发芽', emoji: '🌱', progress: 0.03, description: '嫩芽探出头' },
      { id: 'leaf', name: '展叶', emoji: '🌿', progress: 0.10, description: '锯齿状叶片展开' },
      { id: 'runner', name: '匍匐茎', emoji: '🌿', progress: 0.25, description: '长出匍匐茎' },
      { id: 'bloom', name: '开花', emoji: '🌸', progress: 0.45, description: '小白花朵朵开放' },
      { id: 'green', name: '青果', emoji: '🫛', progress: 0.65, description: '绿色小果实长出' },
      { id: 'ripe', name: '红果', emoji: '🍓', progress: 1.0, description: '草莓红透了！' },
    ],
    tempMin: 15, tempMax: 25,
    tempHeatDamage: 28, tempColdDamage: -5,
    tempLethalHigh: 38, tempLethalLow: -15,
    moistureMin: 50, moistureMax: 70, moistureOptimal: 60,
    sunlightMin: 0.5,
    growthDays: 90,
    lifespan: 730,
    droughtTolerance: 0.2, waterlogTolerance: 0.1,
    heatTolerance: 0.2, coldTolerance: 0.4,
  },
  
  [PlantType.SAKURA]: {
    type: PlantType.SAKURA,
    name: '樱花',
    emoji: '🌸',
    difficulty: 5,
    maxHeight: 500,
    stages: [
      { id: 'seed', name: '种子', emoji: '🌰', progress: 0, description: '樱桃核静待发芽' },
      { id: 'sprout', name: '发芽', emoji: '🌱', progress: 0.02, description: '小苗破壳而出' },
      { id: 'seedling', name: '幼苗', emoji: '🌿', progress: 0.05, description: '纤细的小苗' },
      { id: 'woody', name: '木质化', emoji: '🪵', progress: 0.15, description: '茎秆开始木质化' },
      { id: 'branch', name: '枝繁', emoji: '🌳', progress: 0.35, description: '枝条渐渐丰满' },
      { id: 'bud', name: '花苞', emoji: '🌳', progress: 0.60, description: '枝头结满花苞', condition: 'vernalization' },
      { id: 'bloom', name: '盛开', emoji: '🌸', progress: 0.80, description: '满树樱花绚烂绽放' },
      { id: 'fall', name: '落樱', emoji: '🌸', progress: 1.0, description: '花瓣如雪飘落' },
    ],
    tempMin: 15, tempMax: 25,
    tempHeatDamage: 35, tempColdDamage: -15,
    tempLethalHigh: 45, tempLethalLow: -25,
    moistureMin: 30, moistureMax: 60, moistureOptimal: 45,
    sunlightMin: 0.5,
    growthDays: 365,
    lifespan: -1,
    droughtTolerance: 0.5, waterlogTolerance: 0.2,
    heatTolerance: 0.4, coldTolerance: 0.8,
    needsVernalization: true,
    vernalizationDays: 30,
  },
};

/**
 * 创建新植物实例
 */
export function createPlant(type, hardMode = false) {
  const config = PLANT_CONFIGS[type];
  if (!config) return null;
  
  const now = Date.now();
  return {
    id: `plant_${now}_${Math.random().toString(36).substr(2, 9)}`,
    type: type,
    plantedAt: now,
    
    // 健康
    healthState: HealthState.HEALTHY,
    healthValue: 100,
    
    // 成长
    growthProgress: 0,
    currentStageId: 'seed',
    
    // 物理特征
    height: 0,
    leafCount: 0,
    rootDepth: 0,
    rootSpread: 0,
    rootStructure: [],
    stemWidth: 0,
    tiltAngle: 0,
    tiltDirection: Math.random() * 360,
    
    // 外观
    leafColor: 0,
    wiltLevel: 0,
    
    // 养护记录
    lastWateredAt: now,
    harvestCount: 0,
    totalWaterReceived: 0,
    totalSunlightHours: 0,
    totalRainfallReceived: 0,
    totalWindExposure: 0,
    
    // 极端天气记录
    maxTempSeen: 20,
    minTempSeen: 20,
    maxWindSeen: 0,
    daysInShelter: 0,
    
    // 胁迫
    stressDays: {},
    stressHistory: [],
    vernalizationDays: 0,
    canBloom: !config.needsVernalization,
    
    // 模式
    hardMode: hardMode,
    
    // 里程碑
    milestones: [{
      stageId: 'seed',
      date: now,
      weather: '播种',
      height: 0,
      note: '种下了一颗种子'
    }],
  };
}

/**
 * 获取当前阶段配置
 */
export function getCurrentStage(plant) {
  const config = PLANT_CONFIGS[plant.type];
  if (!config) return null;
  return config.stages.find(s => s.id === plant.currentStageId) || config.stages[0];
}

/**
 * 获取健康状态描述
 */
export function getHealthDescription(healthValue) {
  if (healthValue >= 80) return { state: HealthState.HEALTHY, text: '健康', color: '#4CAF50' };
  if (healthValue >= 60) return { state: HealthState.MINOR_DAMAGE, text: '轻微受损', color: '#8BC34A' };
  if (healthValue >= 40) return { state: HealthState.DAMAGED, text: '受损', color: '#FFC107' };
  if (healthValue >= 20) return { state: HealthState.SEVERE, text: '严重衰弱', color: '#FF5722' };
  return { state: HealthState.DEAD, text: '死亡', color: '#795548' };
}
