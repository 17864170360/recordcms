<template>
  <div class="chart-container">
    <div class="chart-header">
      <el-button-group size="small">
        <el-button type="text" @click="toggleLegend">图例</el-button>
        <el-button type="text" @click="toggleDataLabels">数据标签</el-button>
        <el-button type="text" @click="toggleRoseType">玫瑰图</el-button>
      </el-button-group>
    </div>
    <div ref="chart" class="chart-body"></div>
  </div>
</template>

<script>
export default {
  name: 'PieChart',
  props: {
    widget: Object,
    data: Object
  },
  data() {
    return {
      chart: null,
      options: {
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        legend: {
          orient: 'vertical',
          right: 10,
          top: 'center',
          data: [],
          show: true
        },
        series: [
          {
            name: '产品销售',
            type: 'pie',
            radius: ['50%', '70%'],
            avoidLabelOverlap: false,
            roseType: 'radius',
            label: {
              show: true,
              position: 'inside',
              formatter: '{b}: {d}%'
            },
            emphasis: {
              label: {
                show: true,
                fontSize: '18',
                fontWeight: 'bold'
              }
            },
            labelLine: {
              show: false
            },
            data: [],
            itemStyle: {
              normal: {
                color: function(params) {
                  const colorList = ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272']
                  return colorList[params.dataIndex % colorList.length]
                }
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
      if (!this.data || !this.chart) return
      
      const chartData = []
      for (let i = 0; i < this.data.categories.length; i++) {
        chartData.push({
          name: this.data.categories[i],
          value: this.data.salesVolume[i]
        })
      }
      
      this.options.legend.data = this.data.categories
      this.options.series[0].data = chartData
      
      // 添加阈值预警效果
      this.options.series[0].itemStyle = {
        normal: {
          color: function(params) {
            // 找出最大值
            const maxValue = Math.max(...this.data.salesVolume)
            return params.value === maxValue ? 'red' : function(params) {
              const colorList = ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272']
              return colorList[params.dataIndex % colorList.length]
            }(params)
          }.bind(this)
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
    
    toggleDataLabels() {
      this.options.series[0].label.show = !this.options.series[0].label.show
      this.chart.setOption(this.options)
    },
    
    toggleRoseType() {
      this.options.series[0].roseType = this.options.series[0].roseType === 'radius' ? 'area' : 'radius'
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