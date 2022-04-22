<template>
  <ProxySplitter class="t-h-100">
    <template v-slot:aside>
      <TreeApp
        ref="treeApp"
        @dispatch="onDispatch"
        @after-remove="afterRemove"
      />
    </template>
    <Editable
      v-if="showEditable"
      ref="editable"
      :params="params"
      @after-save="afterSave"
    />
  </ProxySplitter>
</template>

<script>
import TreeApp from './tree-app';
import Editable from './editable';

export default {
  name: 'index',
  components: {
    TreeApp,
    Editable
  },
  data () {
    return {
      showEditable: false,
      params: {}
    };
  },
  methods: {
    onDispatch (params) {
      this.params = params;
      this.showEditable = true;
      this.$nextTick(() => {
        this.$refs.editable.init(params);
      });
    },
    afterSave (treeId) {
      this.$refs.treeApp.init(treeId);
    },
    afterRemove (update) {
      if (update) {
        this.showEditable = false;
      }
    }
  }
};
</script>
