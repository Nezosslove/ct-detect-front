<template>
  <div class="t-layout-inline">
    <div class="t-layout-basis" style="width: 300px;">
      <left-tree ref="leftTree" @toList="toList"></left-tree>
    </div>
    <div class="t-layout-auto">
      <list ref="list" v-if="showList" @refreshTree="refreshTree"></list>
    </div>
  </div>
</template>

<script>
import leftTree from './comp/tree';
import list from './comp/list';
export default {
  name: 'index',
  components: {
    leftTree,
    list
  },
  data () {
    return {
      showList: false
    };
  },
  methods: {
    toList (params) {
      this.showList = true;
      setTimeout(() => {
        this.$refs.list.getList(params);
      }, 500);
    },
    refreshTree () {
      this.$refs.leftTree.getTree();
    }
  }
};
</script>

<style lang="scss" scoped>

</style>
