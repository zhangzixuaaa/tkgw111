// Bouncing Panda - H5 游戏
// 简单但完整的弹跳游戏

class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    
    this.gameState = 'start'; // 'start', 'playing', 'gameOver'
    this.score = 0;
    this.bestScore = parseInt(localStorage.getItem('bouncingPandaBestScore')) || 0;
    
    this.gravity = 0.5;
    this.jumpForce = -12;
    
    this.panda = {
      x: 100,
      y: 0,
      width: 50,
      height: 50,
      velocityY: 0,
      isJumping: false
    };
    
    this.platforms = [];
    this.platformSpeed = 2;
    this.platformSpacing = 150;
    
    this.clouds = [];
    
    this.init();
    this.setupEventListeners();
    this.setupUI();
  }
  
  init() {
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
    
    this.generateInitialPlatforms();
    this.generateClouds();
    
    this.gameLoop();
  }
  
  resizeCanvas() {
    const container = document.getElementById('game-container');
    const maxWidth = 400;
    const maxHeight = 600;
    
    const aspectRatio = maxWidth / maxHeight;
    let width = window.innerWidth - 40;
    let height = window.innerHeight - 40;
    
    if (width / height > aspectRatio) {
      width = height * aspectRatio;
    } else {
      height = width / aspectRatio;
    }
    
    this.canvas.width = Math.min(width, maxWidth);
    this.canvas.height = Math.min(height, maxHeight);
    
    this.panda.x = this.canvas.width * 0.2;
    if (this.gameState === 'start') {
      this.panda.y = this.canvas.height - 100;
    }
  }
  
  setupEventListeners() {
    const handleInput = (e) => {
      e.preventDefault();
      if (this.gameState === 'playing') {
        this.jump();
      }
    };
    
    this.canvas.addEventListener('click', handleInput);
    this.canvas.addEventListener('touchstart', handleInput);
    
    document.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && this.gameState === 'playing') {
        e.preventDefault();
        this.jump();
      }
    });
  }
  
  setupUI() {
    document.getElementById('start-btn').addEventListener('click', () => {
      this.startGame();
    });
    
    document.getElementById('restart-btn').addEventListener('click', () => {
      this.startGame();
    });
    
    this.updateBestScoreDisplay();
  }
  
  startGame() {
    this.gameState = 'playing';
    this.score = 0;
    this.panda.y = this.canvas.height - 100;
    this.panda.velocityY = 0;
    this.platforms = [];
    this.generateInitialPlatforms();
    
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('game-over-screen').classList.add('hidden');
    
    this.updateScoreDisplay();
  }
  
  gameOver() {
    this.gameState = 'gameOver';
    
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      localStorage.setItem('bouncingPandaBestScore', this.bestScore);
    }
    
    document.getElementById('final-score').textContent = `得分: ${this.score}`;
    this.updateBestScoreDisplay();
    document.getElementById('game-over-screen').classList.remove('hidden');
  }
  
  jump() {
    if (!this.panda.isJumping) {
      this.panda.velocityY = this.jumpForce;
      this.panda.isJumping = true;
    }
  }
  
  generateInitialPlatforms() {
    this.platforms = [];
    
    this.platforms.push({
      x: 0,
      y: this.canvas.height - 50,
      width: this.canvas.width,
      height: 20,
      type: 'ground'
    });
    
    for (let i = 1; i < 8; i++) {
      this.generatePlatform(this.canvas.height - 50 - i * this.platformSpacing);
    }
  }
  
  generatePlatform(y) {
    const minWidth = 60;
    const maxWidth = 120;
    const width = Math.random() * (maxWidth - minWidth) + minWidth;
    const x = Math.random() * (this.canvas.width - width);
    
    this.platforms.push({
      x: x,
      y: y,
      width: width,
      height: 15,
      type: Math.random() > 0.8 ? 'moving' : 'normal',
      direction: Math.random() > 0.5 ? 1 : -1
    });
  }
  
  generateClouds() {
    this.clouds = [];
    for (let i = 0; i < 5; i++) {
      this.clouds.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height * 0.5,
        size: Math.random() * 40 + 30,
        speed: Math.random() * 0.5 + 0.2
      });
    }
  }
  
  update() {
    if (this.gameState !== 'playing') return;
    
    this.panda.velocityY += this.gravity;
    this.panda.y += this.panda.velocityY;
    
    this.panda.isJumping = true;
    
    for (let platform of this.platforms) {
      if (platform.type === 'moving') {
        platform.x += platform.direction * 1.5;
        if (platform.x <= 0 || platform.x + platform.width >= this.canvas.width) {
          platform.direction *= -1;
        }
      }
      
      if (this.panda.velocityY > 0 &&
          this.panda.x + this.panda.width > platform.x &&
          this.panda.x < platform.x + platform.width &&
          this.panda.y + this.panda.height >= platform.y &&
          this.panda.y + this.panda.height <= platform.y + platform.height + 10) {
        this.panda.y = platform.y - this.panda.height;
        this.panda.velocityY = this.jumpForce;
        this.panda.isJumping = false;
        
        if (platform.type !== 'ground') {
          this.score += 10;
          this.updateScoreDisplay();
        }
      }
    }
    
    if (this.panda.y < this.canvas.height * 0.4) {
      const moveAmount = this.canvas.height * 0.4 - this.panda.y;
      this.panda.y = this.canvas.height * 0.4;
      
      for (let platform of this.platforms) {
        platform.y += moveAmount;
      }
      
      this.platforms = this.platforms.filter(p => p.y < this.canvas.height + 50);
      
      const topPlatform = this.platforms.reduce((min, p) => p.y < min.y ? p : min, this.platforms[0]);
      if (topPlatform.y > 50) {
        this.generatePlatform(topPlatform.y - this.platformSpacing);
      }
      
      for (let cloud of this.clouds) {
        cloud.y += moveAmount * 0.3;
        if (cloud.y > this.canvas.height) {
          cloud.y = -cloud.size;
          cloud.x = Math.random() * this.canvas.width;
        }
      }
      
      this.score += Math.floor(moveAmount);
      this.updateScoreDisplay();
    }
    
    for (let cloud of this.clouds) {
      cloud.x -= cloud.speed;
      if (cloud.x + cloud.size < 0) {
        cloud.x = this.canvas.width;
        cloud.y = Math.random() * this.canvas.height * 0.5;
      }
    }
    
    if (this.panda.y > this.canvas.height) {
      this.gameOver();
    }
  }
  
  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    this.drawBackground();
    this.drawClouds();
    this.drawPlatforms();
    this.drawPanda();
  }
  
  drawBackground() {
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(0.6, '#E0F6FF');
    gradient.addColorStop(1, '#90EE90');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }
  
  drawClouds() {
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    for (let cloud of this.clouds) {
      this.drawCloud(cloud.x, cloud.y, cloud.size);
    }
  }
  
  drawCloud(x, y, size) {
    this.ctx.beginPath();
    this.ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
    this.ctx.arc(x + size * 0.4, y - size * 0.1, size * 0.4, 0, Math.PI * 2);
    this.ctx.arc(x + size * 0.8, y, size * 0.5, 0, Math.PI * 2);
    this.ctx.arc(x + size * 0.4, y + size * 0.2, size * 0.35, 0, Math.PI * 2);
    this.ctx.fill();
  }
  
  drawPlatforms() {
    for (let platform of this.platforms) {
      if (platform.type === 'ground') {
        const groundGradient = this.ctx.createLinearGradient(0, platform.y, 0, platform.y + platform.height);
        groundGradient.addColorStop(0, '#8B4513');
        groundGradient.addColorStop(1, '#654321');
        this.ctx.fillStyle = groundGradient;
        this.ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
        
        this.ctx.fillStyle = '#228B22';
        this.ctx.fillRect(platform.x, platform.y, platform.width, 5);
      } else {
        const platformGradient = this.ctx.createLinearGradient(0, platform.y, 0, platform.y + platform.height);
        platformGradient.addColorStop(0, '#DEB887');
        platformGradient.addColorStop(1, '#D2691E');
        this.ctx.fillStyle = platformGradient;
        this.ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
        
        this.ctx.fillStyle = platform.type === 'moving' ? '#FF69B4' : '#32CD32';
        this.ctx.fillRect(platform.x, platform.y, platform.width, 3);
      }
    }
  }
  
  drawPanda() {
    const x = this.panda.x;
    const y = this.panda.y;
    const w = this.panda.width;
    const h = this.panda.height;
    
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.beginPath();
    this.ctx.ellipse(x + w/2, y + h/2, w/2.2, h/2, 0, 0, Math.PI * 2);
    this.ctx.fill();
    
    this.ctx.fillStyle = '#000000';
    this.ctx.beginPath();
    this.ctx.ellipse(x + w/2, y + h/2.5, w/3, h/4, 0, 0, Math.PI * 2);
    this.ctx.fill();
    
    this.ctx.fillStyle = '#000000';
    this.ctx.beginPath();
    this.ctx.arc(x + w * 0.2, y + h * 0.15, w * 0.18, 0, Math.PI * 2);
    this.ctx.arc(x + w * 0.8, y + h * 0.15, w * 0.18, 0, Math.PI * 2);
    this.ctx.fill();
    
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.beginPath();
    this.ctx.arc(x + w/2, y + h * 0.35, w * 0.3, 0, Math.PI * 2);
    this.ctx.fill();
    
    this.ctx.fillStyle = '#000000';
    this.ctx.beginPath();
    this.ctx.ellipse(x + w * 0.35, y + h * 0.3, w * 0.1, h * 0.08, 0, 0, Math.PI * 2);
    this.ctx.ellipse(x + w * 0.65, y + h * 0.3, w * 0.1, h * 0.08, 0, 0, Math.PI * 2);
    this.ctx.fill();
    
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.beginPath();
    this.ctx.arc(x + w * 0.35, y + h * 0.3, w * 0.04, 0, Math.PI * 2);
    this.ctx.arc(x + w * 0.65, y + h * 0.3, w * 0.04, 0, Math.PI * 2);
    this.ctx.fill();
    
    this.ctx.fillStyle = '#000000';
    this.ctx.beginPath();
    this.ctx.arc(x + w * 0.5, y + h * 0.42, w * 0.06, 0, Math.PI * 2);
    this.ctx.fill();
    
    this.ctx.strokeStyle = '#000000';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.arc(x + w * 0.5, y + h * 0.48, w * 0.1, 0.2, Math.PI - 0.2);
    this.ctx.stroke();
  }
  
  updateScoreDisplay() {
    document.getElementById('score').textContent = `分数: ${this.score}`;
  }
  
  updateBestScoreDisplay() {
    document.getElementById('best-score').textContent = `最高分: ${this.bestScore}`;
  }
  
  gameLoop() {
    this.update();
    this.draw();
    requestAnimationFrame(() => this.gameLoop());
  }
}

window.addEventListener('load', () => {
  new Game();
});
