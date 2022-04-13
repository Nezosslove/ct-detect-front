<template>
  <div class="sidebar-container">
    <el-scrollbar wrap-class="scrollbar-wrapper">
      <el-menu
        :default-active="activeMenu"
        :unique-opened="true"
        :collapse-transition="false"
        background-color="#004D8C"
        text-color="#BFE4EF"
        active-text-color="#3d6da9"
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
.sidebar-container {
  width: 256px;
  transition: width .28s;
  height: 100%;
  position: relative;
  background-color: #004D8C;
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
}
</style>
