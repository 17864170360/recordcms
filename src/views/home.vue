<template>
  <div class="bodyBg">
    <!--**********动态切换数据面板**************-->
    <panel-group :count="count" @handleSetchartDatas="handleSetchartDatas" />
    <!--**********饼状图、柱状图**************-->
    <el-row :gutter="32">
      <el-col :xs="24" :sm="24" :lg="12">
        <div class="chart-wrapper">
          <bar-chart :cdata="chartData" />
        </div>
      </el-col>
      <el-col :xs="24" :sm="24" :lg="12">
        <div class="chart-wrapper">
          <pie-chart :cdata="chartData" />
        </div>
      </el-col>
    </el-row>
    <!--**********折线图**************-->
    <el-row :gutter="32">
      <el-col :xs="24" :sm="24" :lg="24">
        <div class="chart-wrapper">
          <line-chart :cdata="chartData" />
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import PanelGroup from "./dashboard/PanelGroup";
import LineChart from "./dashboard/LineChart";
import RaddarChart from "./dashboard/RaddarChart";
import PieChart from "./dashboard/PieChart";
import BarChart from "./dashboard/BarChart";

// Mock数据
const mockData = {
  listByDept: [
    { name: '人事部门', value: 1200 },
    { name: '财务部门', value: 850 },
    { name: '行政部门', value: 620 },
    { name: '技术部门', value: 1450 },
    { name: '市场部门', value: 780 }
  ],
  listByLimit: [
    { name: '永久保存', value: 1500 },
    { name: '长期保存(30年)', value: 2200 },
    { name: '短期保存(10年)', value: 1800 }
  ],
  listByType: [
    { name: '文书档案', value: 2100 },
    { name: '会计档案', value: 950 },
    { name: '科技档案', value: 780 },
    { name: '声像档案', value: 520 },
    { name: '电子档案', value: 1250 }
  ],
  listTypeArch: [
    { name: '2022年', value: 1800 },
    { name: '2023年', value: 2400 },
    { name: '2024年', value: 1950 }
  ],
  listSearchBar: [
    { name: '1月', value: 320 },
    { name: '2月', value: 280 },
    { name: '3月', value: 420 },
    { name: '4月', value: 380 },
    { name: '5月', value: 520 },
    { name: '6月', value: 480 },
    { name: '7月', value: 360 },
    { name: '8月', value: 410 },
    { name: '9月', value: 390 },
    { name: '10月', value: 450 },
    { name: '11月', value: 510 },
    { name: '12月', value: 480 }
  ]
};

var chartDatas = {
  // 数据组
  archData: {
    xData: [],
    seriesData: [],
    seriesName: "部门档案统计"
  },
  limitData: {
    xData: [],
    seriesData: [],
    seriesName: "档案期限统计"
  },
  typeData: {
    xData: [],
    seriesData: [],
    seriesName: "档案类型统计"
  },
  typeArchData: {
    xData: [],
    seriesData: [],
    seriesName: "归档档案统计"
  },
  searchData: {
    xData: [],
    seriesData: [],
    seriesName: "总搜索次数"
  }
};

export default {
  name: "Index",
  components: {
    PanelGroup,
    LineChart,
    RaddarChart,
    PieChart,
    BarChart
  },
  data() {
    return {
      // 计数
      count: {
        archCount: 0,
        limitCount: 0,
        typeCount: 0,
        typeArchCount: 0,
        searchCount: 0
      },
      // 默认显示数据
      chartData: chartDatas.archData
    };
  },
  created() {
    // 使用Mock数据 - 馆藏情况统计
    this.processMockData('listByDept', 'archCount', 'archData');
    
    // 使用Mock数据 - 档案期限统计
    this.processMockData('listByLimit', 'limitCount', 'limitData');
    
    // 使用Mock数据 - 档案类型统计
    this.processMockData('listByType', 'typeCount', 'typeData');
    
    // 使用Mock数据 - 归档档案统计
    this.processMockData('listTypeArch', 'typeArchCount', 'typeArchData');
    
    // 使用Mock数据 - 搜索量统计
    this.processMockData('listSearchBar', 'searchCount', 'searchData');
  },
  methods: {
    // 处理Mock数据的通用方法
    processMockData(mockKey, countKey, chartKey) {
      var array = mockData[mockKey];
      for (let i in array) {
        this.count[countKey] = this.count[countKey] + array[i].value;
        chartDatas[chartKey].seriesData.push({
          value: array[i].value,
          name: array[i].name
        });
        chartDatas[chartKey].xData.push(array[i].name);
      }
    },
    
    // 动态切换数据面板
    handleSetchartDatas(type) {
      this.chartData = chartDatas[type];
    }
  }
};
</script>

<style lang="scss" scoped>
.dashboard-editor-container {
  padding: 32px;
  background-color: rgb(240, 242, 245);
  position: relative;

  .chart-wrapper {
    background: #fff;
    padding: 16px 16px 0;
    margin-bottom: 32px;
  }
}

@media (max-width: 1024px) {
  .chart-wrapper {
    padding: 8px;
  }
}

.bodyBg {
  // 背景图片样式
  background-image: url("../assets/images/body_bg.jpg");
  width: 100%;
  height: 100%;
  position: fixed;
  background-size: 100% 100%;
  // echart样式
  padding: 10px;
  position: relative;
  .chart-wrapper {
    // 图表背景色
    //background: rgb(71, 63, 63);
    padding: 16px 16px 0;
    margin-bottom: 32px;
  }
}
</style>