<template>
  <div class="layout-app">
    <LayoutHeader />
    <main class="layout-main">
      <LayoutSidebar />
      <div class="layout-content-wrapper">
        <LayoutTabs />
        <div class="layout-content">
          <router-view />
        </div>
      </div>
    </main>
  </div>
</template>

<script>
import LayoutHeader from './header';
import LayoutSidebar from './sidebar';
import LayoutTabs from './tabs';

export default {
  name: 'BasicLayout',
  components: {
    LayoutHeader,
    LayoutSidebar,
    LayoutTabs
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
  height: calc(100% - 41px);
  padding: 16px;
  border: 1px solid #E4E7ED;
  background-color: #ffffff;
  border-radius: 0 0 8px 8px;
  box-sizing: border-box;
  overflow: auto;
}
</style>
