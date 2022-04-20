<template>
  <div class="t-layout-inline">
    <div class="t-layout-basis">
      <AppTree ref="appTree" @dispatch="onDispatch" />
    </div>
    <div class="t-layout-auto">
      <Editable ref="editable" :params="params" @after-save="afterSave" />
    </div>
  </div>
</template>

<script>
import AppTree from './app-tree';
import Editable from './editable';

export default {
  name: 'index',
  components: {
    AppTree,
    Editable
  },
  data () {
    return {
      params: {}
    };
  },
  methods: {
    onDispatch (params) {
      this.params = params;
      this.$nextTick(() => {
        this.$refs.editable.init(params);
      });
    },
    afterSave () {
      this.$refs.appTree.init();
    }
  }
};
</script>
