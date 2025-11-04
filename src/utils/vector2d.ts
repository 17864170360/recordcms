export class Vector2D {
  public x: number;
  public y: number;
  
  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }
  
  public set(x: number, y: number): Vector2D {
    this.x = x;
    this.y = y;
    return this;
  }
  
  public copy(): Vector2D {
    return new Vector2D(this.x, this.y);
  }
  
  public add(v: Vector2D): Vector2D {
    this.x += v.x;
    this.y += v.y;
    return this;
  }
  
  public sub(v: Vector2D): Vector2D {
    this.x -= v.x;
    this.y -= v.y;
    return this;
  }
  
  public mult(n: number): Vector2D {
    this.x *= n;
    this.y *= n;
    return this;
  }
  
  public div(n: number): Vector2D {
    if (n !== 0) {
      this.x /= n;
      this.y /= n;
    }
    return this;
  }
  
  public mag(): number {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }
  
  public magSq(): number {
    return this.x * this.x + this.y * this.y;
  }
  
  public normalize(): Vector2D {
    const m = this.mag();
    if (m !== 0) {
      this.div(m);
    }
    return this;
  }
  
  public limit(max: number): Vector2D {
    if (this.magSq() > max * max) {
      this.normalize().mult(max);
    }
    return this;
  }
  
  public heading(): number {
    return Math.atan2(this.y, this.x);
  }
  
  public setHeading(angle: number): Vector2D {
    const m = this.mag();
    this.x = Math.cos(angle) * m;
    this.y = Math.sin(angle) * m;
    return this;
  }
  
  public rotate(angle: number): Vector2D {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    
    const x = this.x * cos - this.y * sin;
    const y = this.x * sin + this.y * cos;
    
    this.x = x;
    this.y = y;
    
    return this;
  }
  
  public dot(v: Vector2D): number {
    return this.x * v.x + this.y * v.y;
  }
  
  public dist(v: Vector2D): number {
    const dx = v.x - this.x;
    const dy = v.y - this.y;
    return Math.sqrt(dx * dx + dy * dy);
  }
  
  public distSq(v: Vector2D): number {
    const dx = v.x - this.x;
    const dy = v.y - this.y;
    return dx * dx + dy * dy;
  }
  
  public lerp(v: Vector2D, amount: number): Vector2D {
    this.x += (v.x - this.x) * amount;
    this.y += (v.y - this.y) * amount;
    return this;
  }
  
  public angleBetween(v: Vector2D): number {
    return Math.acos(this.dot(v) / (this.mag() * v.mag()));
  }
  
  public projectOnto(v: Vector2D): Vector2D {
    const scalar = this.dot(v) / v.magSq();
    return new Vector2D(v.x * scalar, v.y * scalar);
  }
  
  public reflect(normal: Vector2D): Vector2D {
    const dotProduct = this.dot(normal);
    this.x -= 2 * dotProduct * normal.x;
    this.y -= 2 * dotProduct * normal.y;
    return this;
  }
  
  public static add(v1: Vector2D, v2: Vector2D): Vector2D {
    return new Vector2D(v1.x + v2.x, v1.y + v2.y);
  }
  
  public static sub(v1: Vector2D, v2: Vector2D): Vector2D {
    return new Vector2D(v1.x - v2.x, v1.y - v2.y);
  }
  
  public static mult(v: Vector2D, n: number): Vector2D {
    return new Vector2D(v.x * n, v.y * n);
  }
  
  public static div(v: Vector2D, n: number): Vector2D {
    if (n !== 0) {
      return new Vector2D(v.x / n, v.y / n);
    }
    return new Vector2D(0, 0);
  }
  
  public static fromAngle(angle: number, magnitude: number = 1): Vector2D {
    return new Vector2D(
      Math.cos(angle) * magnitude,
      Math.sin(angle) * magnitude
    );
  }
  
  public static random2D(): Vector2D {
    return new Vector2D(
      Math.random() * 2 - 1,
      Math.random() * 2 - 1
    ).normalize();
  }
  
  public static distance(v1: Vector2D, v2: Vector2D): number {
    return v1.dist(v2);
  }
  
  public static angleBetween(v1: Vector2D, v2: Vector2D): number {
    return v1.angleBetween(v2);
  }
}