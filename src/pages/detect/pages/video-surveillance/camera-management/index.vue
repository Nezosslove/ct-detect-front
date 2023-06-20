<template>
  <section class="t-layout">
    <ListEntry
      v-show="!showChannelManagement"
      ref="listEntry"
      @dispatch="onDispatch"
    />
    <ChannelManagement
      v-if="showChannelManagement"
      :videoRecorderManagerId="videoRecorderManagerId"
      :videoRecorderManagerName="videoRecorderManagerName"
      @back="back"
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
import ChannelManagement from './channel-management';

export default {
  name: 'index',
  components: {
    ListEntry,
    Editable,
    ChannelManagement
  },
  data () {
    return {
      params: {},
      dialogTitle: '',
      showDialog: false,
      showChannelManagement: false,
      videoRecorderManagerId: '',
      videoRecorderManagerName: ''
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
        case 'channelManager':
          this.videoRecorderManagerId = record.id;
          this.videoRecorderManagerName = record.name;
          this.showChannelManagement = true;
          break;
      }
    },
    afterSave () {
      this.showDialog = false;
      this.$refs.listEntry.init();
    },
    back () {
      this.showChannelManagement = false;
    }
  }
};
</script>
