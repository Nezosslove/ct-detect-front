<template>
  <div class="t-layout">
    <div class="t-layout--basis t-mb-16">
      <ProxyButton :code="$ActionTypes.ADD" @click="handleActions" />
      <ProxyButton :code="$ActionTypes.REMOVE" :disabled="!hasSelection" @click="handleActions" />
    </div>
    <div class="t-layout--auto">
      <ProxySplitter class="t-h-100">
        <template v-slot:aside>
          <MyTask
            @task-changed="onTaskChange"
          />
        </template>
        <ListEntry
          ref="listEntry"
          :params="params"
          @dispatch="onDispatch"
          @selection-change="onSelectionChange"
        />
      </ProxySplitter>
      <ct-dialog
        :title="dialogTitle"
        :visible.sync="showDialog"
        :close-on-click-modal="false"
        width="70%"
        height="70%"
      >
        <Editable ref="editable" :params="params" @after-save="afterSave" :task-register-id="taskRegisterId"/>
      </ct-dialog>
    </div>
  </div>
</template>

<script>
import ListEntry from './list-entry';
import Editable from './editable';
import MyTask from './my-task';
export default {
  name: 'index',
  components: {
    ListEntry,
    Editable,
    MyTask
  },
  data () {
    return {
      dialogTitle: '',
      showDialog: false,
      params: {},
      taskRegisterId: '',
      hasSelection: false
    };
  },
  methods: {
    onTaskChange (taskRegisterId) {
      this.taskRegisterId = taskRegisterId;
      this.$refs.listEntry.init(taskRegisterId);
    },
    onDispatch ({ action, record }) {
      const { $ActionTypes } = this;

      this.params = { action, record };

      switch (action) {
        case $ActionTypes.EDIT:
          this.openEditableDialog(this.params, '编辑');
          break;
        case $ActionTypes.SHOW:
          this.openEditableDialog(this.params, '查看');
          break;
        case $ActionTypes.EXPORT:
          // this.openEditableDialog(this.params, '查看');
          break;
      }
    },
    handleActions (action, record) {
      const { $ActionTypes } = this;

      this.params = { action, record };

      switch (action) {
        case $ActionTypes.ADD:
          this.openEditableDialog({ action, record }, '新增');
          break;
        case $ActionTypes.REMOVE:
          this.$refs.listEntry.doRemove();
          break;
      }
    },
    openEditableDialog (params, title) {
      this.dialogTitle = title;
      this.showDialog = true;
      this.$nextTick(() => {
        this.$refs.editable.init(params);
      });
    },
    afterSave () {
      this.showDialog = false;
      this.$refs.listEntry.init();
    },
    onRowClick (row) {
      this.projectId = row.id;
    },
    onSelectionChange (selectionsLength) {
      this.hasSelection = selectionsLength > 0;
    }
  }
};
</script>

<style scoped></style>
