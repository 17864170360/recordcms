<template>
  <div class="home-container">
    <Dashboard />
  </div>
</template>

<script>
import Dashboard from '@/components/Dashboard/index.vue'

export default {
  name: "Home",
  components: {
    Dashboard
  }
};
</script>

<style scoped>
.home-container {
  width: 100%;
  min-height: 100vh;
  background-color: #f5f7fa;
  padding: 20px;
}
</style>