<template>
  <div class="layout-tabs">
    <el-tabs
      v-model="activeTabComputed"
      type="card"
      @tab-click="clickTab"
      @tab-remove="removeTab"
    >
      <el-tab-pane :name="workbench" :closable="false">
        <span slot="label">工作台</span>
      </el-tab-pane>
      <el-tab-pane
        v-for="tab in tabItems"
        :key="tab.path"
        :name="tab.path"
        closable
      >
        <span slot="label" @contextmenu.prevent="openMenu(tab, $event)">{{ tab.name }}</span>
      </el-tab-pane>
    </el-tabs>
    <div v-show="visible" class="contextmenu" :style="operateStyle" v-clickoutside="closeContextmenu">
      <p class="item" @click="onContextmenu('self')">关闭当前</p>
      <p class="item" @click="onContextmenu('others')">关闭其他</p>
      <p class="item" @click="onContextmenu('all')">关闭全部</p>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import clickoutside from 'element-ui/lib/utils/clickoutside';

export default {
  data () {
    return {
      operateStyle: '',
      operateIndex: '',
      subTabsList: [],
      currentTab: '',
      visible: false
    };
  },
  computed: {
    ...mapGetters([
      'activeTab',
      'tabItems',
      'workbench'
    ]),
    activeTabComputed: {
      get () {
        return this.activeTab;
      },
      set (val) {
        this.$store.dispatch('setActiveTab', val);
      }
    }
  },
  watch: {
    $route (val) {
      this.initTab(val);
    }
  },
  directives: {
    clickoutside
  },
  created () {
    this.initTab(this.$route);
  },
  methods: {
    initTab (route) {
      const { name } = route;

      if (name && name !== 'detect') {
        this.$store.dispatch('addTab', route);
      }
    },
    /* 选中标签 */
    clickTab (tab) {
      const path = tab ? tab.name : this.workbench;

      if (!tab || tab.name !== this.activeTab) {
        this.$store.dispatch('setActiveTab', path);
      }

      if (this.$route.path !== path) {
        this.$router.push(path);
      }
    },
    /* 删除标签 */
    removeTab (path, type = 'self') {
      this.$store.dispatch('removeTab', { path, type });

      if (path === null || path === this.activeTab) {
        const last = this.tabItems.slice(-1)[0];
        let tab = null;

        if (last) {
          tab = {
            name: last.path
          };
        }
        this.clickTab(tab);
      }
    },
    /* 显示右键操作框 */
    openMenu (tab, e) {
      this._tabTemp = tab;

      const scrollX = document.documentElement.scrollLeft || document.body.scrollLeft;
      const scrollY = document.documentElement.scrollTop || document.body.scrollTop;
      const x = e.clientX + scrollX;
      const y = e.clientY + scrollY;

      this.operateStyle = `top: ${y}px; left: ${x}px;`;
      this.visible = true;
    },
    /* 关闭右键操作框 */
    closeContextmenu () {
      this.visible = false;
    },
    /* 点击右键操作框的选项 */
    onContextmenu (type) {
      this.closeContextmenu();

      const current = this._tabTemp.path;

      if (type === 'all') {
        this.removeTab(null, type);
      } else if (type === 'others') {
        this.$store.dispatch('removeTab', { path: current, type });

        if (current !== this.activeTab) {
          this.activeTab = current;
          this.$store.dispatch('setActiveTab', current);
          this.clickTab({ name: current });
        }
      } else {
        this.removeTab(current === this.activeTab ? this.activeTab : current, type);
      }
    }
  }
};
</script>

<style lang="scss">
.layout-tabs {
  margin-bottom: -1px;

  .el-tabs--card>.el-tabs__header {
    border-bottom: 0;
    margin-bottom: 0;
  }

  .el-tabs--card > .el-tabs__header .el-tabs__nav {
    border: 0;
  }

  .el-tabs--card>.el-tabs__header .el-tabs__item {
    border: 1px solid #E4E7ED;
    border-radius: 8px 8px 0 0;

    & + .el-tabs__item {
      margin-left: -1px;
    }

    &.is-active {
      color: #122a88;
      background-color: #ffffff;
      border-bottom-color: transparent;
    }
  }
}
</style>

<style lang="scss" scoped>
.layout-tabs {
  height: 40px;
}

.contextmenu {
  position: absolute;
  top: 0;
  left: 0;
  border-radius: 4px;
  z-index: 99;
  font-size: 14px;
  background-color: #ffffff;
  box-shadow: 0 0 4px rgba(#000000, .3);

  .item {
    text-align: center;
    cursor: pointer;
    padding: 8px 16px;
    margin: 6px 0;

    &:hover {
      background-color: #ecf5ff;
      color: #66b1ff;
    }
  }
}
</style>
