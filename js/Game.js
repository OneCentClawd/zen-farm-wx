/**
 * 游戏主类
 */

import Renderer from './render/Renderer.js';
import UIManager from './ui/UIManager.js';
import { loadGame, saveGame, createNewGame } from './core/Storage.js';
import { fetchWeather, DEFAULT_WEATHER } from './core/Environment.js';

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
  }
  
  /**
   * 启动游戏
   */
  start() {
    console.log('🌿 佛系农场启动！');
    
    // 加载存档
    this.gameData = loadGame() || createNewGame();
    
    // 绑定触摸事件
    this.bindEvents();
    
    // 获取天气
    this.updateWeather();
    
    // 开始游戏循环
    this.running = true;
    this.lastTime = Date.now();
    this.gameLoop();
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
    
    this.update(deltaTime);
    this.render(deltaTime);
    
    requestAnimationFrame(() => this.gameLoop());
  }
  
  /**
   * 更新逻辑
   */
  update(deltaTime) {
    // TODO: 植物生长等逻辑
  }
  
  /**
   * 渲染画面
   */
  render(deltaTime) {
    const hour = new Date().getHours();
    const plot = this.getCurrentPlot();
    
    this.renderer.clear();
    this.renderer.drawSky(hour);
    this.renderer.drawSoil(plot ? plot.soilMoisture : 50);
    
    if (plot && plot.plant) {
      this.renderer.drawPlant(plot.plant);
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
      this.weather = await fetchWeather();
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
    
    plot.plant = {
      type: plantType,
      stage: 0,
      health: 100,
      plantedAt: Date.now(),
      hardMode: hardMode
    };
    
    this.save();
    console.log(`🌱 种植: ${plantType}${hardMode ? ' (硬核)' : ''}`);
  }
  
  /**
   * 浇水
   */
  water() {
    const plot = this.getCurrentPlot();
    if (!plot) return;
    
    plot.soilMoisture = Math.min(100, (plot.soilMoisture || 50) + 20);
    this.save();
    console.log('💧 浇水完成');
  }
  
  /**
   * 收获
   */
  harvest() {
    const plot = this.getCurrentPlot();
    if (!plot || !plot.plant) return;
    
    if (plot.plant.stage >= 3) {
      console.log(`🌾 收获: ${plot.plant.type}`);
      plot.plant = null;
      this.save();
    } else {
      console.log('⚠️ 植物还没成熟');
    }
  }
  
  /**
   * 获取 UI 管理器（供外部调用）
   */
  getUI() {
    return this.ui;
  }
}
