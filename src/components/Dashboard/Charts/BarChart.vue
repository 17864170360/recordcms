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
  name: 'BarChart',
  props: {
    widget: Object,
    data: Object
  },
  data() {
    return {
      chart: null,
      options: {
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        legend: {
          data: ['用户数', '新增用户', '活跃用户'],
          show: true
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: [
          {
            type: 'category',
            data: [],
            axisTick: {
              alignWithLabel: true
            },
            inverse: false
          }
        ],
        yAxis: [
          {
            type: 'value',
            inverse: false
          }
        ],
        series: [
          {
            name: '用户数',
            type: 'bar',
            barWidth: '60%',
            data: [],
            label: {
              show: true,
              formatter: '{c} 人',
              position: 'top'
            },
            itemStyle: {
              normal: {
                color: function(params) {
                  const colorList = ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272', '#fc8452']
                  return colorList[params.dataIndex % colorList.length]
                }
              }
            }
          },
          {
            name: '新增用户',
            type: 'bar',
            barWidth: '60%',
            data: [],
            label: {
              show: true,
              formatter: '{c} 人',
              position: 'top'
            }
          },
          {
            name: '活跃用户',
            type: 'bar',
            barWidth: '60%',
            data: [],
            label: {
              show: true,
              formatter: '{c} 人',
              position: 'top'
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
      
      this.options.xAxis[0].data = this.data.regions
      this.options.series[0].data = this.data.userCounts
      this.options.series[1].data = this.data.newUsers
      this.options.series[2].data = this.data.activeUsers
      
      // 添加阈值预警效果
      this.options.series[0].itemStyle = {
        normal: {
          color: function(params) {
            return params.value > 10000 ? 'red' : '#5470c6'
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
      this.options.xAxis[0].inverse = !this.options.xAxis[0].inverse
      this.chart.setOption(this.options)
    },
    
    toggleYAxisReverse() {
      this.options.yAxis[0].inverse = !this.options.yAxis[0].inverse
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