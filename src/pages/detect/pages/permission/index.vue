<template>
  <basic-layout>
    <div class="left">
      <left-tree @toPanel="toPanel"/>
    </div>
    <div class="right">
      <panel ref="panel" v-if="showPanel"/>
    </div>
  </basic-layout>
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
