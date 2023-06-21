<template>
  <section class="t-layout">
    <div class="mb-16">
      <el-button size="small" @click="back">返回</el-button>
    </div>
    <ListEntry
      ref="listEntry"
      :videoRecorderManagerId="videoRecorderManagerId"
      :videoRecorderManagerName="videoRecorderManagerName"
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
        :videoRecorderManagerId="videoRecorderManagerId"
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
  props: {
    videoRecorderManagerId: String,
    videoRecorderManagerName: String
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
      }
    },
    afterSave () {
      this.showDialog = false;
      this.$refs.listEntry.init();
    },
    back () {
      this.$emit('back');
    }
  }
};
</script>
