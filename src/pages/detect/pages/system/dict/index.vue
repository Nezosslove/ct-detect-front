<template>
  <div class="t-layout-inline t-h-100">
    <div class="t-layout-basis t-w-25 t-pr-16 t-bd-r">
      <DictTree
        ref="dictTree"
        @dispatch="onDispatch"
      />
    </div>
    <div class="t-layout-auto t-pl-16">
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
      />
    </div>
  </div>
</template>

<script>
import DictTree from './dict-tree';
import Editable from './editable';
import ListDict from './list-dict';

export default {
  name: 'index',
  components: {
    DictTree,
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
    afterSave () {
      this.showDialog = false;
      this.$refs.dictTree.init();
    }
  }
};
</script>
