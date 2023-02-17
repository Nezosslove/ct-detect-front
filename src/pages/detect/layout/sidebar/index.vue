<template>
  <div class="sidebar-container">
    <div class="header-logo">
      <span>
        <img src="../../img/logo.png">
      </span>
      <span class="title">试验检测平台</span>
    </div>
    <el-scrollbar wrap-class="scrollbar-wrapper">
      <el-menu
        :default-active="activeMenu"
        :unique-opened="true"
        :collapse-transition="false"
        text-color="rgba(255, 255, 255, .76)"
        active-text-color="#fed330"
        mode="vertical"
      >
        <sidebar-item v-for="route in menu" :key="route.id" :item="route" :base-path="route.path" />
      </el-menu>
    </el-scrollbar>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import SidebarItem from './SidebarItem';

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
      'menu'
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
    //
  }
};
</script>

<style lang="scss" scoped>
@import "~@/pages/detect/css/variables.scss";

.header-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  height: 56px;

  .title {
    line-height: 1;
    font-size: 22px;
    font-weight: bold;
    color: #fff;
    margin-left: 16px;
  }
}

.sidebar-container {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  width: 256px;
  transition: width .28s;
  height: 100%;
  position: relative;
  background-color: #122a88;
  box-shadow: $boxShadow-bottom-right;
  ::v-deep .el-menu {
    border: none;
    height: 100%;
    background-color: transparent;
    a {
      text-decoration: none;
    }
    .el-submenu__title {
      height: 48px;
      line-height: 48px;
    }
    .el-menu-item {
      height: 48px;
      line-height: 48px;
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

  ::v-deep .el-submenu__title:focus,
  ::v-deep .el-submenu__title:hover,
  ::v-deep .el-menu-item:focus,
  ::v-deep .el-menu-item:hover {
    background-color: rgba(#000, .24);
  }

  ::v-deep .el-menu-item.is-active {
    background-color: rgba(#000, .24);
    border-right: 3px solid #fed330;
  }
}
</style>
