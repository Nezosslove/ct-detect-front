<template>
  <div class="t-layout">
    <div class="t-layout--auto">
      <ListEntry
        ref="listEntry"
        :params="params"
        @dispatch="onDispatch"
      />
      <ct-dialog
        :title="dialogTitle"
        :visible.sync="showDialog"
        :close-on-click-modal="false"
        width="70%"
        height="70%"
      >
        <RecordTable ref="editable" :params="params" @after-save="afterSave" />
      </ct-dialog>
    </div>
  </div>
</template>

<script>
import ListEntry from './list-entry';
import RecordTable from './record-table';
export default {
  name: 'index',
  components: {
    ListEntry,
    RecordTable
  },
  data () {
    return {
      dialogTitle: '',
      showDialog: false,
      params: {},
      hasSelection: false,
      actionButtons: []
    };
  },
  methods: {
    onDispatch ({ action, record }) {
      const { $ActionTypes } = this;

      this.params = { action, record };

      switch (action) {
        case $ActionTypes.SHOW:
          this.openRecordTableDialog(this.params, '查看记录表');
          break;
      }
    },
    handleActions (action, record) {
      const { $ActionTypes } = this;

      this.params = { action, record };

      switch (action) {
        case $ActionTypes.ADD:
          this.openRecordTableDialog({ action, record }, '新增');
          break;
        case $ActionTypes.REMOVE:
          this.$refs.listEntry.doRemove();
          break;
      }
    },
    openRecordTableDialog (params, title) {
      this.dialogTitle = title;
      this.showDialog = true;
      this.$nextTick(() => {
        this.$refs.editable.init(params);
      });
    },
    afterSave () {
      this.showDialog = false;
      this.$refs.listEntry.init();
    }
  }
};
</script>

<style scoped></style>
