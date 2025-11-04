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
    this.velocity.add(this.acceleration.copy().mult(deltaTime));
    
    // 应用阻尼
    this.velocity.mult(Math.pow(0.99, deltaTime / 0.016)); // 基于时间步长的阻尼
    
    // 更新位置
    this.position.add(this.velocity.copy().mult(deltaTime));
    
    // 重置加速度
    this.acceleration.mult(0);
    
    // 更新旋转
    this.rotation += this.angularVelocity * deltaTime;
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
    
    // 确保动量守恒的冲量计算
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
      
      // 计算摩擦冲量标量
      const frictionCoefficient = Math.min(this.friction, other.friction);
      const frictionImpulseScalar = -relativeVelocity.dot(tangent) * frictionCoefficient / 
                                  (inverseMass1 + inverseMass2);
      
      // 限制摩擦力不超过法向冲量的大小
      const maxFrictionImpulse = frictionCoefficient * Math.abs(impulseScalar);
      const actualFrictionImpulseScalar = Math.max(Math.min(frictionImpulseScalar, maxFrictionImpulse), -maxFrictionImpulse);
      
      const frictionImpulse = tangent.copy().mult(actualFrictionImpulseScalar);
      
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
    
    const box = this.getBoundingBox();
    const halfWidth = box.width / 2;
    const halfHeight = box.height / 2;
    
    // 底部边界
    if (this.position.y + halfHeight > height) {
      this.position.y = height - halfHeight;
      this.velocity.y *= -this.restitution;
      
      // 应用摩擦力
      this.velocity.x *= (1 - this.friction);
    }
    
    // 顶部边界
    if (this.position.y - halfHeight < 0) {
      this.position.y = halfHeight;
      this.velocity.y *= -this.restitution;
    }
    
    // 右侧边界
    if (this.position.x + halfWidth > width) {
      this.position.x = width - halfWidth;
      this.velocity.x *= -this.restitution;
      
      // 应用摩擦力
      this.velocity.y *= (1 - this.friction);
    }
    
    // 左侧边界
    if (this.position.x - halfWidth < 0) {
      this.position.x = halfWidth;
      this.velocity.x *= -this.restitution;
    }
  }
}