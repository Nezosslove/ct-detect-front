<template>
  <div>
    <TreeCategory
      ref="treeDept"
      @dispatch="onDispatch"
    />
    <ct-dialog
      :title="dialogTitle"
      :visible.sync="showDialog"
      :close-on-click-modal="false"
      width="70%"
      height="70%"
    >
      <Editable
        :params="params"
        @after-save="afterSave"
      />
    </ct-dialog>
  </div>
</template>

<script>
import TreeCategory from './tree-category';
import Editable from './editable';

export default {
  name: 'index',
  components: {
    TreeCategory,
    Editable
  },
  data () {
    return {
      dialogTitle: '',
      showDialog: false,
      params: {}
    };
  },
  methods: {
    onDispatch ({ action, record }) {
      const { $ActionTypes } = this;

      this.params = { action, record };

      switch (action) {
        case $ActionTypes.ADD:
          this.dialogTitle = '新增';
          this.showDialog = true;
          break;
        case $ActionTypes.EDIT:
          this.dialogTitle = '编辑';
          this.showDialog = true;
          break;
        case $ActionTypes.ADJUST:
          this.dialogTitle = '调整';
          this.showDialog = true;
          break;
      }
    },
    afterSave () {
      this.showDialog = false;
      this.$refs.treeDept.init();
    }
  }
};
</script>
