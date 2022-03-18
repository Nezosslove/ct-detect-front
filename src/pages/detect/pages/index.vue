<template>
  <div class="app-main">
    <div class="app-header">
      <fixed-header/>
    </div>
    <div class="app-page-container" :class="isCollapse ? 'hideSidebar' : ''">
        <side-bar/>
      <div class="page-container">
        <router-view/>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import fixedHeader from '@/pages/detect/components/header/index';
import sideBar from '@/pages/detect/components/sidebar/index';
export default {
  name: 'index',
  components: {
    fixedHeader,
    sideBar
  },
  data () {
    return {
    };
  },
  computed: {
    ...mapGetters([
      'isCollapse'
    ])
  }
};
</script>

<style lang="scss" scoped>
@import "~@/pages/detect/css/variables.scss";
.app-main {
  height: 100vh;
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  grid-template-rows: 100px repeat(11, 1fr);
  transition: gridTemplateColumns .28s;
}
.app-header {
  grid-area: 1/1/span 1/ span 12;
}
.app-page-container {
  height: calc(100vh - 100px);
  grid-area: 2/1/span 11/ span 12;
  background: $backgroundColor;
}
.hideSidebar {
  .page-container {
    margin-left: $sideBarHideWidth;
    padding: $paddingPixel;
    width: calc(100% - 86px);
    height: calc(100vh - 132px);
  }
}
.page-container {
  margin-left: $sideBarExpandWidth;
  padding: $paddingPixel;
  width: calc(100% - 232px);
  height: calc(100vh - 132px);
}
</style>
