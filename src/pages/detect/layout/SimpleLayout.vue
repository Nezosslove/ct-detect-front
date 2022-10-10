<template>
  <div class="layout-app">
    <LayoutHeader />
    <main class="layout-main">
      <div class="layout-content-wrapper">
        <div class="layout-content">
          <router-view />
        </div>
      </div>
    </main>
  </div>
</template>

<script>
import LayoutHeader from './header';

export default {
  name: 'SimpleLayout',
  components: {
    LayoutHeader
  }
};
</script>

<style lang="scss" scoped>
.layout-app {
  height: 100%;
}

.layout-main {
  display: flex;
  height: calc(100% - 80px);
}

.layout-content-wrapper {
  flex: 1;
  min-width: 1%;
  padding: 16px;
  background-color: #F8F8F8;
  box-sizing: border-box;
}

.layout-content {
  height: 100%;
  padding: 16px;
  box-sizing: border-box;
  overflow: auto;
}
</style>
