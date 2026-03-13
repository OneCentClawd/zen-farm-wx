/**
 * 游戏主类
 */

import Renderer from './render/Renderer.js';
import UIManager from './ui/UIManager.js';
import { loadOrCreateGame, saveGame, getOfflineHours, cacheWeather, getCachedWeather } from './core/Storage.js';
import { fetchWeather, DEFAULT_WEATHER, updateSoilMoisture } from './core/Environment.js';
import { plantSeed, waterPlot, harvestPlot, removePlant, installShelter, removeShelter, installDehumidifier, removeDehumidifier, updatePlot, createPlot } from './core/GameData.js';
import { getCurrentStage, getPlantEmoji } from './core/Plant.js';
import { PlantType, PLANT_CONFIGS } from './core/PlantTypes.js';

export default class Game {
  constructor() {
    // 获取系统信息
    const sysInfo = wx.getSystemInfoSync();
    this.screenWidth = sysInfo.windowWidth;
    this.screenHeight = sysInfo.windowHeight;
    this.pixelRatio = sysInfo.pixelRatio;
    
    // 创建画布
    this.canvas = wx.createCanvas();
    this.ctx = this.canvas.getContext('2d');
    
    // 设置画布尺寸
    this.canvas.width = this.screenWidth * this.pixelRatio;
    this.canvas.height = this.screenHeight * this.pixelRatio;
    
    // 初始化模块
    this.renderer = new Renderer(this.ctx, this.canvas.width, this.canvas.height, this.pixelRatio);
    this.ui = new UIManager(this.canvas.width, this.canvas.height, this.pixelRatio, this);
    
    // 游戏数据
    this.gameData = null;
    this.weather = DEFAULT_WEATHER;
    this.currentPlotIndex = 0;
    
    // 时间
    this.lastTime = 0;
    this.running = false;
    
    // 自动保存间隔（30秒）
    this.autoSaveInterval = 30000;
    this.lastSaveTime = 0;
    
    // 天气更新间隔（30分钟）
    this.weatherUpdateInterval = 30 * 60 * 1000;
    this.lastWeatherUpdate = 0;
  }
  
  /**
   * 启动游戏
   */
  async start() {
    console.log('🌿 佛系农场启动！');
    console.log(`屏幕: ${this.screenWidth}x${this.screenHeight}, DPR: ${this.pixelRatio}`);
    
    // 加载存档
    this.gameData = loadOrCreateGame();
    
    // 处理离线时间
    const offlineHours = getOfflineHours(this.gameData);
    if (offlineHours > 0) {
      console.log(`📴 离线 ${offlineHours.toFixed(1)} 小时`);
      this.processOffline(offlineHours);
    }
    
    // 绑定触摸事件
    this.bindEvents();
    
    // 获取天气
    await this.updateWeather();
    
    // 开始游戏循环
    this.running = true;
    this.lastTime = Date.now();
    this.gameLoop();
  }
  
  /**
   * 处理离线时间
   */
  processOffline(hours) {
    const plot = this.getCurrentPlot();
    if (plot && plot.plant) {
      const updatedPlot = updatePlot(plot, this.weather, hours);
      this.gameData.plots[this.currentPlotIndex] = updatedPlot;
      this.save();
      console.log(`🌱 模拟离线生长 ${hours.toFixed(1)} 小时`);
    }
  }
  
  /**
   * 绑定事件
   */
  bindEvents() {
    wx.onTouchStart((e) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        const x = touch.clientX * this.pixelRatio;
        const y = touch.clientY * this.pixelRatio;
        this.ui.handleTouch(x, y);
      }
    });
  }
  
  /**
   * 游戏主循环
   */
  gameLoop() {
    if (!this.running) return;
    
    const now = Date.now();
    const deltaTime = (now - this.lastTime) / 1000;
    this.lastTime = now;
    
    this.update(deltaTime, now);
    this.render(deltaTime);
    
    requestAnimationFrame(() => this.gameLoop());
  }
  
  /**
   * 更新逻辑
   */
  update(deltaTime, now) {
    // 自动保存
    if (now - this.lastSaveTime > this.autoSaveInterval) {
      this.save();
      this.lastSaveTime = now;
    }
    
    // 天气更新
    if (now - this.lastWeatherUpdate > this.weatherUpdateInterval) {
      this.updateWeather();
    }
    
    // 土壤湿度自然变化（每帧微量变化）
    const plot = this.getCurrentPlot();
    if (plot) {
      const hoursPassed = deltaTime / 3600;
      plot.soilMoisture = updateSoilMoisture(plot.soilMoisture, this.weather, hoursPassed, false);
    }
  }
  
  /**
   * 渲染画面
   */
  render(deltaTime) {
    const hour = new Date().getHours();
    const plot = this.getCurrentPlot();
    
    this.renderer.clear();
    this.renderer.drawSky(hour, this.weather);
    this.renderer.drawWeather(this.weather, deltaTime);
    this.renderer.drawSoil(plot ? plot.soilMoisture : 50);
    
    if (plot && plot.plant) {
      this.renderer.drawPlant(plot.plant, deltaTime);
    } else {
      this.renderer.drawEmptyPlot();
    }
    
    this.ui.render(this.ctx, this.weather, plot);
  }
  
  /**
   * 获取当前地块
   */
  getCurrentPlot() {
    if (!this.gameData || !this.gameData.plots) return null;
    return this.gameData.plots[this.currentPlotIndex] || null;
  }
  
  /**
   * 更新天气
   */
  async updateWeather() {
    try {
      // 先检查缓存
      const cached = getCachedWeather();
      if (cached) {
        this.weather = cached;
        console.log('🌤️ 使用缓存天气');
        return;
      }
      
      this.weather = await fetchWeather();
      cacheWeather(this.weather);
      this.lastWeatherUpdate = Date.now();
      console.log('🌤️ 天气更新:', this.weather);
    } catch (e) {
      console.error('天气获取失败:', e);
    }
  }
  
  /**
   * 保存游戏
   */
  save() {
    saveGame(this.gameData);
  }
  
  // ============ 游戏操作 ============
  
  /**
   * 种植
   */
  plant(plantType, hardMode = false) {
    const plot = this.getCurrentPlot();
    if (!plot || plot.plant) return;
    
    const newPlot = plantSeed(plot, plantType, hardMode);
    this.gameData.plots[this.currentPlotIndex] = newPlot;
    this.save();
    
    const config = PLANT_CONFIGS[plantType];
    console.log(`🌱 种植: ${config.name}${hardMode ? ' (硬核)' : ''}`);
  }
  
  /**
   * 浇水
   */
  water() {
    const plot = this.getCurrentPlot();
    if (!plot) return;
    
    const newPlot = waterPlot(plot);
    this.gameData.plots[this.currentPlotIndex] = newPlot;
    this.save();
    console.log('💧 浇水完成');
  }
  
  /**
   * 收获
   */
  harvest() {
    const plot = this.getCurrentPlot();
    if (!plot || !plot.plant) return;
    
    const result = harvestPlot(plot);
    if (result.harvested) {
      this.gameData.plots[this.currentPlotIndex] = result.plot;
      this.gameData.totalHarvests = (this.gameData.totalHarvests || 0) + 1;
      this.save();
      console.log(`🌾 收获成功！总收获: ${this.gameData.totalHarvests}`);
    } else {
      console.log('⚠️ 植物还没成熟');
    }
  }
  
  /**
   * 挖除植物
   */
  remove() {
    const plot = this.getCurrentPlot();
    if (!plot || !plot.plant) return;
    
    const newPlot = removePlant(plot);
    this.gameData.plots[this.currentPlotIndex] = newPlot;
    this.save();
    console.log('🗑️ 植物已移除');
  }
  
  /**
   * 切换雨棚
   */
  toggleShelter() {
    const plot = this.getCurrentPlot();
    if (!plot) return;
    
    const newPlot = plot.hasShelter ? removeShelter(plot) : installShelter(plot);
    this.gameData.plots[this.currentPlotIndex] = newPlot;
    this.save();
    console.log(newPlot.hasShelter ? '🏠 安装雨棚' : '🏠 移除雨棚');
  }
  
  /**
   * 切换除湿器
   */
  toggleDehumidifier() {
    const plot = this.getCurrentPlot();
    if (!plot) return;
    
    const newPlot = plot.hasDehumidifier ? removeDehumidifier(plot) : installDehumidifier(plot);
    this.gameData.plots[this.currentPlotIndex] = newPlot;
    this.save();
    console.log(newPlot.hasDehumidifier ? '💨 安装除湿器' : '💨 移除除湿器');
  }
  
  /**
   * 切换地块
   */
  switchPlot(direction) {
    const total = this.gameData.plots.length;
    if (direction > 0) {
      this.currentPlotIndex = (this.currentPlotIndex + 1) % total;
    } else {
      this.currentPlotIndex = (this.currentPlotIndex - 1 + total) % total;
    }
    console.log(`📍 切换到地块 ${this.currentPlotIndex + 1}/${total}`);
  }
  
  /**
   * 添加新地块
   */
  addPlot() {
    this.gameData.plots.push(createPlot());
    this.currentPlotIndex = this.gameData.plots.length - 1;
    this.save();
    console.log(`📍 新增地块，共 ${this.gameData.plots.length} 个`);
  }
  
  /**
   * 获取 UI 管理器
   */
  getUI() {
    return this.ui;
  }
}
