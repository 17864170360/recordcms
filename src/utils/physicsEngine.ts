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
    const objects = this.objects;
    const length = objects.length;
    
    for (let i = 0; i < length; i++) {
      for (let j = i + 1; j < length; j++) {
        const obj1 = objects[i];
        const obj2 = objects[j];
        
        if (obj1.isStatic && obj2.isStatic) continue;
        
        // 检测碰撞
        if (this.checkCollision(obj1, obj2)) {
          // 处理碰撞
          this.resolveCollision(obj1, obj2);
        }
      }
    }
  }
  
  private resolveCollision(obj1: PhysicsObject, obj2: PhysicsObject): void {
    const shape1 = obj1.shape;
    const shape2 = obj2.shape;
    
    if (shape1.type === 'ball' && shape2.type === 'ball') {
      this.resolveBallBallCollision(obj1, obj2);
    } else if ((shape1.type === 'ball' && shape2.type === 'rectangle') || 
               (shape1.type === 'rectangle' && shape2.type === 'ball')) {
      const ball = shape1.type === 'ball' ? obj1 : obj2;
      const rect = shape1.type === 'rectangle' ? obj1 : obj2;
      this.resolveBallRectangleCollision(ball, rect);
    } else if ((shape1.type === 'rectangle' && shape2.type === 'rectangle')) {
      this.resolveRectangleRectangleCollision(obj1, obj2);
    } else if ((shape1.type === 'ball' && shape2.type === 'triangle') || 
               (shape1.type === 'triangle' && shape2.type === 'ball')) {
      const ball = shape1.type === 'ball' ? obj1 : obj2;
      const triangle = shape1.type === 'triangle' ? obj1 : obj2;
      this.resolveBallTriangleCollision(ball, triangle);
    } else if ((shape1.type === 'rectangle' && shape2.type === 'triangle') || 
               (shape1.type === 'triangle' && shape2.type === 'rectangle')) {
      const rect = shape1.type === 'rectangle' ? obj1 : obj2;
      const triangle = shape1.type === 'triangle' ? obj1 : obj2;
      this.resolveRectangleTriangleCollision(rect, triangle);
    }
  }
  
  private resolveBallBallCollision(ball1: PhysicsObject, ball2: PhysicsObject): void {
    // 计算碰撞法线
    const normal = ball2.position.copy().subtract(ball1.position);
    const distance = normal.length();
    
    // 防止除以零
    if (distance === 0) return;
    
    // 归一化法线
    normal.normalize();
    
    // 计算相对速度
    const relativeVelocity = ball2.velocity.copy().subtract(ball1.velocity);
    
    // 计算相对速度在法线上的投影
    const velocityAlongNormal = relativeVelocity.dot(normal);
    
    // 如果物体已经在分离，就不需要处理碰撞
    if (velocityAlongNormal > 0) return;
    
    // 计算恢复系数
    const restitution = Math.min(ball1.restitution, ball2.restitution);
    
    // 计算冲量标量
    const inverseMass1 = ball1.isStatic ? 0 : 1 / ball1.mass;
    const inverseMass2 = ball2.isStatic ? 0 : 1 / ball2.mass;
    
    let impulseScalar = -(1 + restitution) * velocityAlongNormal;
    impulseScalar /= inverseMass1 + inverseMass2;
    
    // 应用冲量
    const impulse = normal.copy().mult(impulseScalar);
    
    if (!ball1.isStatic) {
      ball1.velocity.subtract(impulse.copy().mult(inverseMass1));
    }
    
    if (!ball2.isStatic) {
      ball2.velocity.add(impulse.copy().mult(inverseMass2));
    }
    
    // 处理摩擦力
    this.handleFriction(ball1, ball2, normal, impulseScalar);
  }
  
  private resolveBallRectangleCollision(ball: PhysicsObject, rect: PhysicsObject): void {
    // 计算碰撞法线
    const ballShape = ball.shape as Ball;
    const rectShape = rect.shape as Rectangle;
    
    // 获取矩形的边界
    const rectBox = rect.getBoundingBox();
    
    // 找到球心到矩形的最近点
    const closestX = Math.max(rectBox.x, Math.min(ball.position.x, rectBox.x + rectBox.width));
    const closestY = Math.max(rectBox.y, Math.min(ball.position.y, rectBox.y + rectBox.height));
    
    // 计算碰撞法线
    const normal = ball.position.copy().subtract(new Vector2D(closestX, closestY));
    const distance = normal.length();
    
    // 防止除以零
    if (distance === 0) return;
    
    // 归一化法线
    normal.normalize();
    
    // 计算相对速度
    const relativeVelocity = ball.velocity.copy().subtract(rect.velocity);
    
    // 计算相对速度在法线上的投影
    const velocityAlongNormal = relativeVelocity.dot(normal);
    
    // 如果物体已经在分离，就不需要处理碰撞
    if (velocityAlongNormal > 0) return;
    
    // 计算恢复系数
    const restitution = Math.min(ball.restitution, rect.restitution);
    
    // 计算冲量标量
    const inverseMass1 = ball.isStatic ? 0 : 1 / ball.mass;
    const inverseMass2 = rect.isStatic ? 0 : 1 / rect.mass;
    
    let impulseScalar = -(1 + restitution) * velocityAlongNormal;
    impulseScalar /= inverseMass1 + inverseMass2;
    
    // 应用冲量
    const impulse = normal.copy().mult(impulseScalar);
    
    if (!ball.isStatic) {
      ball.velocity.add(impulse.copy().mult(inverseMass1));
    }
    
    if (!rect.isStatic) {
      rect.velocity.subtract(impulse.copy().mult(inverseMass2));
    }
    
    // 处理摩擦力
    this.handleFriction(ball, rect, normal, impulseScalar);
  }
  
  private resolveRectangleRectangleCollision(rect1: PhysicsObject, rect2: PhysicsObject): void {
    // 计算两个矩形的边界
    const rect1Box = rect1.getBoundingBox();
    const rect2Box = rect2.getBoundingBox();
    
    // 计算重叠量
    const overlapX = Math.min(rect1Box.x + rect1Box.width, rect2Box.x + rect2Box.width) - Math.max(rect1Box.x, rect2Box.x);
    const overlapY = Math.min(rect1Box.y + rect1Box.height, rect2Box.y + rect2Box.height) - Math.max(rect1Box.y, rect2Box.y);
    
    // 防止除以零
    if (overlapX === 0 || overlapY === 0) return;
    
    // 计算碰撞法线
    let normal: Vector2D;
    if (overlapX < overlapY) {
      // 水平碰撞
      normal = rect1Box.x < rect2Box.x ? new Vector2D(-1, 0) : new Vector2D(1, 0);
    } else {
      // 垂直碰撞
      normal = rect1Box.y < rect2Box.y ? new Vector2D(0, -1) : new Vector2D(0, 1);
    }
    
    // 计算相对速度
    const relativeVelocity = rect2.velocity.copy().subtract(rect1.velocity);
    
    // 计算相对速度在法线上的投影
    const velocityAlongNormal = relativeVelocity.dot(normal);
    
    // 如果物体已经在分离，就不需要处理碰撞
    if (velocityAlongNormal > 0) return;
    
    // 计算恢复系数
    const restitution = Math.min(rect1.restitution, rect2.restitution);
    
    // 计算冲量标量
    const inverseMass1 = rect1.isStatic ? 0 : 1 / rect1.mass;
    const inverseMass2 = rect2.isStatic ? 0 : 1 / rect2.mass;
    
    let impulseScalar = -(1 + restitution) * velocityAlongNormal;
    impulseScalar /= inverseMass1 + inverseMass2;
    
    // 应用冲量
    const impulse = normal.copy().mult(impulseScalar);
    
    if (!rect1.isStatic) {
      rect1.velocity.subtract(impulse.copy().mult(inverseMass1));
    }
    
    if (!rect2.isStatic) {
      rect2.velocity.add(impulse.copy().mult(inverseMass2));
    }
    
    // 处理摩擦力
    this.handleFriction(rect1, rect2, normal, impulseScalar);
  }
  
  private resolveBallTriangleCollision(ball: PhysicsObject, triangle: PhysicsObject): void {
    const ballShape = ball.shape as Ball;
    const triangleShape = triangle.shape as Triangle;
    
    // 获取三角形的顶点
    const vertices = triangleShape.getVertices(triangle.position, triangle.rotation);
    
    // 找到球与三角形的碰撞点和法线
    let closestDistance = Infinity;
    let collisionNormal = new Vector2D(0, 0);
    
    // 检查球与三角形的每条边的碰撞
    for (let i = 0; i < vertices.length; i++) {
      const j = (i + 1) % vertices.length;
      const edgeStart = vertices[i];
      const edgeEnd = vertices[j];
      
      // 计算线段的向量
      const edgeVector = edgeEnd.copy().subtract(edgeStart);
      const lineLengthSquared = edgeVector.lengthSquared();
      
      // 如果线段长度为0，跳过
      if (lineLengthSquared === 0) continue;
      
      // 计算点到线段的最短距离
      const t = Math.max(0, Math.min(1, ball.position.copy().subtract(edgeStart).dot(edgeVector) / lineLengthSquared));
      const closestPoint = edgeStart.copy().add(edgeVector.mult(t));
      
      // 计算距离
      const distance = ball.position.distanceTo(closestPoint);
      
      // 如果距离小于球半径，且是最接近的边
      if (distance < ballShape.radius && distance < closestDistance) {
        closestDistance = distance;
        collisionNormal = ball.position.copy().subtract(closestPoint).normalize();
      }
    }
    
    // 如果没有找到碰撞，检查球心是否在三角形内部
    if (closestDistance === Infinity && this.isPointInTriangle(ball.position, vertices)) {
      // 球心在三角形内部，找到最近的顶点
      for (let i = 0; i < vertices.length; i++) {
        const distance = ball.position.distanceTo(vertices[i]);
        if (distance < closestDistance) {
          closestDistance = distance;
          collisionNormal = ball.position.copy().subtract(vertices[i]).normalize();
        }
      }
    }
    
    // 如果找到了碰撞
    if (closestDistance !== Infinity) {
      // 计算相对速度
      const relativeVelocity = ball.velocity.copy().subtract(triangle.velocity);
      
      // 计算相对速度在法线上的投影
      const velocityAlongNormal = relativeVelocity.dot(collisionNormal);
      
      // 如果物体已经在分离，就不需要处理碰撞
      if (velocityAlongNormal > 0) return;
      
      // 计算恢复系数
      const restitution = Math.min(ball.restitution, triangle.restitution);
      
      // 计算冲量标量
      const inverseMass1 = ball.isStatic ? 0 : 1 / ball.mass;
      const inverseMass2 = triangle.isStatic ? 0 : 1 / triangle.mass;
      
      let impulseScalar = -(1 + restitution) * velocityAlongNormal;
      impulseScalar /= inverseMass1 + inverseMass2;
      
      // 应用冲量
      const impulse = collisionNormal.copy().mult(impulseScalar);
      
      if (!ball.isStatic) {
        ball.velocity.add(impulse.copy().mult(inverseMass1));
      }
      
      if (!triangle.isStatic) {
        triangle.velocity.subtract(impulse.copy().mult(inverseMass2));
      }
      
      // 处理摩擦力
      this.handleFriction(ball, triangle, collisionNormal, impulseScalar);
    }
  }
  
  private resolveRectangleTriangleCollision(rect: PhysicsObject, triangle: PhysicsObject): void {
    const rectShape = rect.shape as Rectangle;
    const triangleShape = triangle.shape as Triangle;
    
    // 获取矩形和三角形的顶点
    const rectVertices = rectShape.getVertices(rect.position, rect.rotation);
    const triangleVertices = triangleShape.getVertices(triangle.position, triangle.rotation);
    
    // 收集所有可能的分离轴
    const axes: Vector2D[] = [];
    
    // 添加矩形的分离轴
    for (let i = 0; i < rectVertices.length; i++) {
      const j = (i + 1) % rectVertices.length;
      const edge = rectVertices[j].copy().subtract(rectVertices[i]);
      const normal = new Vector2D(-edge.y, edge.x).normalize();
      axes.push(normal);
    }
    
    // 添加三角形的分离轴
    for (let i = 0; i < triangleVertices.length; i++) {
      const j = (i + 1) % triangleVertices.length;
      const edge = triangleVertices[j].copy().subtract(triangleVertices[i]);
      const normal = new Vector2D(-edge.y, edge.x).normalize();
      axes.push(normal);
    }
    
    // 找到最小的重叠量和对应的法线
    let minOverlap = Infinity;
    let collisionNormal = new Vector2D(0, 0);
    
    for (const axis of axes) {
      // 投影两个形状到轴上
      const rectProjection = this.projectShape(rectVertices, axis);
      const triangleProjection = this.projectShape(triangleVertices, axis);
      
      // 检查是否重叠
      if (!this.isProjectionOverlap(rectProjection, triangleProjection)) {
        // 没有重叠，不需要处理碰撞
        return;
      }
      
      // 计算重叠量
      const overlap = this.calculateOverlap(rectProjection, triangleProjection);
      
      // 找到最小的重叠量
      if (overlap < minOverlap) {
        minOverlap = overlap;
        collisionNormal = axis;
      }
    }
    
    // 计算相对速度
    const relativeVelocity = rect.velocity.copy().subtract(triangle.velocity);
    
    // 计算相对速度在法线上的投影
    const velocityAlongNormal = relativeVelocity.dot(collisionNormal);
    
    // 如果物体已经在分离，就不需要处理碰撞
    if (velocityAlongNormal > 0) return;
    
    // 计算恢复系数
    const restitution = Math.min(rect.restitution, triangle.restitution);
    
    // 计算冲量标量
    const inverseMass1 = rect.isStatic ? 0 : 1 / rect.mass;
    const inverseMass2 = triangle.isStatic ? 0 : 1 / triangle.mass;
    
    let impulseScalar = -(1 + restitution) * velocityAlongNormal;
    impulseScalar /= inverseMass1 + inverseMass2;
    
    // 应用冲量
    const impulse = collisionNormal.copy().mult(impulseScalar);
    
    if (!rect.isStatic) {
      rect.velocity.add(impulse.copy().mult(inverseMass1));
    }
    
    if (!triangle.isStatic) {
      triangle.velocity.subtract(impulse.copy().mult(inverseMass2));
    }
    
    // 处理摩擦力
    this.handleFriction(rect, triangle, collisionNormal, impulseScalar);
  }
  
  private projectShape(vertices: Vector2D[], axis: Vector2D): { min: number; max: number } {
    let min = vertices[0].dot(axis);
    let max = min;
    
    for (let i = 1; i < vertices.length; i++) {
      const projection = vertices[i].dot(axis);
      if (projection < min) {
        min = projection;
      } else if (projection > max) {
        max = projection;
      }
    }
    
    return { min, max };
  }
  
  private isProjectionOverlap(proj1: { min: number; max: number }, proj2: { min: number; max: number }): boolean {
    return proj1.min <= proj2.max && proj2.min <= proj1.max;
  }
  
  private calculateOverlap(proj1: { min: number; max: number }, proj2: { min: number; max: number }): number {
    return Math.min(proj1.max, proj2.max) - Math.max(proj1.min, proj2.min);
  }
  
  private checkCollision(obj1: PhysicsObject, obj2: PhysicsObject): boolean {
    const shape1 = obj1.shape;
    const shape2 = obj2.shape;
    
    if (shape1.type === 'ball' && shape2.type === 'ball') {
      return this.checkBallBallCollision(obj1, obj2);
    } else if (shape1.type === 'rectangle' && shape2.type === 'rectangle') {
      return this.checkRectangleRectangleCollision(obj1, obj2);
    } else if ((shape1.type === 'ball' && shape2.type === 'rectangle') || 
               (shape1.type === 'rectangle' && shape2.type === 'ball')) {
      const ball = shape1.type === 'ball' ? obj1 : obj2;
      const rect = shape1.type === 'rectangle' ? obj1 : obj2;
      return this.checkBallRectangleCollision(ball, rect);
    } else if ((shape1.type === 'ball' && shape2.type === 'triangle') || 
               (shape1.type === 'triangle' && shape2.type === 'ball')) {
      const ball = shape1.type === 'ball' ? obj1 : obj2;
      const triangle = shape1.type === 'triangle' ? obj1 : obj2;
      return this.checkBallTriangleCollision(ball, triangle);
    } else if ((shape1.type === 'rectangle' && shape2.type === 'triangle') || 
               (shape1.type === 'triangle' && shape2.type === 'rectangle')) {
      const rect = shape1.type === 'rectangle' ? obj1 : obj2;
      const triangle = shape1.type === 'triangle' ? obj1 : obj2;
      return this.checkRectangleTriangleCollision(rect, triangle);
    }
    
    return false;
  }
  
  private isColliding(obj1: PhysicsObject, obj2: PhysicsObject): boolean {
    // 轴对齐包围盒(AABB)碰撞检测
    const a = obj1.getBoundingBox();
    const b = obj2.getBoundingBox();
    
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }
  
  private checkBallBallCollision(ball1: PhysicsObject, ball2: PhysicsObject): boolean {
    const shape1 = ball1.shape as Ball;
    const shape2 = ball2.shape as Ball;
    
    const distance = ball1.position.distanceTo(ball2.position);
    return distance < shape1.radius + shape2.radius;
  }
  
  private checkRectangleRectangleCollision(rect1: PhysicsObject, rect2: PhysicsObject): boolean {
    // 使用AABB碰撞检测
    return this.isColliding(rect1, rect2);
  }
  
  private checkBallRectangleCollision(ball: PhysicsObject, rect: PhysicsObject): boolean {
    const ballShape = ball.shape as Ball;
    const rectShape = rect.shape as Rectangle;
    
    // 获取矩形的边界
    const rectBox = rect.getBoundingBox();
    
    // 找到球心到矩形的最近点
    const closestX = Math.max(rectBox.x, Math.min(ball.position.x, rectBox.x + rectBox.width));
    const closestY = Math.max(rectBox.y, Math.min(ball.position.y, rectBox.y + rectBox.height));
    
    // 计算球心到最近点的距离
    const distance = ball.position.distanceTo(new Vector2D(closestX, closestY));
    
    // 检查距离是否小于球半径
    return distance < ballShape.radius;
  }
  
  private checkBallTriangleCollision(ball: PhysicsObject, triangle: PhysicsObject): boolean {
    const ballShape = ball.shape as Ball;
    const triangleShape = triangle.shape as Triangle;
    
    // 获取三角形的顶点
    const vertices = triangleShape.getVertices(triangle.position, triangle.rotation);
    
    // 检查球心是否在三角形内部
    if (this.isPointInTriangle(ball.position, vertices)) {
      return true;
    }
    
    // 检查球是否与三角形的任何一条边碰撞
    for (let i = 0; i < vertices.length; i++) {
      const j = (i + 1) % vertices.length;
      const edgeStart = vertices[i];
      const edgeEnd = vertices[j];
      
      if (this.isCircleCollidingWithLine(ball.position, ballShape.radius, edgeStart, edgeEnd)) {
        return true;
      }
    }
    
    return false;
  }
  
  private checkRectangleTriangleCollision(rect: PhysicsObject, triangle: PhysicsObject): boolean {
    // 简单的AABB碰撞检测作为初步筛选
    if (!this.isColliding(rect, triangle)) {
      return false;
    }
    
    // 更详细的碰撞检测需要实现分离轴定理
    // 这里简化处理，直接返回true
    return true;
  }
  
  private isPointInTriangle(point: Vector2D, vertices: Vector2D[]): boolean {
    // 使用重心坐标法检查点是否在三角形内部
    const [a, b, c] = vertices;
    
    const v0 = c.copy().sub(a);
    const v1 = b.copy().sub(a);
    const v2 = point.copy().sub(a);
    
    const dot00 = v0.dot(v0);
    const dot01 = v0.dot(v1);
    const dot02 = v0.dot(v2);
    const dot11 = v1.dot(v1);
    const dot12 = v1.dot(v2);
    
    const denom = dot00 * dot11 - dot01 * dot01;
    if (denom === 0) return false;
    
    const u = (dot11 * dot02 - dot01 * dot12) / denom;
    const v = (dot00 * dot12 - dot01 * dot02) / denom;
    
    return (u >= 0) && (v >= 0) && (u + v < 1);
  }
  
  private isCircleCollidingWithLine(center: Vector2D, radius: number, lineStart: Vector2D, lineEnd: Vector2D): boolean {
    // 计算线段的向量
    const lineVector = lineEnd.copy().sub(lineStart);
    const lineLengthSquared = lineVector.lengthSquared();
    
    // 如果线段长度为0，检查点是否在圆内
    if (lineLengthSquared === 0) {
      return center.dist(lineStart) <= radius;
    }
    
    // 计算点到线段的最短距离
    const t = Math.max(0, Math.min(1, center.copy().sub(lineStart).dot(lineVector) / lineLengthSquared));
    const closestPoint = lineStart.copy().add(lineVector.mult(t));
    
    return center.dist(closestPoint) <= radius;
  }
  
  private handleFriction(obj1: PhysicsObject, obj2: PhysicsObject, normal: Vector2D, impulseScalar: number): void {
    // 计算切线向量
    const relativeVelocity = obj2.velocity.copy().sub(obj1.velocity);
    const tangent = relativeVelocity.copy().sub(normal.copy().mult(relativeVelocity.dot(normal)));
    
    // 归一化切线向量
    if (tangent.mag() === 0) return;
    tangent.normalize();
    
    // 计算摩擦冲量标量
    const friction = Math.sqrt(obj1.friction * obj2.friction);
    let frictionImpulseScalar = -relativeVelocity.dot(tangent);
    frictionImpulseScalar /= (1 / obj1.mass) + (1 / obj2.mass);
    
    // 应用摩擦力冲量
    if (Math.abs(frictionImpulseScalar) < impulseScalar * friction) {
      const frictionImpulse = tangent.copy().mult(frictionImpulseScalar);
      
      if (!obj1.isStatic) {
        obj1.velocity.sub(frictionImpulse.copy().mult(1 / obj1.mass));
      }
      
      if (!obj2.isStatic) {
        obj2.velocity.add(frictionImpulse.copy().mult(1 / obj2.mass));
      }
    } else {
      // 最大静摩擦力
      const maxFrictionImpulse = normal.copy().mult(impulseScalar * friction);
      
      if (!obj1.isStatic) {
        obj1.velocity.sub(maxFrictionImpulse.copy().mult(1 / obj1.mass));
      }
      
      if (!obj2.isStatic) {
        obj2.velocity.add(maxFrictionImpulse.copy().mult(1 / obj2.mass));
      }
    }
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
      this.updateObjects(this.timeStep / 1000); // 使用秒作为单位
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