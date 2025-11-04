import { Vector2D } from './vector2d';

export interface PhysicsObjectConfig {
  x: number;
  y: number;
  mass?: number;
  friction?: number;
  restitution?: number;
  angularVelocity?: number;
  color?: string;
}

export abstract class PhysicsObject {
  public position: Vector2D;
  public velocity: Vector2D;
  public acceleration: Vector2D;
  public mass: number;
  public friction: number;
  public restitution: number;
  public angularVelocity: number;
  public rotation: number;
  public isStatic: boolean;
  public isFixed: boolean;
  public color: string;
  
  constructor(config: PhysicsObjectConfig) {
    this.position = new Vector2D(config.x, config.y);
    this.velocity = new Vector2D(0, 0);
    this.acceleration = new Vector2D(0, 0);
    this.mass = config.mass || 1;
    this.friction = config.friction || 0.5;
    this.restitution = config.restitution || 0.8;
    this.angularVelocity = config.angularVelocity || 0;
    this.rotation = 0;
    this.isStatic = false;
    this.isFixed = false;
    this.color = config.color || this.getRandomColor();
  }
  
  private getRandomColor(): string {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
      '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B739', '#52B788'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }
  
  public applyForce(force: Vector2D): void {
    if (this.isStatic || this.isFixed) return;
    
    const f = force.copy();
    f.div(this.mass);
    this.acceleration.add(f);
  }
  
  public update(deltaTime: number = 1): void {
    if (this.isStatic || this.isFixed) return;
    
    // 更新速度
    this.velocity.add(this.acceleration);
    
    // 应用阻尼
    this.velocity.mult(0.99);
    
    // 更新位置
    this.position.add(this.velocity);
    
    // 重置加速度
    this.acceleration.mult(0);
    
    // 更新旋转
    this.rotation += this.angularVelocity;
  }
  
  public abstract render(ctx: CanvasRenderingContext2D): void;
  public abstract containsPoint(x: number, y: number): boolean;
  public abstract getBoundingBox(): { x: number; y: number; width: number; height: number };
  
  public handleCollision(other: PhysicsObject): void {
    // 简单的碰撞响应
    const dx = other.position.x - this.position.x;
    const dy = other.position.y - this.position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance === 0) return;
    
    // 计算碰撞法线
    const normal = new Vector2D(dx / distance, dy / distance);
    
    // 计算相对速度
    const relativeVelocity = other.velocity.copy().sub(this.velocity);
    
    // 计算相对速度在碰撞法线上的分量
    const velocityAlongNormal = relativeVelocity.dot(normal);
    
    // 如果物体正在分离，不处理碰撞
    if (velocityAlongNormal > 0) return;
    
    // 计算冲量标量
    const restitution = Math.min(this.restitution, other.restitution);
    const inverseMass1 = this.mass === 0 ? 0 : 1 / this.mass;
    const inverseMass2 = other.mass === 0 ? 0 : 1 / other.mass;
    
    const impulseScalar = -(1 + restitution) * velocityAlongNormal / 
                        (inverseMass1 + inverseMass2);
    
    // 应用冲量
    const impulse = normal.copy().mult(impulseScalar);
    
    if (!this.isStatic && !this.isFixed) {
      this.velocity.sub(impulse.copy().mult(inverseMass1));
    }
    
    if (!other.isStatic && !other.isFixed) {
      other.velocity.add(impulse.copy().mult(inverseMass2));
    }
    
    // 处理摩擦
    const tangent = relativeVelocity.copy().sub(normal.copy().mult(velocityAlongNormal));
    if (tangent.mag() > 0) {
      tangent.normalize();
      
      const frictionImpulseScalar = -velocityAlongNormal * 
                                  (Math.min(this.friction, other.friction)) / 
                                  (inverseMass1 + inverseMass2);
      
      const frictionImpulse = tangent.copy().mult(frictionImpulseScalar);
      
      if (!this.isStatic && !this.isFixed) {
        this.velocity.sub(frictionImpulse.copy().mult(inverseMass1));
      }
      
      if (!other.isStatic && !other.isFixed) {
        other.velocity.add(frictionImpulse.copy().mult(inverseMass2));
      }
    }
  }
  
  public checkBoundaryCollision(width: number, height: number): void {
    if (this.isStatic || this.isFixed) return;
    
    // 底部边界
    if (this.position.y + this.getBoundingBox().height / 2 > height) {
      this.position.y = height - this.getBoundingBox().height / 2;
      this.velocity.y *= -this.restitution;
      
      // 应用摩擦力
      this.velocity.x *= (1 - this.friction);
    }
    
    // 顶部边界
    if (this.position.y - this.getBoundingBox().height / 2 < 0) {
      this.position.y = this.getBoundingBox().height / 2;
      this.velocity.y *= -this.restitution;
    }
    
    // 右侧边界
    if (this.position.x + this.getBoundingBox().width / 2 > width) {
      this.position.x = width - this.getBoundingBox().width / 2;
      this.velocity.x *= -this.restitution;
      
      // 应用摩擦力
      this.velocity.y *= (1 - this.friction);
    }
    
    // 左侧边界
    if (this.position.x - this.getBoundingBox().width / 2 < 0) {
      this.position.x = this.getBoundingBox().width / 2;
      this.velocity.x *= -this.restitution;
    }
  }
}