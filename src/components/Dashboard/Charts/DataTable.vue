<template>
  <div class="table-container">
    <div class="table-header">
      <el-button-group size="small">
        <el-button type="text" @click="togglePagination">分页</el-button>
      </el-button-group>
      <el-input
        v-model="searchQuery"
        placeholder="搜索"
        size="small"
        class="search-input"
        clearable
        @input="handleSearch"
      />
    </div>
    <el-table
      :data="paginatedData"
      style="width: 100%"
      border
      stripe
      v-loading="loading"
      element-loading-text="加载中..."
    >
      <el-table-column prop="id" label="ID" width="80" sortable />
      <el-table-column prop="productName" label="产品名称" sortable />
      <el-table-column prop="category" label="分类" sortable />
      <el-table-column prop="salesVolume" label="销售量" sortable>
        <template slot-scope="scope">
          <span :class="{'text-danger': scope.row.salesVolume > 800}">{{ scope.row.salesVolume }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="salesAmount" label="销售额" sortable>
        <template slot-scope="scope">
          <span>{{ scope.row.salesAmount.toLocaleString('zh-CN', { style: 'currency', currency: 'CNY' }) }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="profitMargin" label="利润率(%)" sortable>
        <template slot-scope="scope">
          <span :class="{'text-danger': scope.row.profitMargin < 20}">{{ scope.row.profitMargin }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="stock" label="库存" sortable>
        <template slot-scope="scope">
          <span :class="{'text-danger': scope.row.stock < 100}">{{ scope.row.stock }}</span>
        </template>
      </el-table-column>
    </el-table>
    <div class="table-footer" v-if="showPagination">
      <el-pagination
        background
        layout="prev, pager, next"
        :total="filteredData.length"
        :page-size="pageSize"
        :current-page.sync="currentPage"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script>
export default {
  name: 'DataTable',
  props: {
    widget: Object,
    data: Array
  },
  data() {
    return {
      loading: false,
      searchQuery: '',
      currentPage: 1,
      pageSize: 10,
      showPagination: true,
      filteredData: []
    }
  },
  computed: {
    paginatedData() {
      const startIndex = (this.currentPage - 1) * this.pageSize
      const endIndex = startIndex + this.pageSize
      return this.filteredData.slice(startIndex, endIndex)
    }
  },
  mounted() {
    this.filteredData = [...this.data]
  },
  watch: {
    data: {
      deep: true,
      handler() {
        this.filteredData = [...this.data]
      }
    }
  },
  methods: {
    handleSearch() {
      if (!this.searchQuery) {
        this.filteredData = [...this.data]
      } else {
        this.filteredData = this.data.filter(item => {
          return Object.values(item).some(value => {
            return String(value).toLowerCase().includes(this.searchQuery.toLowerCase())
          })
        })
      }
      this.currentPage = 1
    },
    
    handleCurrentChange(page) {
      this.currentPage = page
    },
    
    togglePagination() {
      this.showPagination = !this.showPagination
    }
  }
}
</script>

<style scoped>
.table-container {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.table-header {
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 8px;
  border-bottom: 1px solid #e8e8e8;
  margin-bottom: 8px;
}

.search-input {
  width: 200px;
}

.table-footer {
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 0 8px;
  border-top: 1px solid #e8e8e8;
  margin-top: 8px;
}

.text-danger {
  color: #f56c6c;
  font-weight: bold;
}
</style>