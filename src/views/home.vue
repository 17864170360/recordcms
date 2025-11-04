<template>
  <div class="physics-engine-container">
    <el-container class="full-height">
      <el-header class="engine-header">
        <h1>多物体物理碰撞与可视化交互系统</h1>
      </el-header>
      
      <el-container>
        <el-aside width="300px" class="control-panel">
          <el-card title="物理参数控制面板" class="control-card">
            <el-collapse v-model="activePanel" accordion>
              <el-collapse-item title="全局参数" name="global">
                <el-form label-width="100px" size="small">
                  <el-form-item label="重力加速度">
                    <el-slider v-model="physicsParams.gravity" :min="0" :max="2" :step="0.01" @change="updateGravity" />
                    <span class="param-value">{{ physicsParams.gravity.toFixed(2) }}</span>
                  </el-form-item>
                  
                  <el-form-item label="空气阻力">
                    <el-slider v-model="physicsParams.airResistance" :min="0" :max="0.1" :step="0.001" @change="updateAirResistance" />
                    <span class="param-value">{{ physicsParams.airResistance.toFixed(3) }}</span>
                  </el-form-item>
                  
                  <el-form-item label="阻尼系数">
                    <el-slider v-model="physicsParams.damping" :min="0" :max="1" :step="0.01" @change="updateDamping" />
                    <span class="param-value">{{ physicsParams.damping.toFixed(2) }}</span>
                  </el-form-item>
                </el-form>
              </el-collapse-item>
              
              <el-collapse-item title="物体属性" name="object">
                <el-form label-width="100px" size="small">
                  <el-form-item label="质量">
                    <el-slider v-model="selectedObject.mass" :min="0.1" :max="10" :step="0.1" @change="updateObjectMass" />
                    <span class="param-value">{{ selectedObject.mass.toFixed(1) }}</span>
                  </el-form-item>
                  
                  <el-form-item label="摩擦系数">
                    <el-slider v-model="selectedObject.friction" :min="0" :max="1" :step="0.01" @change="updateObjectFriction" />
                    <span class="param-value">{{ selectedObject.friction.toFixed(2) }}</span>
                  </el-form-item>
                  
                  <el-form-item label="弹性系数">
                    <el-slider v-model="selectedObject.restitution" :min="0" :max="1" :step="0.01" @change="updateObjectRestitution" />
                    <span class="param-value">{{ selectedObject.restitution.toFixed(2) }}</span>
                  </el-form-item>
                  
                  <el-form-item label="旋转角速度">
                    <el-slider v-model="selectedObject.angularVelocity" :min="-1" :max="1" :step="0.01" @change="updateObjectAngularVelocity" />
                    <span class="param-value">{{ selectedObject.angularVelocity.toFixed(2) }}</span>
                  </el-form-item>
                </el-form>
              </el-collapse-item>
            </el-collapse>
            
            <div class="control-buttons">
              <el-button type="primary" size="small" @click="addBall">添加小球</el-button>
              <el-button type="success" size="small" @click="addRectangle">添加矩形</el-button>
              <el-button type="warning" size="small" @click="addTriangle">添加三角形</el-button>
              <el-button type="danger" size="small" @click="clearObjects">清空画布</el-button>
            </div>
          </el-card>
        </el-aside>
        
        <el-main class="canvas-container">
          <canvas ref="physicsCanvas" :width="canvasWidth" :height="canvasHeight" 
                  @mousedown="onMouseDown" @mousemove="onMouseMove" @mouseup="onMouseUp"
                  @dblclick="onDoubleClick" @wheel="onWheel">
          </canvas>
          <div class="canvas-info">
            <span>物体数量: {{ physicsEngine.objects.length }}</span>
            <span>缩放比例: {{ zoom.toFixed(2) }}x</span>
          </div>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Ref, Watch } from 'vue-property-decorator';
import { PhysicsEngine } from '@/utils/physicsEngine';
import { PhysicsObject } from '@/utils/physicsObject';
import { Ball, Rectangle, Triangle } from '@/utils/shapes';
import { Message } from 'element-ui';
import gsap from 'gsap';

@Component({
  name: 'PhysicsEngineHome'
})
export default class PhysicsEngineHome extends Vue {
  @Ref('physicsCanvas') physicsCanvas!: HTMLCanvasElement;
  
  private physicsEngine!: PhysicsEngine;
  private ctx!: CanvasRenderingContext2D;
  private animationId: number | null = null;
  
  private canvasWidth: number = window.innerWidth - 320;
  private canvasHeight: number = window.innerHeight - 64;
  
  private zoom: number = 1;
  private offsetX: number = 0;
  private offsetY: number = 0;
  
  private isDragging: boolean = false;
  private draggedObject: PhysicsObject | null = null;
  private dragStartX: number = 0;
  private dragStartY: number = 0;
  
  private activePanel: string = 'global';
  
  private physicsParams = {
    gravity: 0.5,
    airResistance: 0.01,
    damping: 0.99
  };
  
  private selectedObject = {
    mass: 1,
    friction: 0.5,
    restitution: 0.8,
    angularVelocity: 0
  };
  
  mounted() {
    this.initCanvas();
    this.initPhysicsEngine();
    this.startAnimation();
    window.addEventListener('resize', this.onResize);
  }
  
  beforeDestroy() {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
    }
    window.removeEventListener('resize', this.onResize);
  }
  
  private initCanvas() {
    const context = this.physicsCanvas.getContext('2d');
    if (!context) {
      Message.error('无法获取Canvas上下文');
      return;
    }
    this.ctx = context;
  }
  
  private initPhysicsEngine() {
    this.physicsEngine = new PhysicsEngine({
      width: this.canvasWidth,
      height: this.canvasHeight,
      gravity: this.physicsParams.gravity,
      airResistance: this.physicsParams.airResistance,
      damping: this.physicsParams.damping
    });
    
    // 添加初始物体
    this.addBall();
    this.addRectangle();
    this.addTriangle();
  }
  
  private startAnimation() {
    const animate = () => {
      this.update();
      this.render();
      this.animationId = requestAnimationFrame(animate);
    };
    animate();
  }
  
  private update() {
    this.physicsEngine.update();
  }
  
  private render() {
    this.ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
    
    // 应用缩放和偏移
    this.ctx.save();
    this.ctx.translate(this.offsetX, this.offsetY);
    this.ctx.scale(this.zoom, this.zoom);
    
    this.physicsEngine.objects.forEach(obj => {
      obj.render(this.ctx);
    });
    
    this.ctx.restore();
  }
  
  private onResize() {
    this.canvasWidth = window.innerWidth - 320;
    this.canvasHeight = window.innerHeight - 64;
    this.physicsEngine.updateBounds(this.canvasWidth, this.canvasHeight);
  }
  
  private onMouseDown(event: MouseEvent) {
    const rect = this.physicsCanvas.getBoundingClientRect();
    const x = (event.clientX - rect.left - this.offsetX) / this.zoom;
    const y = (event.clientY - rect.top - this.offsetY) / this.zoom;
    
    this.draggedObject = this.physicsEngine.getObjectAt(x, y);
    if (this.draggedObject) {
      this.isDragging = true;
      this.dragStartX = x - this.draggedObject.position.x;
      this.dragStartY = y - this.draggedObject.position.y;
      this.draggedObject.isStatic = true;
      
      // 更新选中物体参数
      this.selectedObject.mass = this.draggedObject.mass;
      this.selectedObject.friction = this.draggedObject.friction;
      this.selectedObject.restitution = this.draggedObject.restitution;
      this.selectedObject.angularVelocity = this.draggedObject.angularVelocity;
    }
  }
  
  private onMouseMove(event: MouseEvent) {
    if (this.isDragging && this.draggedObject) {
      const rect = this.physicsCanvas.getBoundingClientRect();
      const x = (event.clientX - rect.left - this.offsetX) / this.zoom;
      const y = (event.clientY - rect.top - this.offsetY) / this.zoom;
      
      this.draggedObject.position.x = x - this.dragStartX;
      this.draggedObject.position.y = y - this.dragStartY;
    }
  }
  
  private onMouseUp() {
    if (this.draggedObject) {
      this.draggedObject.isStatic = false;
      this.draggedObject = null;
    }
    this.isDragging = false;
  }
  
  private onDoubleClick(event: MouseEvent) {
    const rect = this.physicsCanvas.getBoundingClientRect();
    const x = (event.clientX - rect.left - this.offsetX) / this.zoom;
    const y = (event.clientY - rect.top - this.offsetY) / this.zoom;
    
    const obj = this.physicsEngine.getObjectAt(x, y);
    if (obj) {
      obj.isFixed = !obj.isFixed;
      Message({
        message: obj.isFixed ? '物体已锁定' : '物体已解锁',
        type: 'success'
      });
    }
  }
  
  private onWheel(event: WheelEvent) {
    event.preventDefault();
    
    const rect = this.physicsCanvas.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;
    
    const scaleFactor = event.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.max(0.1, Math.min(5, this.zoom * scaleFactor));
    
    // 调整偏移量以保持鼠标位置不变
    this.offsetX = mouseX - (mouseX - this.offsetX) * (newZoom / this.zoom);
    this.offsetY = mouseY - (mouseY - this.offsetY) * (newZoom / this.zoom);
    this.zoom = newZoom;
  }
  
  private addBall() {
    const radius = 20;
    const ball = new Ball({
      x: Math.random() * (this.canvasWidth - radius * 2) + radius,
      y: Math.random() * 100 + 50,
      radius: radius,
      mass: this.selectedObject.mass,
      friction: this.selectedObject.friction,
      restitution: this.selectedObject.restitution,
      angularVelocity: this.selectedObject.angularVelocity
    });
    this.physicsEngine.addObject(ball);
    Message.success('已添加小球');
  }
  
  private addRectangle() {
    const width = 60;
    const height = 40;
    const rect = new Rectangle({
      x: Math.random() * (this.canvasWidth - width) + width / 2,
      y: Math.random() * 100 + 50,
      width: width,
      height: height,
      mass: this.selectedObject.mass,
      friction: this.selectedObject.friction,
      restitution: this.selectedObject.restitution,
      angularVelocity: this.selectedObject.angularVelocity
    });
    this.physicsEngine.addObject(rect);
    Message.success('已添加矩形');
  }
  
  private addTriangle() {
    const size = 50;
    const triangle = new Triangle({
      x: Math.random() * (this.canvasWidth - size) + size / 2,
      y: Math.random() * 100 + 50,
      size: size,
      mass: this.selectedObject.mass,
      friction: this.selectedObject.friction,
      restitution: this.selectedObject.restitution,
      angularVelocity: this.selectedObject.angularVelocity
    });
    this.physicsEngine.addObject(triangle);
    Message.success('已添加三角形');
  }
  
  private clearObjects() {
    this.physicsEngine.clearObjects();
    Message.success('已清空画布');
  }
  
  private updateGravity(value: number) {
    this.physicsEngine.gravity = value;
    Message.success('重力加速度已更新');
  }
  
  private updateAirResistance(value: number) {
    this.physicsEngine.airResistance = value;
    Message.success('空气阻力已更新');
  }
  
  private updateDamping(value: number) {
    this.physicsEngine.damping = value;
    Message.success('阻尼系数已更新');
  }
  
  private updateObjectMass(value: number) {
    if (this.draggedObject) {
      this.draggedObject.mass = value;
      Message.success('物体质量已更新');
    }
  }
  
  private updateObjectFriction(value: number) {
    if (this.draggedObject) {
      this.draggedObject.friction = value;
      Message.success('物体摩擦系数已更新');
    }
  }
  
  private updateObjectRestitution(value: number) {
    if (this.draggedObject) {
      this.draggedObject.restitution = value;
      Message.success('物体弹性系数已更新');
    }
  }
  
  private updateObjectAngularVelocity(value: number) {
    if (this.draggedObject) {
      this.draggedObject.angularVelocity = value;
      Message.success('物体旋转角速度已更新');
    }
  }
}
</script>

<style scoped>
.physics-engine-container {
  width: 100%;
  height: 100vh;
  background-color: #f5f7fa;
  overflow: hidden;
}

.full-height {
  height: 100vh;
}

.engine-header {
  background-color: #409EFF;
  color: white;
  padding: 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.engine-header h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
}

.control-panel {
  background-color: #ffffff;
  padding: 16px;
  border-right: 1px solid #e6e6e6;
  overflow-y: auto;
}

.control-card {
  height: calc(100vh - 96px);
}

.control-buttons {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.canvas-container {
  position: relative;
  padding: 16px;
  background-color: #f5f7fa;
}

.physicsCanvas {
  background-color: #ffffff;
  border: 1px solid #e6e6e6;
  border-radius: 4px;
  cursor: crosshair;
}

.canvas-info {
  position: absolute;
  top: 32px;
  right: 32px;
  background-color: rgba(255, 255, 255, 0.8);
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 14px;
  color: #606266;
  display: flex;
  gap: 24px;
}

.param-value {
  margin-left: 8px;
  font-weight: 600;
  color: #409EFF;
}
</style>