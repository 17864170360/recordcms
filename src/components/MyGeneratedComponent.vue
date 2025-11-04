<template>
  <div class="my-generated-component">
    <el-button type="primary" @click="handleClick">生成组件</el-button>
  </div>
</template>

<script>
export default {
  name: 'MyGeneratedComponent',
  props: {
    isCollapsed: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    handleClick() {
      this.$message.success('生成组件功能已触发')
    }
  }
}
</script>

<style scoped>
.my-generated-component {
  padding: 10px;
  border-bottom: 1px solid #ebeef5;
  text-align: center;
}
</style>