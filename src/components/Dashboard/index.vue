<template>
  <div class="dashboard-container">
    <!-- 操作栏 -->
    <div class="dashboard-header">
      <div class="header-left">
        <h2>数据可视化看板</h2>
      </div>
      <div class="header-right">
        <el-button-group>
          <el-button type="primary" @click="addWidget">添加组件</el-button>
          <el-button type="success" @click="saveLayout">保存布局</el-button>
          <el-button type="info" @click="resetLayout">重置布局</el-button>
          <el-button type="warning" @click="exportLayout">导出布局</el-button>
          <el-button type="danger" @click="importLayout">导入布局</el-button>
        </el-button-group>
      </div>
    </div>
    
    <!-- 配置面板 -->
    <div class="dashboard-sidebar">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="布局设置" name="layout">
          <el-form label-position="top">
            <el-form-item label="布局方式">
              <el-radio-group v-model="layoutConfig.type">
                <el-radio label="grid">网格布局</el-radio>
                <el-radio label="free">自由布局</el-radio>
              </el-radio-group>
            </el-form-item>
            
            <el-form-item label="网格列数" v-if="layoutConfig.type === 'grid'">
              <el-slider v-model="layoutConfig.columns" :min="2" :max="6" :step="1" show-input />
            </el-form-item>
            
            <el-form-item label="间距设置">
              <el-slider v-model="layoutConfig.gap" :min="0" :max="50" :step="1" show-input />
            </el-form-item>
          </el-form>
        </el-tab-pane>
        
        <el-tab-pane label="组件设置" name="widget" v-if="selectedWidget">
          <el-form label-position="top">
            <el-form-item label="组件标题">
              <el-input v-model="selectedWidget.config.title" />
            </el-form-item>
            
            <el-form-item label="图表类型">
              <el-select v-model="selectedWidget.config.chartType" placeholder="选择图表类型">
                <el-option label="折线图" value="line" />
                <el-option label="柱状图" value="bar" />
                <el-option label="饼图" value="pie" />
                <el-option label="热力图" value="heatmap" />
                <el-option label="数据表格" value="table" />
              </el-select>
            </el-form-item>
            
            <el-form-item label="数据源">
              <el-select v-model="selectedWidget.config.dataSource" placeholder="选择数据源">
                <el-option label="销售数据" value="sales" />
                <el-option label="用户数据" value="users" />
                <el-option label="产品数据" value="products" />
              </el-select>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </div>
    
    <!-- 看板画布 -->
    <div class="dashboard-canvas-wrapper">
      <div 
        class="dashboard-canvas"
        :style="{
          gridTemplateColumns: layoutConfig.type === 'grid' ? `repeat(${layoutConfig.columns}, 1fr)` : 'none',
          gap: `${layoutConfig.gap}px`,
          padding: `${layoutConfig.gap}px`
        }"
      >
        <div 
          v-for="widget in widgets" 
          :key="widget.id"
          ref="widgets"
          class="widget-item"
          :class="{
            'widget-selected': selectedWidget && selectedWidget.id === widget.id
          }"
          :style="{
            gridColumn: layoutConfig.type === 'grid' ? `span ${widget.config.colspan || 1}` : 'auto',
            gridRow: layoutConfig.type === 'grid' ? `span ${widget.config.rowspan || 1}` : 'auto',
            left: layoutConfig.type === 'free' ? `${widget.config.left}px` : 'auto',
            top: layoutConfig.type === 'free' ? `${widget.config.top}px` : 'auto',
            width: layoutConfig.type === 'free' ? `${widget.config.width}px` : 'auto',
            height: layoutConfig.type === 'free' ? `${widget.config.height}px` : 'auto'
          }"
          @click="selectWidget(widget)"
        >
          <div class="widget-header">
            <div class="widget-title">{{ widget.config.title }}</div>
            <div class="widget-actions">
              <el-button type="text" size="small" @click.stop="removeWidget(widget.id)">删除</el-button>
            </div>
          </div>
          <div class="widget-content">
            <component 
              :is="getComponentName(widget.config.chartType)" 
              :widget="widget"
              :data="getWidgetData(widget)"
            ></component>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Vue from 'vue'
import Sortable from 'sortablejs'
import LineChart from './Charts/LineChart'
import BarChart from './Charts/BarChart'
import PieChart from './Charts/PieChart'
import HeatmapChart from './Charts/HeatmapChart'
import DataTable from './Charts/DataTable'
import MockData from './mockData'

// 注册图表组件
Vue.component('LineChart', LineChart)
Vue.component('BarChart', BarChart)
Vue.component('PieChart', PieChart)
Vue.component('HeatmapChart', HeatmapChart)
Vue.component('DataTable', DataTable)

export default {
  name: 'Dashboard',
  data() {
    return {
      activeTab: 'layout',
      layoutConfig: {
        type: 'grid',
        columns: 3,
        gap: 15
      },
      widgets: [],
      selectedWidget: null,
      mockData: MockData,
      sortable: null
    }
  },
  mounted() {
    this.initLayout()
    this.initSortable()
  },
  methods: {
    initLayout() {
      // 从localStorage加载布局
      const savedLayout = localStorage.getItem('dashboardLayout')
      if (savedLayout) {
        this.layoutConfig = JSON.parse(savedLayout)
      }
      
      // 从localStorage加载组件
      const savedWidgets = localStorage.getItem('dashboardWidgets')
      if (savedWidgets) {
        this.widgets = JSON.parse(savedWidgets)
      } else {
        // 初始化默认组件
        this.addDefaultWidgets()
      }
    },
    
    initSortable() {
      const container = this.$el.querySelector('.dashboard-canvas')
      this.sortable = new Sortable(container, {
        animation: 150,
        ghostClass: 'sortable-ghost',
        handle: '.widget-header',
        onEnd: (evt) => {
          // 更新组件顺序
          const oldIndex = evt.oldIndex
          const newIndex = evt.newIndex
          const [movedWidget] = this.widgets.splice(oldIndex, 1)
          this.widgets.splice(newIndex, 0, movedWidget)
          
          // 如果是自由布局，更新组件位置
          if (this.layoutConfig.type === 'free') {
            const widgetEl = evt.item
            const rect = widgetEl.getBoundingClientRect()
            const canvasRect = container.getBoundingClientRect()
            
            movedWidget.config.left = rect.left - canvasRect.left
            movedWidget.config.top = rect.top - canvasRect.top
            movedWidget.config.width = rect.width
            movedWidget.config.height = rect.height
          }
          
          this.saveLayout()
        }
      })
    },
    
    addDefaultWidgets() {
      this.widgets = [
        {
          id: `widget_${Date.now()}_1`,
          type: 'chart',
          config: {
            title: '销售趋势',
            chartType: 'line',
            dataSource: 'sales',
            colspan: 2,
            rowspan: 1
          }
        },
        {
          id: `widget_${Date.now()}_2`,
          type: 'chart',
          config: {
            title: '产品分布',
            chartType: 'pie',
            dataSource: 'products',
            colspan: 1,
            rowspan: 1
          }
        },
        {
          id: `widget_${Date.now()}_3`,
          type: 'chart',
          config: {
            title: '用户地域分布',
            chartType: 'heatmap',
            dataSource: 'users',
            colspan: 3,
            rowspan: 1
          }
        }
      ]
      
      this.saveLayout()
    },
    
    addWidget() {
      const newWidget = {
        id: `widget_${Date.now()}`,
        type: 'chart',
        config: {
          title: '新组件',
          chartType: 'line',
          dataSource: 'sales',
          colspan: 1,
          rowspan: 1,
          left: 100,
          top: 100,
          width: 400,
          height: 300
        }
      }
      
      this.widgets.push(newWidget)
      this.selectWidget(newWidget)
      this.saveLayout()
    },
    
    removeWidget(widgetId) {
      this.widgets = this.widgets.filter(widget => widget.id !== widgetId)
      if (this.selectedWidget && this.selectedWidget.id === widgetId) {
        this.selectedWidget = null
      }
      this.saveLayout()
    },
    
    selectWidget(widget) {
      this.selectedWidget = widget
      this.activeTab = 'widget'
    },
    
    getComponentName(chartType) {
      switch (chartType) {
        case 'line':
          return 'LineChart'
        case 'bar':
          return 'BarChart'
        case 'pie':
          return 'PieChart'
        case 'heatmap':
          return 'HeatmapChart'
        case 'table':
          return 'DataTable'
        default:
          return 'LineChart'
      }
    },
    
    getWidgetData(widget) {
      return this.mockData[widget.config.dataSource] || []
    },
    
    saveLayout() {
      localStorage.setItem('dashboardLayout', JSON.stringify(this.layoutConfig))
      localStorage.setItem('dashboardWidgets', JSON.stringify(this.widgets))
      this.$message.success('布局已保存')
    },
    
    resetLayout() {
      if (confirm('确定要重置布局吗？')) {
        localStorage.removeItem('dashboardLayout')
        localStorage.removeItem('dashboardWidgets')
        this.initLayout()
        this.$message.success('布局已重置')
      }
    },
    
    exportLayout() {
      const layout = {
        layoutConfig: this.layoutConfig,
        widgets: this.widgets
      }
      const jsonStr = JSON.stringify(layout, null, 2)
      const blob = new Blob([jsonStr], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'dashboard_layout.json'
      a.click()
      URL.revokeObjectURL(url)
      this.$message.success('布局已导出')
    },
    
    importLayout() {
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = '.json'
      input.onchange = (e) => {
        const file = e.target.files[0]
        if (!file) return
        
        const reader = new FileReader()
        reader.onload = (event) => {
          try {
            const layout = JSON.parse(event.target.result)
            this.layoutConfig = layout.layoutConfig
            this.widgets = layout.widgets
            this.saveLayout()
            this.$message.success('布局已导入')
          } catch (error) {
            this.$message.error('导入失败：无效的JSON文件')
          }
        }
        reader.readAsText(file)
      }
      input.click()
    }
  }
}
</script>

<style scoped>
.dashboard-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f5f7fa;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  height: 60px;
  background-color: #fff;
  border-bottom: 1px solid #e8e8e8;
}

.dashboard-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.dashboard-sidebar {
  position: fixed;
  top: 60px;
  right: 0;
  width: 300px;
  height: calc(100vh - 60px);
  background-color: #fff;
  border-left: 1px solid #e8e8e8;
  padding: 20px;
  overflow-y: auto;
  z-index: 100;
}

.dashboard-canvas-wrapper {
  flex: 1;
  padding-right: 300px;
  overflow-y: auto;
}

.dashboard-canvas {
  width: 100%;
  min-height: 100%;
  background-color: #fff;
  border-radius: 4px;
  margin: 20px;
  display: grid;
  position: relative;
}

.widget-item {
  background-color: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  position: relative;
  cursor: move;
  transition: all 0.3s ease;
}

.widget-item:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.widget-selected {
  border-color: #409EFF;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

.widget-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background-color: #fafafa;
  border-bottom: 1px solid #e8e8e8;
  cursor: move;
}

.widget-title {
  font-size: 14px;
  font-weight: 600;
  margin: 0;
}

.widget-content {
  height: calc(100% - 44px);
  padding: 16px;
  overflow: hidden;
}

.sortable-ghost {
  opacity: 0.5;
  background-color: #f0f0f0;
}
</style>