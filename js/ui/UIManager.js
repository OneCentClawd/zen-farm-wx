/**
 * UI 管理器 - 完整版
 */

import { PlantType, PLANT_CONFIGS } from '../core/PlantTypes.js';
import { getWeatherIcon, getWeatherDescription } from '../core/Environment.js';
import { getCurrentStage } from '../core/Plant.js';

export default class UIManager {
  constructor(width, height, pixelRatio, game) {
    this.width = width;
    this.height = height;
    this.dpr = pixelRatio;
    this.game = game;
    
    // 弹窗状态
    this.showModal = null;  // 'plant' | 'difficulty' | 'facility' | null
    this.selectedPlant = null;
    this.modalButtons = [];
    this.cancelButton = null;
    
    // 状态栏展开
    this.statusBarExpanded = false;
    
    // 初始化按钮
    this.initButtons();
  }
  
  /**
   * 初始化按钮
   */
  initButtons() {
    const btnSize = 60 * this.dpr;
    const btnGap = 15 * this.dpr;
    const btnY = this.height - btnSize - 30 * this.dpr;
    const startX = (this.width - (btnSize * 4 + btnGap * 3)) / 2;
    
    this.buttons = [
      { id: 'plant', icon: '🌱', label: '种植', x: startX, y: btnY, w: btnSize, h: btnSize },
      { id: 'water', icon: '💧', label: '浇水', x: startX + btnSize + btnGap, y: btnY, w: btnSize, h: btnSize },
      { id: 'facility', icon: '🏠', label: '设施', x: startX + (btnSize + btnGap) * 2, y: btnY, w: btnSize, h: btnSize },
      { id: 'harvest', icon: '🌾', label: '收获', x: startX + (btnSize + btnGap) * 3, y: btnY, w: btnSize, h: btnSize }
    ];
    
    // 地块切换箭头
    this.arrowSize = 40 * this.dpr;
    this.leftArrow = { x: 20 * this.dpr, y: this.height / 2 - this.arrowSize / 2, w: this.arrowSize, h: this.arrowSize };
    this.rightArrow = { x: this.width - 20 * this.dpr - this.arrowSize, y: this.height / 2 - this.arrowSize / 2, w: this.arrowSize, h: this.arrowSize };
  }
  
  /**
   * 渲染 UI
   */
  render(ctx, weather, plot) {
    this.drawStatusBar(ctx, weather, plot);
    this.drawButtons(ctx, plot);
    this.drawPlotIndicator(ctx);
    
    if (this.showModal) {
      this.drawModal(ctx, plot);
    }
  }
  
  /**
   * 绘制状态栏
   */
  drawStatusBar(ctx, weather, plot) {
    const barH = this.statusBarExpanded ? 120 * this.dpr : 50 * this.dpr;
    
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.beginPath();
    ctx.roundRect(10 * this.dpr, 10 * this.dpr, this.width - 20 * this.dpr, barH, 10 * this.dpr);
    ctx.fill();
    
    ctx.fillStyle = '#fff';
    ctx.font = `${14 * this.dpr}px sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    
    const moisture = plot ? (plot.soilMoisture || 50).toFixed(0) : 50;
    const weatherIcon = getWeatherIcon(weather.weatherCode);
    const temp = weather.temperature.toFixed(0);
    
    const line1 = `${weatherIcon} ${temp}°C  💧 ${moisture}%  💨 ${weather.windSpeed.toFixed(0)}km/h`;
    ctx.fillText(line1, 25 * this.dpr, 35 * this.dpr);
    
    if (this.statusBarExpanded && plot && plot.plant) {
      const stage = getCurrentStage(plot.plant);
      const config = PLANT_CONFIGS[plot.plant.type];
      
      ctx.fillText(`🌱 ${config.name} - ${stage.name}`, 25 * this.dpr, 65 * this.dpr);
      ctx.fillText(`❤️ ${plot.plant.healthValue.toFixed(0)}%  📊 ${(plot.plant.growthProgress * 100).toFixed(0)}%`, 25 * this.dpr, 95 * this.dpr);
    }
    
    // 展开/收起指示
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = `${10 * this.dpr}px sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText(this.statusBarExpanded ? '▲' : '▼', this.width - 25 * this.dpr, 35 * this.dpr);
  }
  
  /**
   * 绘制按钮
   */
  drawButtons(ctx, plot) {
    for (const btn of this.buttons) {
      // 根据状态调整透明度
      let alpha = 1;
      if (btn.id === 'plant' && plot && plot.plant) alpha = 0.5;
      if (btn.id === 'harvest' && (!plot || !plot.plant || plot.plant.growthProgress < 1)) alpha = 0.5;
      
      // 背景
      ctx.fillStyle = `rgba(255,255,255,${0.9 * alpha})`;
      ctx.beginPath();
      ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 12 * this.dpr);
      ctx.fill();
      
      // 图标
      ctx.globalAlpha = alpha;
      ctx.font = `${26 * this.dpr}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(btn.icon, btn.x + btn.w / 2, btn.y + btn.h / 2 - 8 * this.dpr);
      
      // 文字
      ctx.fillStyle = '#333';
      ctx.font = `${11 * this.dpr}px sans-serif`;
      ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + btn.h - 12 * this.dpr);
      ctx.globalAlpha = 1;
    }
    
    // 地块切换箭头
    const totalPlots = this.game.gameData ? this.game.gameData.plots.length : 1;
    if (totalPlots > 1) {
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.font = `${30 * this.dpr}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('◀', this.leftArrow.x + this.leftArrow.w / 2, this.leftArrow.y + this.leftArrow.h / 2);
      ctx.fillText('▶', this.rightArrow.x + this.rightArrow.w / 2, this.rightArrow.y + this.rightArrow.h / 2);
    }
  }
  
  /**
   * 绘制地块指示器
   */
  drawPlotIndicator(ctx) {
    const totalPlots = this.game.gameData ? this.game.gameData.plots.length : 1;
    const current = this.game.currentPlotIndex + 1;
    
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = `${12 * this.dpr}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`${current}/${totalPlots}`, this.width / 2, this.height - 100 * this.dpr);
  }
  
  /**
   * 绘制弹窗
   */
  drawModal(ctx, plot) {
    // 遮罩
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, this.width, this.height);
    
    const modalW = this.width * 0.9;
    const modalH = this.showModal === 'facility' ? 250 * this.dpr : 320 * this.dpr;
    const modalX = (this.width - modalW) / 2;
    const modalY = (this.height - modalH) / 2;
    
    // 弹窗背景
    ctx.fillStyle = 'rgba(30,30,40,0.95)';
    ctx.beginPath();
    ctx.roundRect(modalX, modalY, modalW, modalH, 15 * this.dpr);
    ctx.fill();
    
    this.modalButtons = [];
    
    if (this.showModal === 'plant') {
      this.drawPlantModal(ctx, modalX, modalY, modalW, modalH);
    } else if (this.showModal === 'difficulty') {
      this.drawDifficultyModal(ctx, modalX, modalY, modalW, modalH);
    } else if (this.showModal === 'facility') {
      this.drawFacilityModal(ctx, modalX, modalY, modalW, modalH, plot);
    }
  }
  
  /**
   * 绘制植物选择弹窗
   */
  drawPlantModal(ctx, modalX, modalY, modalW, modalH) {
    // 标题
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${18 * this.dpr}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('选择植物', this.width / 2, modalY + 20 * this.dpr);
    
    // 植物选项
    const plants = Object.keys(PLANT_CONFIGS);
    const btnW = (modalW - 50 * this.dpr) / 4;
    const btnH = 100 * this.dpr;
    const gap = 10 * this.dpr;
    const startX = modalX + 20 * this.dpr;
    const btnY = modalY + 60 * this.dpr;
    
    plants.forEach((type, i) => {
      const config = PLANT_CONFIGS[type];
      const bx = startX + i * (btnW + gap);
      
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.beginPath();
      ctx.roundRect(bx, btnY, btnW, btnH, 10 * this.dpr);
      ctx.fill();
      
      // Emoji
      ctx.font = `${36 * this.dpr}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(config.emoji, bx + btnW / 2, btnY + 40 * this.dpr);
      
      // 名称
      ctx.fillStyle = '#fff';
      ctx.font = `${12 * this.dpr}px sans-serif`;
      ctx.fillText(config.name, bx + btnW / 2, btnY + 75 * this.dpr);
      
      // 难度
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.font = `${10 * this.dpr}px sans-serif`;
      ctx.fillText('★'.repeat(config.difficulty), bx + btnW / 2, btnY + btnH - 10 * this.dpr);
      
      this.modalButtons.push({ type, x: bx, y: btnY, w: btnW, h: btnH });
    });
    
    // 取消按钮
    this.drawCancelButton(ctx, modalY + modalH - 60 * this.dpr);
  }
  
  /**
   * 绘制难度选择弹窗
   */
  drawDifficultyModal(ctx, modalX, modalY, modalW, modalH) {
    // 标题
    const config = PLANT_CONFIGS[this.selectedPlant];
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${18 * this.dpr}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(`种植${config.name}`, this.width / 2, modalY + 20 * this.dpr);
    
    const btnW = 220 * this.dpr;
    const btnH = 55 * this.dpr;
    const gap = 15 * this.dpr;
    const startY = modalY + 70 * this.dpr;
    
    const difficulties = [
      { id: 'easy', label: '🌸 佛系模式', desc: '智能提示，轻松养护' },
      { id: 'normal', label: '🌿 普通模式', desc: '部分提示，自主养护' },
      { id: 'hard', label: '🔥 硬核模式', desc: '无提示，真实挑战' }
    ];
    
    difficulties.forEach((d, i) => {
      const by = startY + i * (btnH + gap);
      const bx = (this.width - btnW) / 2;
      
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.beginPath();
      ctx.roundRect(bx, by, btnW, btnH, 10 * this.dpr);
      ctx.fill();
      
      ctx.fillStyle = '#fff';
      ctx.font = `${15 * this.dpr}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(d.label, this.width / 2, by + 20 * this.dpr);
      
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.font = `${11 * this.dpr}px sans-serif`;
      ctx.fillText(d.desc, this.width / 2, by + 40 * this.dpr);
      
      this.modalButtons.push({ difficulty: d.id, x: bx, y: by, w: btnW, h: btnH });
    });
    
    // 取消按钮
    this.drawCancelButton(ctx, modalY + modalH - 60 * this.dpr);
  }
  
  /**
   * 绘制设施弹窗
   */
  drawFacilityModal(ctx, modalX, modalY, modalW, modalH, plot) {
    // 标题
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${18 * this.dpr}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('设施管理', this.width / 2, modalY + 20 * this.dpr);
    
    const btnW = 200 * this.dpr;
    const btnH = 50 * this.dpr;
    const gap = 15 * this.dpr;
    const startY = modalY + 60 * this.dpr;
    
    const hasShelter = plot && plot.hasShelter;
    const hasDehumidifier = plot && plot.hasDehumidifier;
    
    const facilities = [
      { id: 'shelter', label: hasShelter ? '🏠 移除雨棚' : '🏠 安装雨棚', active: hasShelter },
      { id: 'dehumidifier', label: hasDehumidifier ? '💨 移除除湿器' : '💨 安装除湿器', active: hasDehumidifier }
    ];
    
    facilities.forEach((f, i) => {
      const by = startY + i * (btnH + gap);
      const bx = (this.width - btnW) / 2;
      
      ctx.fillStyle = f.active ? 'rgba(76, 175, 80, 0.3)' : 'rgba(255,255,255,0.1)';
      ctx.beginPath();
      ctx.roundRect(bx, by, btnW, btnH, 10 * this.dpr);
      ctx.fill();
      
      ctx.fillStyle = '#fff';
      ctx.font = `${14 * this.dpr}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(f.label, this.width / 2, by + btnH / 2);
      
      this.modalButtons.push({ facility: f.id, x: bx, y: by, w: btnW, h: btnH });
    });
    
    // 取消按钮
    this.drawCancelButton(ctx, modalY + modalH - 60 * this.dpr);
  }
  
  /**
   * 绘制取消按钮
   */
  drawCancelButton(ctx, y) {
    const btnW = 100 * this.dpr;
    const btnH = 40 * this.dpr;
    const x = (this.width - btnW) / 2;
    
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath();
    ctx.roundRect(x, y, btnW, btnH, 8 * this.dpr);
    ctx.fill();
    
    ctx.fillStyle = '#fff';
    ctx.font = `${14 * this.dpr}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('取消', this.width / 2, y + btnH / 2);
    
    this.cancelButton = { x, y, w: btnW, h: btnH };
  }
  
  /**
   * 处理触摸
   */
  handleTouch(x, y) {
    console.log(`触摸: (${x.toFixed(0)}, ${y.toFixed(0)})`);
    
    // 弹窗优先
    if (this.showModal) {
      this.handleModalTouch(x, y);
      return;
    }
    
    // 状态栏点击
    const barH = this.statusBarExpanded ? 120 * this.dpr : 50 * this.dpr;
    if (y < barH + 10 * this.dpr && x > 10 * this.dpr && x < this.width - 10 * this.dpr) {
      this.statusBarExpanded = !this.statusBarExpanded;
      return;
    }
    
    // 地块切换箭头
    if (this.isInRect(x, y, this.leftArrow)) {
      this.game.switchPlot(-1);
      return;
    }
    if (this.isInRect(x, y, this.rightArrow)) {
      this.game.switchPlot(1);
      return;
    }
    
    // 按钮
    for (const btn of this.buttons) {
      if (this.isInRect(x, y, btn)) {
        console.log(`点击按钮: ${btn.id}`);
        this.handleButtonClick(btn.id);
        return;
      }
    }
  }
  
  /**
   * 处理弹窗触摸
   */
  handleModalTouch(x, y) {
    // 检查选项按钮
    for (const btn of this.modalButtons) {
      if (this.isInRect(x, y, btn)) {
        if (btn.type) {
          console.log(`选择植物: ${btn.type}`);
          this.selectedPlant = btn.type;
          this.showModal = 'difficulty';
        } else if (btn.difficulty) {
          console.log(`选择难度: ${btn.difficulty}`);
          this.game.plant(this.selectedPlant, btn.difficulty === 'hard');
          this.closeModal();
        } else if (btn.facility) {
          console.log(`设施操作: ${btn.facility}`);
          if (btn.facility === 'shelter') {
            this.game.toggleShelter();
          } else if (btn.facility === 'dehumidifier') {
            this.game.toggleDehumidifier();
          }
          this.closeModal();
        }
        return;
      }
    }
    
    // 取消按钮
    if (this.cancelButton && this.isInRect(x, y, this.cancelButton)) {
      console.log('取消');
      this.closeModal();
      return;
    }
    
    // 点击遮罩关闭
    this.closeModal();
  }
  
  /**
   * 处理按钮点击
   */
  handleButtonClick(id) {
    const plot = this.game.getCurrentPlot();
    
    switch (id) {
      case 'plant':
        if (!plot || !plot.plant) {
          this.showModal = 'plant';
        } else {
          console.log('⚠️ 已有植物');
        }
        break;
      case 'water':
        this.game.water();
        break;
      case 'harvest':
        this.game.harvest();
        break;
      case 'facility':
        this.showModal = 'facility';
        break;
    }
  }
  
  /**
   * 关闭弹窗
   */
  closeModal() {
    this.showModal = null;
    this.selectedPlant = null;
    this.modalButtons = [];
    this.cancelButton = null;
  }
  
  /**
   * 点击检测
   */
  isInRect(x, y, rect) {
    return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
  }
}
