/**
 * 渲染器 - 完整版
 */

import { PLANT_CONFIGS } from '../core/PlantTypes.js';
import { getCurrentStage, getHealthEmoji } from '../core/Plant.js';

export default class Renderer {
  constructor(ctx, width, height, pixelRatio) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;
    this.dpr = pixelRatio;
    
    this.skyHeight = height * 0.65;
    this.soilY = this.skyHeight;
    this.soilHeight = height * 0.35;
    
    // 云数据
    this.clouds = [];
    this.initClouds();
    
    // 雨滴/雪花
    this.raindrops = [];
    this.snowflakes = [];
  }
  
  /**
   * 初始化云
   */
  initClouds() {
    for (let i = 0; i < 5; i++) {
      this.clouds.push({
        x: Math.random() * this.width,
        y: 80 * this.dpr + Math.random() * 100 * this.dpr,
        size: (60 + Math.random() * 40) * this.dpr,
        speed: (20 + Math.random() * 30) * this.dpr
      });
    }
  }
  
  /**
   * 清屏
   */
  clear() {
    this.ctx.clearRect(0, 0, this.width, this.height);
  }
  
  /**
   * 绘制天空
   */
  drawSky(hour, weather) {
    const ctx = this.ctx;
    let topColor, bottomColor;
    
    // 根据时间渐变
    if (hour >= 5 && hour < 7) {
      // 日出
      const t = (hour - 5) / 2;
      topColor = this.lerpColor('#1a1a2e', '#ff9966', t);
      bottomColor = this.lerpColor('#16213e', '#ffcc99', t);
    } else if (hour >= 7 && hour < 17) {
      // 白天
      topColor = '#87ceeb';
      bottomColor = '#e0f0ff';
    } else if (hour >= 17 && hour < 19) {
      // 日落
      const t = (hour - 17) / 2;
      topColor = this.lerpColor('#87ceeb', '#ff6b6b', t);
      bottomColor = this.lerpColor('#e0f0ff', '#ffd93d', t);
    } else if (hour >= 19 && hour < 21) {
      // 黄昏
      const t = (hour - 19) / 2;
      topColor = this.lerpColor('#ff6b6b', '#1a1a2e', t);
      bottomColor = this.lerpColor('#ffd93d', '#16213e', t);
    } else {
      // 夜晚
      topColor = '#1a1a2e';
      bottomColor = '#16213e';
    }
    
    // 云量影响
    if (weather && weather.cloudCover > 60) {
      topColor = this.lerpColor(topColor, '#808080', 0.3);
      bottomColor = this.lerpColor(bottomColor, '#a0a0a0', 0.3);
    }
    
    const gradient = ctx.createLinearGradient(0, 0, 0, this.skyHeight);
    gradient.addColorStop(0, topColor);
    gradient.addColorStop(1, bottomColor);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.skyHeight);
    
    // 太阳/月亮
    this.drawCelestialBody(hour);
  }
  
  /**
   * 绘制太阳/月亮
   */
  drawCelestialBody(hour) {
    const ctx = this.ctx;
    const centerX = this.width / 2;
    
    // 计算位置（抛物线轨迹）
    let progress, y;
    
    if (hour >= 6 && hour < 18) {
      // 太阳
      progress = (hour - 6) / 12;
      const topY = 80 * this.dpr;
      const bottomY = this.skyHeight - 50 * this.dpr;
      y = bottomY - Math.sin(progress * Math.PI) * (bottomY - topY);
      const x = this.width * 0.1 + progress * this.width * 0.8;
      
      // 光晕
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, 60 * this.dpr);
      gradient.addColorStop(0, 'rgba(255, 220, 50, 0.8)');
      gradient.addColorStop(0.5, 'rgba(255, 200, 50, 0.3)');
      gradient.addColorStop(1, 'rgba(255, 200, 50, 0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, 60 * this.dpr, 0, Math.PI * 2);
      ctx.fill();
      
      // 太阳本体
      ctx.fillStyle = '#ffdc32';
      ctx.beginPath();
      ctx.arc(x, y, 30 * this.dpr, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 月亮
      if (hour >= 18) {
        progress = (hour - 18) / 12;
      } else {
        progress = (hour + 6) / 12;
      }
      const topY = 80 * this.dpr;
      const bottomY = this.skyHeight - 50 * this.dpr;
      y = bottomY - Math.sin(progress * Math.PI) * (bottomY - topY);
      const x = this.width * 0.1 + progress * this.width * 0.8;
      
      // 月亮光晕
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, 50 * this.dpr);
      gradient.addColorStop(0, 'rgba(255, 250, 220, 0.5)');
      gradient.addColorStop(1, 'rgba(255, 250, 220, 0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, 50 * this.dpr, 0, Math.PI * 2);
      ctx.fill();
      
      // 月亮本体
      ctx.fillStyle = '#fffadc';
      ctx.beginPath();
      ctx.arc(x, y, 25 * this.dpr, 0, Math.PI * 2);
      ctx.fill();
      
      // 陨石坑
      ctx.fillStyle = 'rgba(200, 200, 190, 0.4)';
      ctx.beginPath();
      ctx.arc(x - 8 * this.dpr, y + 5 * this.dpr, 4 * this.dpr, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + 6 * this.dpr, y - 3 * this.dpr, 3 * this.dpr, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  
  /**
   * 绘制天气效果（云、雨、雪）
   */
  drawWeather(weather, deltaTime) {
    const ctx = this.ctx;
    
    // 云
    this.drawClouds(weather, deltaTime);
    
    // 雨/雪
    const code = weather.weatherCode || 0;
    if (code >= 51 && code <= 67 || code >= 80 && code <= 82) {
      this.drawRain(weather, deltaTime);
    } else if (code >= 71 && code <= 77) {
      this.drawSnow(weather, deltaTime);
    }
  }
  
  /**
   * 绘制云
   */
  drawClouds(weather, deltaTime) {
    const ctx = this.ctx;
    const cloudCover = weather.cloudCover || 20;
    const windSpeed = weather.windSpeed || 5;
    
    // 根据云量决定显示几朵云
    const visibleClouds = Math.floor(cloudCover / 20);
    
    for (let i = 0; i < Math.min(visibleClouds, this.clouds.length); i++) {
      const cloud = this.clouds[i];
      
      // 移动云
      cloud.x += windSpeed * deltaTime * 2;
      if (cloud.x > this.width + cloud.size) {
        cloud.x = -cloud.size;
      }
      
      // 绘制云（多个圆组成）
      ctx.fillStyle = cloudCover > 70 ? 'rgba(150, 150, 160, 0.85)' : 'rgba(255, 255, 255, 0.9)';
      ctx.beginPath();
      ctx.arc(cloud.x, cloud.y, cloud.size * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cloud.x + cloud.size * 0.4, cloud.y, cloud.size * 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cloud.x - cloud.size * 0.3, cloud.y + cloud.size * 0.1, cloud.size * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  
  /**
   * 绘制雨
   */
  drawRain(weather, deltaTime) {
    const ctx = this.ctx;
    const precipitation = weather.precipitation || 1;
    const windSpeed = weather.windSpeed || 5;
    
    // 调整雨滴数量
    const targetCount = Math.min(100, Math.floor(precipitation * 20));
    while (this.raindrops.length < targetCount) {
      this.raindrops.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        speed: 150 + Math.random() * 150,
        length: 15 + Math.random() * 15
      });
    }
    while (this.raindrops.length > targetCount) {
      this.raindrops.pop();
    }
    
    // 绘制雨滴
    ctx.strokeStyle = 'rgba(180, 200, 220, 0.6)';
    ctx.lineWidth = 1.5 * this.dpr;
    ctx.lineCap = 'round';
    
    for (const drop of this.raindrops) {
      drop.y += drop.speed * deltaTime;
      drop.x += windSpeed * deltaTime * 2;
      
      if (drop.y > this.height) {
        drop.y = -20;
        drop.x = Math.random() * this.width;
      }
      if (drop.x > this.width) drop.x = 0;
      if (drop.x < 0) drop.x = this.width;
      
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - windSpeed * 0.5, drop.y + drop.length * this.dpr);
      ctx.stroke();
    }
  }
  
  /**
   * 绘制雪
   */
  drawSnow(weather, deltaTime) {
    const ctx = this.ctx;
    const precipitation = weather.precipitation || 1;
    const windSpeed = weather.windSpeed || 5;
    
    // 调整雪花数量
    const targetCount = Math.min(80, Math.floor(precipitation * 15));
    while (this.snowflakes.length < targetCount) {
      this.snowflakes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        speed: 30 + Math.random() * 40,
        size: 3 + Math.random() * 4
      });
    }
    while (this.snowflakes.length > targetCount) {
      this.snowflakes.pop();
    }
    
    // 绘制雪花
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    
    for (const flake of this.snowflakes) {
      flake.y += flake.speed * deltaTime;
      flake.x += Math.sin(flake.y * 0.01) * 20 * deltaTime + windSpeed * deltaTime;
      
      if (flake.y > this.height) {
        flake.y = -10;
        flake.x = Math.random() * this.width;
      }
      if (flake.x > this.width) flake.x = 0;
      if (flake.x < 0) flake.x = this.width;
      
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.size * this.dpr, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  
  /**
   * 绘制土壤
   */
  drawSoil(moisture = 50) {
    const ctx = this.ctx;
    
    // 根据湿度调整颜色
    let topColor, midColor, bottomColor;
    
    if (moisture < 30) {
      // 干燥
      const dryness = 1 - moisture / 30;
      topColor = this.lerpColor('#8B6914', '#a08020', dryness);
      midColor = this.lerpColor('#6B4914', '#856018', dryness);
      bottomColor = this.lerpColor('#4a3010', '#5a4015', dryness);
    } else if (moisture > 70) {
      // 湿润
      const wetness = (moisture - 70) / 30;
      topColor = this.lerpColor('#8B6914', '#5a5030', wetness);
      midColor = this.lerpColor('#6B4914', '#4a4028', wetness);
      bottomColor = this.lerpColor('#4a3010', '#3a3520', wetness);
    } else {
      // 正常
      topColor = '#8B6914';
      midColor = '#6B4914';
      bottomColor = '#4a3010';
    }
    
    const gradient = ctx.createLinearGradient(0, this.soilY, 0, this.height);
    gradient.addColorStop(0, topColor);
    gradient.addColorStop(0.3, midColor);
    gradient.addColorStop(1, bottomColor);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, this.soilY, this.width, this.soilHeight);
    
    // 积水效果
    if (moisture > 70) {
      const waterLevel = (moisture - 70) / 30;
      ctx.fillStyle = `rgba(100, 130, 160, ${waterLevel * 0.15})`;
      ctx.fillRect(0, this.soilY, this.width, this.soilHeight * 0.1);
    }
    
    // 干裂效果
    if (moisture < 20) {
      const crackIntensity = 1 - moisture / 20;
      ctx.strokeStyle = `rgba(60, 40, 20, ${crackIntensity * 0.5})`;
      ctx.lineWidth = this.dpr;
      
      for (let i = 0; i < 4; i++) {
        const startX = this.width * (0.15 + i * 0.2);
        const startY = this.soilY + 10 * this.dpr;
        
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(startX + 15 * this.dpr, startY + 25 * this.dpr);
        ctx.lineTo(startX + 5 * this.dpr, startY + 40 * this.dpr);
        ctx.stroke();
      }
    }
  }
  
  /**
   * 绘制植物
   */
  drawPlant(plant, deltaTime) {
    const ctx = this.ctx;
    const config = PLANT_CONFIGS[plant.type];
    if (!config) return;
    
    const stage = getCurrentStage(plant);
    const x = this.width / 2;
    const y = this.soilY;
    
    // 植物图标（随生长阶段变大）
    const baseSize = 60;
    const growthScale = 0.5 + plant.growthProgress * 0.5;
    const size = baseSize * growthScale * this.dpr;
    
    // 萎蔫效果
    if (plant.wiltLevel > 0) {
      ctx.globalAlpha = 1 - plant.wiltLevel * 0.3;
    }
    
    // 倾斜效果
    if (plant.tiltAngle > 0) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(plant.tiltAngle * Math.PI / 180);
      ctx.translate(-x, -y);
    }
    
    // 绘制植物 emoji
    ctx.font = `${size}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(stage.emoji, x, y);
    
    if (plant.tiltAngle > 0) {
      ctx.restore();
    }
    
    ctx.globalAlpha = 1;
    
    // 植物信息
    ctx.fillStyle = '#fff';
    ctx.font = `${14 * this.dpr}px sans-serif`;
    ctx.textBaseline = 'top';
    ctx.fillText(`${config.name} - ${stage.name}`, x, y + 10 * this.dpr);
    
    // 健康状态
    const healthEmoji = getHealthEmoji(plant.healthState);
    ctx.fillText(`${healthEmoji} ${plant.healthValue.toFixed(0)}%`, x, y + 30 * this.dpr);
    
    // 生长进度
    const progressPercent = (plant.growthProgress * 100).toFixed(0);
    ctx.fillText(`🌱 ${progressPercent}%`, x, y + 50 * this.dpr);
  }
  
  /**
   * 绘制空地
   */
  drawEmptyPlot() {
    const ctx = this.ctx;
    const x = this.width / 2;
    const y = this.soilY + 50 * this.dpr;
    
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 2 * this.dpr;
    ctx.setLineDash([5 * this.dpr, 5 * this.dpr]);
    
    ctx.beginPath();
    ctx.arc(x, y, 40 * this.dpr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.font = `${14 * this.dpr}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('点击种植', x, y + 50 * this.dpr);
  }
  
  /**
   * 颜色插值
   */
  lerpColor(a, b, t) {
    const parseHex = (hex) => {
      const h = hex.replace('#', '');
      return {
        r: parseInt(h.substring(0, 2), 16),
        g: parseInt(h.substring(2, 4), 16),
        b: parseInt(h.substring(4, 6), 16)
      };
    };
    
    const ca = parseHex(a);
    const cb = parseHex(b);
    
    const r = Math.round(ca.r + (cb.r - ca.r) * t);
    const g = Math.round(ca.g + (cb.g - ca.g) * t);
    const bl = Math.round(ca.b + (cb.b - ca.b) * t);
    
    return `rgb(${r}, ${g}, ${bl})`;
  }
}
