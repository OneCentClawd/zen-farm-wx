/**
 * 渲染器
 */

// 植物信息
const PLANTS = {
  'greenery': { name: '绿萝', icon: '🌿' },
  'mint': { name: '薄荷', icon: '🌱' },
  'cactus': { name: '仙人掌', icon: '🌵' },
  'bamboo': { name: '竹子', icon: '🎋' }
};

const STAGES = ['种子', '发芽', '生长', '成熟'];

export default class Renderer {
  constructor(ctx, width, height, pixelRatio) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;
    this.dpr = pixelRatio;
    
    this.skyHeight = height * 0.65;
    this.soilY = this.skyHeight;
    this.soilHeight = height * 0.35;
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
  drawSky(hour) {
    let topColor, bottomColor;
    
    if (hour >= 6 && hour < 8) {
      topColor = '#ff9966';
      bottomColor = '#ffcc99';
    } else if (hour >= 8 && hour < 17) {
      topColor = '#87ceeb';
      bottomColor = '#e0f0ff';
    } else if (hour >= 17 && hour < 19) {
      topColor = '#ff6b6b';
      bottomColor = '#ffd93d';
    } else {
      topColor = '#1a1a2e';
      bottomColor = '#16213e';
    }
    
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.skyHeight);
    gradient.addColorStop(0, topColor);
    gradient.addColorStop(1, bottomColor);
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.width, this.skyHeight);
    
    // 太阳/月亮
    const centerX = this.width / 2;
    const celestialY = 100 * this.dpr;
    
    if (hour >= 6 && hour < 18) {
      // 太阳
      this.ctx.fillStyle = '#ffdc32';
      this.ctx.beginPath();
      this.ctx.arc(centerX, celestialY, 40 * this.dpr, 0, Math.PI * 2);
      this.ctx.fill();
    } else {
      // 月亮
      this.ctx.fillStyle = '#fffadc';
      this.ctx.beginPath();
      this.ctx.arc(centerX, celestialY, 30 * this.dpr, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }
  
  /**
   * 绘制土壤
   */
  drawSoil(moisture = 50) {
    let topColor = '#8B6914';
    
    if (moisture < 30) {
      topColor = '#a07820';
    } else if (moisture > 70) {
      topColor = '#5a5030';
    }
    
    const gradient = this.ctx.createLinearGradient(0, this.soilY, 0, this.height);
    gradient.addColorStop(0, topColor);
    gradient.addColorStop(0.3, '#6B4914');
    gradient.addColorStop(1, '#4a3010');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, this.soilY, this.width, this.soilHeight);
  }
  
  /**
   * 绘制植物
   */
  drawPlant(plant) {
    const info = PLANTS[plant.type] || { name: '未知', icon: '🌱' };
    const x = this.width / 2;
    const y = this.soilY;
    
    // 植物图标
    this.ctx.font = `${80 * this.dpr}px sans-serif`;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'bottom';
    this.ctx.fillText(info.icon, x, y);
    
    // 阶段文字
    const stage = STAGES[plant.stage] || '种子';
    this.ctx.font = `${14 * this.dpr}px sans-serif`;
    this.ctx.fillStyle = '#fff';
    this.ctx.textBaseline = 'top';
    this.ctx.fillText(`${info.name} - ${stage}`, x, y + 10 * this.dpr);
  }
  
  /**
   * 绘制空地
   */
  drawEmptyPlot() {
    const x = this.width / 2;
    const y = this.soilY + 50 * this.dpr;
    
    this.ctx.fillStyle = 'rgba(255,255,255,0.2)';
    this.ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    this.ctx.lineWidth = 2 * this.dpr;
    this.ctx.setLineDash([5 * this.dpr, 5 * this.dpr]);
    
    this.ctx.beginPath();
    this.ctx.arc(x, y, 40 * this.dpr, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();
    this.ctx.setLineDash([]);
    
    this.ctx.fillStyle = 'rgba(255,255,255,0.8)';
    this.ctx.font = `${14 * this.dpr}px sans-serif`;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'top';
    this.ctx.fillText('点击种植', x, y + 50 * this.dpr);
  }
}
