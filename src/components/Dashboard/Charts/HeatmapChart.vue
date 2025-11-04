<template>
  <div class="chart-container">
    <div class="chart-header">
      <el-button-group size="small">
        <el-button type="text" @click="toggleLegend">图例</el-button>
        <el-button type="text" @click="toggleDataLabels">数据标签</el-button>
      </el-button-group>
    </div>
    <div ref="chart" class="chart-body"></div>
  </div>
</template>

<script>
export default {
  name: 'HeatmapChart',
  props: {
    widget: Object,
    data: Array
  },
  data() {
    return {
      chart: null,
      options: {
        tooltip: {
          position: 'top'
        },
        grid: {
          height: '60%',
          top: '10%'
        },
        xAxis: {
          type: 'category',
          data: [],
          splitArea: {
            show: true
          }
        },
        yAxis: {
          type: 'category',
          data: [],
          splitArea: {
            show: true
          }
        },
        visualMap: {
          min: 0,
          max: 100,
          calculable: true,
          orient: 'horizontal',
          left: 'center',
          bottom: '15%'
        },
        series: [
          {
            name: '热力图',
            type: 'heatmap',
            data: [],
            label: {
              show: true
            },
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            }
          }
        ]
      }
    }
  },
  mounted() {
    this.initChart()
    this.updateChartData()
    window.addEventListener('resize', this.resizeChart)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resizeChart)
    if (this.chart) {
      this.chart.dispose()
    }
  },
  watch: {
    data: {
      deep: true,
      handler() {
        this.updateChartData()
      }
    }
  },
  methods: {
    initChart() {
      this.chart = this.$echarts.init(this.$refs.chart)
      this.chart.setOption(this.options)
    },
    
    updateChartData() {
      if (!this.data || !this.chart || this.data.length === 0) return
      
      // 提取小时和天数据
      const hours = [...new Set(this.data.map(item => item.hour))]
      const days = [...new Set(this.data.map(item => item.day))]
      
      // 转换数据格式
      const chartData = this.data.map(item => [
        hours.indexOf(item.hour),
        days.indexOf(item.day),
        item.value
      ])
      
      this.options.xAxis.data = hours
      this.options.yAxis.data = days
      this.options.series[0].data = chartData
      
      this.chart.setOption(this.options)
    },
    
    resizeChart() {
      if (this.chart) {
        this.chart.resize()
      }
    },
    
    toggleLegend() {
      this.options.visualMap.show = !this.options.visualMap.show
      this.chart.setOption(this.options)
    },
    
    toggleDataLabels() {
      this.options.series[0].label.show = !this.options.series[0].label.show
      this.chart.setOption(this.options)
    }
  }
}
</script>

<style scoped>
.chart-container {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.chart-header {
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 0 8px;
  border-bottom: 1px solid #e8e8e8;
}

.chart-body {
  flex: 1;
}
</style>