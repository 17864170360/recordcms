// 销售数据
const salesData = {
  dateRange: ['2023-01', '2023-02', '2023-03', '2023-04', '2023-05', '2023-06'],
  totalSales: [120000, 150000, 180000, 160000, 200000, 220000],
  onlineSales: [80000, 100000, 120000, 110000, 140000, 150000],
  offlineSales: [40000, 50000, 60000, 50000, 60000, 70000],
  monthlyGrowth: [15, 25, 20, -11.1, 25, 10]
}

// 用户数据
const userData = {
  regions: ['华东', '华南', '华北', '西南', '西北', '华中', '东北'],
  userCounts: [12000, 15000, 9000, 8000, 6000, 7000, 5000],
  newUsers: [1200, 1500, 900, 800, 600, 700, 500],
  activeUsers: [8000, 10000, 6000, 5000, 4000, 4500, 3000],
  userGrowth: [18, 22, 15, 12, 8, 10, 7]
}

// 产品数据
const productData = {
  categories: ['电子产品', '家居用品', '服装', '食品', '化妆品', '运动器材'],
  salesVolume: [5000, 3000, 4000, 6000, 2000, 1500],
  salesAmount: [250000, 120000, 180000, 150000, 100000, 90000],
  profitMargin: [25, 20, 30, 15, 40, 28],
  stock: [1200, 800, 1500, 2000, 500, 300]
}

// 热力图数据
const heatmapData = []
const hours = ['00:00', '01:00', '02:00', '03:00', '04:00', '05:00', '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00']
const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

for (let i = 0; i < days.length; i++) {
  for (let j = 0; j < hours.length; j++) {
    heatmapData.push({
      day: days[i],
      hour: hours[j],
      value: Math.floor(Math.random() * 100)
    })
  }
}

// 表格数据
const tableData = []
for (let i = 1; i <= 50; i++) {
  tableData.push({
    id: i,
    productName: `产品${i}`,
    category: productData.categories[Math.floor(Math.random() * productData.categories.length)],
    salesVolume: Math.floor(Math.random() * 1000),
    salesAmount: Math.floor(Math.random() * 50000),
    profitMargin: Math.floor(Math.random() * 50) + 10,
    stock: Math.floor(Math.random() * 500) + 50
  })
}

export default {
  sales: salesData,
  users: userData,
  products: productData,
  heatmap: heatmapData,
  table: tableData
}