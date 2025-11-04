import { PhysicsObject, PhysicsObjectConfig } from './physicsObject';
import { Vector2D } from './vector2d';

export interface BallConfig extends PhysicsObjectConfig {
  radius: number;
}

export class Ball extends PhysicsObject {
  public radius: number;
  
  constructor(config: BallConfig) {
    super(config);
    this.radius = config.radius;
  }
  
  public render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.translate(this.position.x, this.position.y);
    ctx.rotate(this.rotation);
    
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();
    
    // 绘制高光
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.arc(-this.radius / 3, -this.radius / 3, this.radius / 3, 0, Math.PI * 2);
    ctx.fill();
    
    // 绘制轮廓
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.restore();
  }
  
  public containsPoint(x: number, y: number): boolean {
    const dx = x - this.position.x;
    const dy = y - this.position.y;
    return dx * dx + dy * dy <= this.radius * this.radius;
  }
  
  public getBoundingBox(): { x: number; y: number; width: number; height: number } {
    return {
      x: this.position.x - this.radius,
      y: this.position.y - this.radius,
      width: this.radius * 2,
      height: this.radius * 2
    };
  }
}

export interface RectangleConfig extends PhysicsObjectConfig {
  width: number;
  height: number;
}

export class Rectangle extends PhysicsObject {
  public width: number;
  public height: number;
  
  constructor(config: RectangleConfig) {
    super(config);
    this.width = config.width;
    this.height = config.height;
  }
  
  public render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.translate(this.position.x, this.position.y);
    ctx.rotate(this.rotation);
    
    ctx.fillStyle = this.color;
    ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
    
    // 绘制高光
    const gradient = ctx.createLinearGradient(
      -this.width / 2, -this.height / 2,
      this.width / 2, this.height / 2
    );
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0.1)');
    ctx.fillStyle = gradient;
    ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
    
    // 绘制轮廓
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-this.width / 2, -this.height / 2, this.width, this.height);
    
    ctx.restore();
  }
  
  public containsPoint(x: number, y: number): boolean {
    const dx = x - this.position.x;
    const dy = y - this.position.y;
    
    // 考虑旋转
    const cos = Math.cos(-this.rotation);
    const sin = Math.sin(-this.rotation);
    
    const rotatedX = dx * cos - dy * sin;
    const rotatedY = dx * sin + dy * cos;
    
    return Math.abs(rotatedX) <= this.width / 2 && Math.abs(rotatedY) <= this.height / 2;
  }
  
  public getBoundingBox(): { x: number; y: number; width: number; height: number } {
    if (this.rotation === 0) {
      return {
        x: this.position.x - this.width / 2,
        y: this.position.y - this.height / 2,
        width: this.width,
        height: this.height
      };
    }
    
    // 计算旋转后的边界框
    const cos = Math.abs(Math.cos(this.rotation));
    const sin = Math.abs(Math.sin(this.rotation));
    
    const width = this.width * cos + this.height * sin;
    const height = this.width * sin + this.height * cos;
    
    return {
      x: this.position.x - width / 2,
      y: this.position.y - height / 2,
      width: width,
      height: height
    };
  }
}

export interface TriangleConfig extends PhysicsObjectConfig {
  size: number;
}

export class Triangle extends PhysicsObject {
  public size: number;
  private vertices: Vector2D[];
  
  constructor(config: TriangleConfig) {
    super(config);
    this.size = config.size;
    this.vertices = this.calculateVertices();
  }
  
  private calculateVertices(): Vector2D[] {
    const vertices = [];
    const angle = Math.PI * 2 / 3;
    
    for (let i = 0; i < 3; i++) {
      const x = Math.cos(angle * i - Math.PI / 2) * this.size / 2;
      const y = Math.sin(angle * i - Math.PI / 2) * this.size / 2;
      vertices.push(new Vector2D(x, y));
    }
    
    return vertices;
  }
  
  public render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.translate(this.position.x, this.position.y);
    ctx.rotate(this.rotation);
    
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.moveTo(this.vertices[0].x, this.vertices[0].y);
    ctx.lineTo(this.vertices[1].x, this.vertices[1].y);
    ctx.lineTo(this.vertices[2].x, this.vertices[2].y);
    ctx.closePath();
    ctx.fill();
    
    // 绘制高光
    const gradient = ctx.createLinearGradient(
      this.vertices[0].x, this.vertices[0].y,
      this.vertices[1].x, this.vertices[1].y
    );
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0.1)');
    ctx.fillStyle = gradient;
    ctx.fill();
    
    // 绘制轮廓
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.restore();
  }
  
  public containsPoint(x: number, y: number): boolean {
    const dx = x - this.position.x;
    const dy = y - this.position.y;
    
    // 考虑旋转
    const cos = Math.cos(-this.rotation);
    const sin = Math.sin(-this.rotation);
    
    const rotatedX = dx * cos - dy * sin;
    const rotatedY = dx * sin + dy * cos;
    
    // 点在三角形内的判断（重心坐标法）
    const v0 = new Vector2D(
      this.vertices[2].x - this.vertices[0].x,
      this.vertices[2].y - this.vertices[0].y
    );
    const v1 = new Vector2D(
      this.vertices[1].x - this.vertices[0].x,
      this.vertices[1].y - this.vertices[0].y
    );
    const v2 = new Vector2D(
      rotatedX - this.vertices[0].x,
      rotatedY - this.vertices[0].y
    );
    
    const dot00 = v0.dot(v0);
    const dot01 = v0.dot(v1);
    const dot02 = v0.dot(v2);
    const dot11 = v1.dot(v1);
    const dot12 = v1.dot(v2);
    
    const invDenom = 1 / (dot00 * dot11 - dot01 * dot01);
    const u = (dot11 * dot02 - dot01 * dot12) * invDenom;
    const v = (dot00 * dot12 - dot01 * dot02) * invDenom;
    
    return (u >= 0) && (v >= 0) && (u + v < 1);
  }
  
  public getBoundingBox(): { x: number; y: number; width: number; height: number } {
    if (this.rotation === 0) {
      const minX = Math.min(this.vertices[0].x, this.vertices[1].x, this.vertices[2].x);
      const maxX = Math.max(this.vertices[0].x, this.vertices[1].x, this.vertices[2].x);
      const minY = Math.min(this.vertices[0].y, this.vertices[1].y, this.vertices[2].y);
      const maxY = Math.max(this.vertices[0].y, this.vertices[1].y, this.vertices[2].y);
      
      return {
        x: this.position.x + minX,
        y: this.position.y + minY,
        width: maxX - minX,
        height: maxY - minY
      };
    }
    
    // 计算旋转后的边界框
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    
    this.vertices.forEach(v => {
      const rotatedX = v.x * Math.cos(this.rotation) - v.y * Math.sin(this.rotation);
      const rotatedY = v.x * Math.sin(this.rotation) + v.y * Math.cos(this.rotation);
      
      minX = Math.min(minX, rotatedX);
      maxX = Math.max(maxX, rotatedX);
      minY = Math.min(minY, rotatedY);
      maxY = Math.max(maxY, rotatedY);
    });
    
    return {
      x: this.position.x + minX,
      y: this.position.y + minY,
      width: maxX - minX,
      height: maxY - minY
    };
  }
}