<template>
  <ProxySplitter class="t-h-100">
    <template v-slot:aside>
      <TreeMenu
        ref="treeMenu"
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
import TreeMenu from './tree-menu';
import Editable from './editable';

export default {
  name: 'index',
  components: {
    TreeMenu,
    Editable
  },
  data () {
    return {
      params: {},
      showEditable: false
    };
  },
  methods: {
    onDispatch ({ action, record }) {
      const { $ActionTypes } = this;

      this.params = { action, record };

      switch (action) {
        case $ActionTypes.EDIT:
          this.toggleEditable(this.params);
          break;
        case $ActionTypes.ADD:
          this.toggleEditable(this.params);
          break;
      }
    },
    toggleEditable (params) {
      this.showEditable = true;
      this.$nextTick(() => {
        this.$refs.editable.init(params);
      });
    },
    afterSave (treeId) {
      this.$refs.treeMenu.init(treeId);
    },
    afterRemove (update) {
      if (update) {
        this.showEditable = false;
      }
    }
  }
};
</script>
