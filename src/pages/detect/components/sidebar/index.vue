<template>
  <div class="sidebar-wrapper" :class="isCollapse ? 'hideSidebar' : ''" >
    <div class="sidebar-container">
      <el-scrollbar wrap-class="scrollbar-wrapper">
        <el-menu
          :default-active="activeMenu"
          :collapse="isCollapse"
          text-color="#555555"
          :unique-opened="true"
          active-text-color="#3d6da9"
          :collapse-transition="false"
          mode="vertical"
        >
          <sidebar-item v-for="route in menu" :key="route.id" :item="route" :base-path="route.path" />
        </el-menu>
      </el-scrollbar>
      <svg-icon fill="#ffffff" :size="20" icon-class="daohangzhankai" @click="handleCollapseFn"></svg-icon>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import SidebarItem from './SidebarItem';
import store from '@/pages/detect/store/index';
export default {
  name: 'index',
  components: {
    SidebarItem
  },
  data () {
    return {
    };
  },
  computed: {
    ...mapGetters([
      'menu',
      'isCollapse'
    ]),
    activeMenu () {
      const route = this.$route;
      const { meta, path } = route;
      if (meta.activeMenu) {
        return meta.activeMenu;
      }
      return path;
    }
  },
  methods: {
    /**
     * @Description 左侧导航栏展开与伸缩
     * @author wangkangzhang
     * @date 2021/6/13
    */
    handleCollapseFn () {
      store.commit('SET_COLLAPSE', !this.isCollapse);
    }
  }
};
</script>

<style lang="scss" scoped>
@import "~@/pages/detect/css/variables.scss";
.sidebar-wrapper {
  height: 100%;
  float: left;
}
.hideSidebar {
  .sidebar-container {
    width: $sideBarHideWidth;
  }
}
.sidebar-container {
  width: $sideBarExpandWidth;
  transition: width .28s;
  height: 100%;
  position: relative;
  background: white;
  box-shadow: $boxShadow-bottom-right;
  ::v-deep .el-menu {
    border: none;
    height: 100%;
    a {
      text-decoration: none;
    }
    .el-submenu__title {
      height: 40px;
      line-height: 40px;
    }
    .el-menu-item {
      height: 40px;
      line-height: 40px;
    }
  }
  ::v-deep .el-menu--collapse {
    .submenu-title-noDropdown {
      padding: 0!important;
      .el-tooltip {
        padding: 0!important;
        .svg-icon {
          margin-left: 20px;
        }
      }
    }
    .el-submenu__title {
      padding: 0!important;
      span {
        height: 0;
        width: 0;
        overflow: hidden;
        visibility: hidden;
        display: inline-block;
      }
      .svg-icon {
        margin-left: 20px;
      }
      .el-submenu__icon-arrow {
        display: none;
      }
    }
  }
  .svg-icon {
    position: absolute;
    left: 0;
    bottom: 0;
    padding: 5px;
  }
}
</style>
