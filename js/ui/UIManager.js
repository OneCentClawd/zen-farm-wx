/**
 * UI 管理器
 */

// 植物信息
const PLANTS = {
  'greenery': { name: '绿萝', icon: '🌿' },
  'mint': { name: '薄荷', icon: '🌱' },
  'cactus': { name: '仙人掌', icon: '🌵' },
  'bamboo': { name: '竹子', icon: '🎋' }
};

export default class UIManager {
  constructor(width, height, pixelRatio, game) {
    this.width = width;
    this.height = height;
    this.dpr = pixelRatio;
    this.game = game;
    
    // 弹窗状态
    this.showModal = null;  // 'plant' | 'difficulty' | null
    this.selectedPlant = null;
    this.modalButtons = [];
    
    // 初始化按钮
    this.initButtons();
  }
  
  /**
   * 初始化按钮
   */
  initButtons() {
    const btnSize = 60 * this.dpr;
    const btnGap = 20 * this.dpr;
    const btnY = this.height - btnSize - 30 * this.dpr;
    const startX = (this.width - (btnSize * 4 + btnGap * 3)) / 2;
    
    this.buttons = [
      { id: 'plant', icon: '🌱', label: '种植', x: startX, y: btnY, w: btnSize, h: btnSize },
      { id: 'water', icon: '💧', label: '浇水', x: startX + btnSize + btnGap, y: btnY, w: btnSize, h: btnSize },
      { id: 'facility', icon: '🏠', label: '设施', x: startX + (btnSize + btnGap) * 2, y: btnY, w: btnSize, h: btnSize },
      { id: 'harvest', icon: '🌾', label: '收获', x: startX + (btnSize + btnGap) * 3, y: btnY, w: btnSize, h: btnSize }
    ];
  }
  
  /**
   * 渲染 UI
   */
  render(ctx, weather, plot) {
    this.drawStatusBar(ctx, weather, plot);
    this.drawButtons(ctx);
    
    if (this.showModal) {
      this.drawModal(ctx);
    }
  }
  
  /**
   * 绘制状态栏
   */
  drawStatusBar(ctx, weather, plot) {
    const barH = 50 * this.dpr;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, 0, this.width, barH);
    
    ctx.fillStyle = '#fff';
    ctx.font = `${14 * this.dpr}px sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    
    const moisture = plot ? plot.soilMoisture : 50;
    const text = `🌡️ ${weather.temperature}°C  💧 ${moisture}%  🌤️`;
    ctx.fillText(text, 15 * this.dpr, barH / 2);
  }
  
  /**
   * 绘制按钮
   */
  drawButtons(ctx) {
    for (const btn of this.buttons) {
      // 背景
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 10 * this.dpr);
      ctx.fill();
      
      // 图标
      ctx.font = `${24 * this.dpr}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(btn.icon, btn.x + btn.w / 2, btn.y + btn.h / 2 - 8 * this.dpr);
      
      // 文字
      ctx.fillStyle = '#333';
      ctx.font = `${10 * this.dpr}px sans-serif`;
      ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + btn.h - 10 * this.dpr);
    }
  }
  
  /**
   * 绘制弹窗
   */
  drawModal(ctx) {
    // 遮罩
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, this.width, this.height);
    
    const modalW = this.width * 0.85;
    const modalH = 300 * this.dpr;
    const modalX = (this.width - modalW) / 2;
    const modalY = (this.height - modalH) / 2;
    
    // 弹窗背景
    ctx.fillStyle = 'rgba(40,40,50,0.95)';
    ctx.beginPath();
    ctx.roundRect(modalX, modalY, modalW, modalH, 15 * this.dpr);
    ctx.fill();
    
    this.modalButtons = [];
    
    if (this.showModal === 'plant') {
      this.drawPlantModal(ctx, modalX, modalY, modalW, modalH);
    } else if (this.showModal === 'difficulty') {
      this.drawDifficultyModal(ctx, modalX, modalY, modalW, modalH);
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
    const plants = Object.keys(PLANTS);
    const btnW = 70 * this.dpr;
    const btnH = 80 * this.dpr;
    const gap = 10 * this.dpr;
    const startX = (this.width - (btnW * 4 + gap * 3)) / 2;
    const btnY = modalY + 70 * this.dpr;
    
    plants.forEach((type, i) => {
      const info = PLANTS[type];
      const bx = startX + i * (btnW + gap);
      
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.beginPath();
      ctx.roundRect(bx, btnY, btnW, btnH, 8 * this.dpr);
      ctx.fill();
      
      ctx.font = `${32 * this.dpr}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(info.icon, bx + btnW / 2, btnY + 35 * this.dpr);
      
      ctx.fillStyle = '#fff';
      ctx.font = `${12 * this.dpr}px sans-serif`;
      ctx.textBaseline = 'bottom';
      ctx.fillText(info.name, bx + btnW / 2, btnY + btnH - 5 * this.dpr);
      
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
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${18 * this.dpr}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('选择难度', this.width / 2, modalY + 20 * this.dpr);
    
    const btnW = 200 * this.dpr;
    const btnH = 45 * this.dpr;
    const gap = 15 * this.dpr;
    const startY = modalY + 70 * this.dpr;
    
    const difficulties = [
      { id: 'easy', label: '🌸 佛系模式' },
      { id: 'normal', label: '🌿 普通模式' },
      { id: 'hard', label: '🔥 硬核模式' }
    ];
    
    difficulties.forEach((d, i) => {
      const by = startY + i * (btnH + gap);
      const bx = (this.width - btnW) / 2;
      
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.beginPath();
      ctx.roundRect(bx, by, btnW, btnH, 8 * this.dpr);
      ctx.fill();
      
      ctx.fillStyle = '#fff';
      ctx.font = `${14 * this.dpr}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(d.label, this.width / 2, by + btnH / 2);
      
      this.modalButtons.push({ difficulty: d.id, x: bx, y: by, w: btnW, h: btnH });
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
    
    // 检查按钮
    for (const btn of this.buttons) {
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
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
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
        if (btn.type) {
          console.log(`选择植物: ${btn.type}`);
          this.selectedPlant = btn.type;
          this.showModal = 'difficulty';
        } else if (btn.difficulty) {
          console.log(`选择难度: ${btn.difficulty}`);
          this.game.plant(this.selectedPlant, btn.difficulty === 'hard');
          this.closeModal();
        }
        return;
      }
    }
    
    // 取消按钮
    if (this.cancelButton) {
      const btn = this.cancelButton;
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
        console.log('取消');
        this.closeModal();
        return;
      }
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
        console.log('设施功能待实现');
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
  }
}
