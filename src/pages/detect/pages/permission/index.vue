<template>
  <div class="t-layout-inline">
    <div class="t-layout-basis">
      <left-tree @toPanel="toPanel"/>
    </div>
    <div class="t-layout-auto">
      <panel ref="panel" v-if="showPanel"/>
    </div>
  </div>
</template>
<script>
import leftTree from './comp/tree';
import panel from './comp/panel';
/**
 *权限配置模块
 *@author chenguang
 *@date 2020/9/25 9:38
 */
export default {
  name: 'permission',
  components: {
    leftTree,
    panel
  },
  data () {
    return {
      showPanel: false
    };
  },
  methods: {
    toPanel (item) {
      setTimeout(() => {
        this.showPanel = true;
        setTimeout(() => { this.$refs.panel.setRoleId(item); }, 200);
      }, 500);
    }
  }
};
</script>

<style scoped>
</style>
