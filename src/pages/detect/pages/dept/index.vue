<template>
  <basic-layout>
    <div class="left">
      <left-tree ref="leftTree" @toform="toform"></left-tree>
    </div>
    <div class="right">
      <ct-form ref="form" v-show="showForm" @refreshTree="refreshTreeFn"></ct-form>
    </div>
  </basic-layout>
</template>

<script>
import leftTree from './comp/tree';
import ctForm from './comp/form';
export default {
  name: 'index',
  components: {
    leftTree,
    ctForm
  },
  data () {
    return {
      showForm: false
    };
  },
  methods: {
    toform (item) {
      this.showForm = true;
      this.$nextTick(() => {
        this.$refs.form.getFormData(item);
      });
    },
    /**
     * @Description 刷新树组件
     * @author wangkangzhang
     * @date 2021/6/16
    */
    refreshTreeFn () {
      this.$nextTick(() => {
        this.$refs.leftTree.getTree();
      });
    }
  }
};
</script>

<style lang="scss" scoped>
</style>
