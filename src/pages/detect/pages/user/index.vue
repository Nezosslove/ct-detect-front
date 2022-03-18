<template>
  <basic-layout>
    <div class="left">
      <left-tree ref="leftTree" @toList="toList"></left-tree>
    </div>
    <div class="right">
      <list ref="list" v-if="showList"></list>
    </div>
  </basic-layout>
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
      showList: false,
      visibleDialog: false,
      params: {}
    };
  },
  methods: {
    toList (item) {
      this.params = item;
      this.showList = true;
      this.$nextTick(() => {
        this.$refs.list.getList(item);
      });
    }
  }
};
</script>

<style lang="scss" scoped>
</style>
