<template>
  <section class="t-layout t-layout-inline">
    <div class="t-layout--auto t-pr-16 t-bd-r">
      <ListEntry
        ref="listEntry"
        @row-click="onRowClick"
      />
    </div>
    <div class="t-layout--basis t-w-45 t-pl-16">
      <ListEntry2
        ref="listEntry2"
        :projectId="projectId"
        @dispatch="onDispatch"
      />
    </div>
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
import ListEntry2 from './list-entry2';
import Editable from './editable';

export default {
  name: 'index',
  components: {
    ListEntry,
    ListEntry2,
    Editable
  },
  data () {
    return {
      params: {},
      dialogTitle: '',
      showDialog: false,
      projectId: ''
    };
  },
  methods: {
    onDispatch ({ action, record }) {
      const { $ActionTypes } = this;

      this.params = { action, record };

      switch (action) {
        case $ActionTypes.EDIT:
          this.dialogTitle = record.taskRegisterName;
          this.showDialog = true;
          break;
      }
    },
    afterSave () {
      this.showDialog = false;
    },
    onRowClick (row) {
      this.projectId = row.id;
    }
  }
};
</script>
