<template>
  <div v-if="!item.hidden">
      <app-link :to="item.path" v-if="!hasChildren(item)">
        <el-menu-item :index="item.path" :class="{'submenu-title-noDropdown':!isNest}" :route="item.path">
          <item :icon="item.meta.icon" :title="item.meta.title" />
        </el-menu-item>
      </app-link>

    <el-submenu v-else ref="subMenu" :index="item.id" popper-append-to-body>
      <template slot="title">
        <item v-if="item.meta" :icon="item.meta && item.meta.icon" :title="item.meta.title" />
      </template>
      <sidebar-item
        v-for="child in item.children"
        :key="child.id"
        :is-nest="true"
        :item="child"
        class="nest-menu"
      />
    </el-submenu>
  </div>
</template>

<script>
import Item from './Item';
import AppLink from './link';
export default {
  name: 'SidebarItem',
  components: { Item, AppLink },
  props: {
    // route object
    item: {
      type: Object,
      required: true
    },
    isNest: {
      type: Boolean,
      default: false
    },
    basePath: {
      type: String,
      default: ''
    }
  },
  data () {
    return {};
  },
  methods: {
    hasChildren (item) {
      if (item.children) {
        if (item.children.length === 0) {
          return false;
        } else {
          return true;
        }
      } else {
        return false;
      }
    }
  }
};
</script>
<style lang="scss" scoped>
  .nest-menu {
    a {
      text-decoration: none;
    }
  }
</style>
