<template>
  <section class="t-layout">
    <ListEntry
      ref="listEntry"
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
  </section>
</template>

<script>
import ListEntry from './list-entry';
import Editable from './editable';

export default {
  name: 'index',
  components: {
    ListEntry,
    Editable
  },
  data () {
    return {
      params: {},
      dialogTitle: '',
      showDialog: false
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
        case $ActionTypes.SHOW:
          this.dialogTitle = '查看';
          this.showDialog = true;
          break;
        case $ActionTypes.EDIT:
          this.dialogTitle = '编辑';
          this.showDialog = true;
          break;
        case $ActionTypes.RESET_PASSWORD:
          this.dialogTitle = '重置密码';
          this.showDialog = true;
          break;
      }
    },
    afterSave () {
      this.showDialog = false;
      this.$refs.listEntry.init();
    }
  }
};
</script>
