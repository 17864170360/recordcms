import { PhysicsObject } from './physicsObject';
import { Vector2D } from './vector2d';

export interface PhysicsEngineConfig {
  width: number;
  height: number;
  gravity?: number;
  airResistance?: number;
  damping?: number;
}

export class PhysicsEngine {
  public width: number;
  public height: number;
  public gravity: number;
  public airResistance: number;
  public damping: number;
  public objects: PhysicsObject[];
  private timeStep: number;
  private accumulator: number;
  private lastTime: number;
  private showDebug: boolean;
  
  constructor(config: PhysicsEngineConfig) {
    this.width = config.width;
    this.height = config.height;
    this.gravity = config.gravity || 0.5;
    this.airResistance = config.airResistance || 0.01;
    this.damping = config.damping || 0.99;
    this.objects = [];
    this.timeStep = 16; // 约60fps
    this.accumulator = 0;
    this.lastTime = Date.now();
    this.showDebug = false;
  }
  
  public addObject(object: PhysicsObject): void {
    this.objects.push(object);
  }
  
  public removeObject(object: PhysicsObject): void {
    const index = this.objects.indexOf(object);
    if (index !== -1) {
      this.objects.splice(index, 1);
    }
  }
  
  public clearObjects(): void {
    this.objects = [];
  }
  
  public updateBounds(width: number, height: number): void {
    this.width = width;
    this.height = height;
  }
  
  public toggleDebug(): void {
    this.showDebug = !this.showDebug;
  }
  
  public getObjectAt(x: number, y: number): PhysicsObject | null {
    // 从后往前检查，确保最上层的物体被选中
    for (let i = this.objects.length - 1; i >= 0; i--) {
      if (this.objects[i].containsPoint(x, y)) {
        return this.objects[i];
      }
    }
    return null;
  }
  
  private applyGravity(): void {
    const gravityForce = new Vector2D(0, this.gravity);
    this.objects.forEach(obj => {
      obj.applyForce(gravityForce.copy().mult(obj.mass));
    });
  }
  
  private applyAirResistance(): void {
    this.objects.forEach(obj => {
      const airResistance = obj.velocity.copy().mult(-this.airResistance);
      obj.applyForce(airResistance);
    });
  }
  
  private detectCollisions(): void {
    // 简单的双重循环碰撞检测
    for (let i = 0; i < this.objects.length; i++) {
      for (let j = i + 1; j < this.objects.length; j++) {
        const obj1 = this.objects[i];
        const obj2 = this.objects[j];
        
        if (this.isColliding(obj1, obj2)) {
          obj1.handleCollision(obj2);
        }
      }
    }
  }
  
  private isColliding(obj1: PhysicsObject, obj2: PhysicsObject): boolean {
    // 轴对齐包围盒(AABB)碰撞检测
    const box1 = obj1.getBoundingBox();
    const box2 = obj2.getBoundingBox();
    
    return box1.x < box2.x + box2.width &&
           box1.x + box1.width > box2.x &&
           box1.y < box2.y + box2.height &&
           box1.y + box1.height > box2.y;
  }
  
  private updateObjects(deltaTime: number): void {
    this.objects.forEach(obj => {
      obj.update(deltaTime);
      obj.checkBoundaryCollision(this.width, this.height);
    });
  }
  
  public update(): void {
    const currentTime = Date.now();
    const delta = currentTime - this.lastTime;
    this.lastTime = currentTime;
    
    this.accumulator += delta;
    
    // 使用固定时间步长更新物理
    while (this.accumulator >= this.timeStep) {
      this.applyGravity();
      this.applyAirResistance();
      this.updateObjects(this.timeStep / 16); // 归一化到基础时间步长
      this.detectCollisions();
      this.accumulator -= this.timeStep;
    }
  }
  
  public render(ctx: CanvasRenderingContext2D): void {
    // 渲染所有物理对象
    this.objects.forEach(obj => {
      obj.render(ctx);
      
      // 调试信息
      if (this.showDebug) {
        this.renderDebugInfo(ctx, obj);
      }
    });
    
    // 渲染边界
    if (this.showDebug) {
      this.renderBounds(ctx);
    }
  }
  
  private renderDebugInfo(ctx: CanvasRenderingContext2D, obj: PhysicsObject): void {
    // 渲染碰撞边界
    const box = obj.getBoundingBox();
    ctx.strokeStyle = '#FF0000';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(box.x, box.y, box.width, box.height);
    ctx.setLineDash([]);
    
    // 渲染速度矢量
    ctx.strokeStyle = '#00FF00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(obj.position.x, obj.position.y);
    ctx.lineTo(
      obj.position.x + obj.velocity.x * 10,
      obj.position.y + obj.velocity.y * 10
    );
    ctx.stroke();
    
    // 渲染质心
    ctx.fillStyle = '#0000FF';
    ctx.beginPath();
    ctx.arc(obj.position.x, obj.position.y, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // 显示物体信息
    ctx.fillStyle = '#000000';
    ctx.font = '12px Arial';
    ctx.fillText(
      `v:(${obj.velocity.x.toFixed(1)}, ${obj.velocity.y.toFixed(1)})`,
      obj.position.x + 10,
      obj.position.y - 10
    );
  }
  
  private renderBounds(ctx: CanvasRenderingContext2D): void {
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 5]);
    ctx.strokeRect(0, 0, this.width, this.height);
    ctx.setLineDash([]);
    
    // 显示物理参数
    ctx.fillStyle = '#000000';
    ctx.font = '14px Arial';
    ctx.fillText(`重力: ${this.gravity.toFixed(2)}`, 10, 20);
    ctx.fillText(`空气阻力: ${this.airResistance.toFixed(3)}`, 10, 40);
    ctx.fillText(`阻尼: ${this.damping.toFixed(2)}`, 10, 60);
    ctx.fillText(`物体数量: ${this.objects.length}`, 10, 80);
  }
}