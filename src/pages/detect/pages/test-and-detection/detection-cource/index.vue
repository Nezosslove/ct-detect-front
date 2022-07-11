<template>
  <div class="t-layout">
    <div class="t-layout--basis t-mb-16">
      <ProxyButton :code="$ActionTypes.ADD" @click="handleActions" />
      <ProxyButton :code="$ActionTypes.REMOVE" @click="handleActions" />
    </div>
    <div class="t-layout--auto">
      <ProxySplitter class="t-h-100">
        <template v-slot:aside>
          <TreeCource
            @dispatch="onDispatch"
          />
        </template>
        <ListEntry
          ref="listEntry"
          :params="params"
          @dispatch="onDispatch"
        />
      </ProxySplitter>
      <ct-dialog
        :title="dialogTitle"
        :visible.sync="showDialog"
        :close-on-click-modal="false"
        width="80%"
        height="70%"
      >
        <Editable
          ref="editable"
          :params="params"
          @after-save="afterSave"
        />
      </ct-dialog>
    </div>
  </div>
</template>

<script>
import TreeCource from './tree-cource';
import ListEntry from './list-entry';
import Editable from './editable';

export default {
  name: 'index',
  components: {
    TreeCource,
    ListEntry,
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
        case $ActionTypes.LIST:
          this.$refs.listEntry.init(record.id);
          break;
        case $ActionTypes.SHOW:
          this.openEditableDialog(this.params);
          break;
        case $ActionTypes.EDIT:
          this.openEditableDialog(this.params);
          break;
      }
    },
    handleActions (action, record) {
      const { $ActionTypes } = this;

      this.params = { action, record };

      switch (action) {
        case $ActionTypes.ADD:
          this.openEditableDialog({ action, record });
          break;
        case $ActionTypes.REMOVE:
          this.$refs.listEntry.doRemove();
          break;
      }
    },
    openEditableDialog (params) {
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
