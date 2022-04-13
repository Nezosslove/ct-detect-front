<template>
  <div class="t-layout-inline">
    <div class="t-layout-basis" style="width: 300px;">
      <left-tree ref="leftTree" @toForm="toForm" @toAdd="toAdd"></left-tree>
    </div>
    <div class="t-layout-auto">
      <add-edit ref="form" v-if="showForm" @refreshTree="refreshTreeFn"></add-edit>
    </div>
  </div>
</template>

<script>
import leftTree from './comp/tree';
import addEdit from './comp/add-edit';
export default {
  name: 'index',
  components: {
    leftTree,
    addEdit
  },
  data () {
    return {
      showForm: false
    };
  },
  methods: {
    toForm (item) {
      this.showForm = true;
      setTimeout(() => {
        this.$refs.form.getFormData(item);
      }, 500);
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
    },
    // 新增
    toAdd (params) {
      this.showForm = true;
      this.$nextTick(() => {
        this.$refs.form.getFormData(params);
      });
    }
  }
};
</script>

<style lang="scss" scoped>
</style>
