<template>
  <ProxySplitter class="t-h-100">
    <template v-slot:aside>
      <TreeDict
        ref="treeDict"
        @dispatch="onDispatch"
        @after-remove="afterRemoveTree"
      />
    </template>
    <Editable
      v-if="showEditable"
      ref="editable"
      :params="params"
      @after-save="afterSave"
    />
    <ListDict
      v-if="showListDict"
      ref="listDict"
      :params="params"
      @after-remove="afterRemoveDict"
    />
  </ProxySplitter>
</template>

<script>
import TreeDict from './tree-dict';
import Editable from './editable';
import ListDict from './list-dict';

export default {
  name: 'index',
  components: {
    TreeDict,
    Editable,
    ListDict
  },
  data () {
    return {
      params: {},
      showEditable: false,
      showListDict: false
    };
  },
  methods: {
    onDispatch ({ action, record }) {
      const { $ActionTypes } = this;

      this.params = { action, record };

      switch (action) {
        case $ActionTypes.SHOW:
          /** 目录节点 */
          if (record.type === '1') {
            this.toggleEditable(this.params);
          } else {
            this.toggleListDict(this.params);
          }
          break;
        case $ActionTypes.ADD:
          this.toggleEditable(this.params);
          break;
      }
    },
    toggleEditable (params) {
      this.showListDict = false;
      this.showEditable = true;
      this.$nextTick(() => {
        this.$refs.editable.init(params);
      });
    },
    toggleListDict (params) {
      this.showEditable = false;
      this.showListDict = true;
      this.$nextTick(() => {
        this.$refs.listDict.init(params);
      });
    },
    afterSave (treeMenu) {
      this.$refs.treeDict.init(treeMenu);
    },
    afterRemoveTree () {
      this.showEditable = false;
      this.showListDict = false;
    },
    afterRemoveDict (update) {
      if (update) {
        this.showListDict = false;
        this.$refs.treeDict.init();
      }
    }
  }
};
</script>
