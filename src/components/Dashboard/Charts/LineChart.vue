<template>
  <div class="chart-container">
    <div class="chart-header">
      <el-button-group size="small">
        <el-button type="text" @click="toggleLegend">图例</el-button>
        <el-button type="text" @click="toggleXAxisReverse">X轴反转</el-button>
        <el-button type="text" @click="toggleYAxisReverse">Y轴反转</el-button>
        <el-button type="text" @click="toggleDataLabels">数据标签</el-button>
      </el-button-group>
    </div>
    <div ref="chart" class="chart-body"></div>
  </div>
</template>

<script>
export default {
  name: 'LineChart',
  props: {
    widget: Object,
    data: Object
  },
  data() {
    return {
      chart: null,
      options: {
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          data: ['总销售额', '线上销售额', '线下销售额'],
          show: true
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: [],
          inverse: false
        },
        yAxis: {
          type: 'value',
          inverse: false
        },
        series: [
          {
            name: '总销售额',
            type: 'line',
            data: [],
            label: {
              show: true,
              formatter: '{c} 元'
            },
            markLine: {
              silent: true,
              lineStyle: {
                color: 'red'
              },
              data: [
                { type: 'average', name: '平均值' },
                { yAxis: 180000, name: '预警阈值' }
              ]
            }
          },
          {
            name: '线上销售额',
            type: 'line',
            data: [],
            label: {
              show: true,
              formatter: '{c} 元'
            }
          },
          {
            name: '线下销售额',
            type: 'line',
            data: [],
            label: {
              show: true,
              formatter: '{c} 元'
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
      if (!this.data || !this.chart) return
      
      this.options.xAxis.data = this.data.dateRange
      this.options.series[0].data = this.data.totalSales
      this.options.series[1].data = this.data.onlineSales
      this.options.series[2].data = this.data.offlineSales
      
      // 添加阈值预警效果
      this.options.series[0].itemStyle = {
        normal: {
          color: function(params) {
            return params.value > 180000 ? 'red' : '#5470c6'
          }
        }
      }
      
      this.chart.setOption(this.options)
    },
    
    resizeChart() {
      if (this.chart) {
        this.chart.resize()
      }
    },
    
    toggleLegend() {
      this.options.legend.show = !this.options.legend.show
      this.chart.setOption(this.options)
    },
    
    toggleXAxisReverse() {
      this.options.xAxis.inverse = !this.options.xAxis.inverse
      this.chart.setOption(this.options)
    },
    
    toggleYAxisReverse() {
      this.options.yAxis.inverse = !this.options.yAxis.inverse
      this.chart.setOption(this.options)
    },
    
    toggleDataLabels() {
      const showLabels = !this.options.series[0].label.show
      this.options.series.forEach(series => {
        series.label.show = showLabels
      })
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