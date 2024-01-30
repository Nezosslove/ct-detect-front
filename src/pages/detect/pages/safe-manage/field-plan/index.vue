<template>
  <section class="t-layout">
    <div v-if="showMonitor" class="flex flex-col" style="height: 100%;">
      <div v-show="showMonitor" class="shrink-0" style="margin-bottom: 16px;">
        <ProxyButton code="back" @click="handleActions">返回</ProxyButton>
      </div>
      <div class="grow" style="overflow: auto;">
        <MonitoringLive v-if="live" entry="fieldPlan" :id="id"/>
        <MonitoringPlayback v-else entry="fieldPlan" :id="id" :startPlayTime="planStartDate" />
      </div>
    </div>
    <ListEntry
      v-else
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
import MonitoringLive from '@/pages/detect/pages/video-surveillance/monitoring-live/index.vue';
import MonitoringPlayback from '@/pages/detect/pages/video-surveillance/monitoring-playback/index.vue';

export default {
  name: 'index',
  components: {
    ListEntry,
    Editable,
    MonitoringLive,
    MonitoringPlayback
  },
  data () {
    return {
      params: {},
      dialogTitle: '',
      showDialog: false,
      showMonitor: false,
      live: true,
      id: '',
      planStartDate: ''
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
        case 'broadcast':
          this.live = true;
          this.id = record.id;

          this.showMonitor = true;
          break;
        case 'playback':
          this.live = false;
          this.id = record.id;

          if (record.planStartDate) {
            this.planStartDate = record.planStartDate.slice(0, 10);
          } else {
            this.planStartDate = '';
          }

          this.showMonitor = true;
          break;
      }
    },
    afterSave () {
      this.showDialog = false;
      this.$refs.listEntry.init();
    },

    handleActions () {
      this.showMonitor = false;
    }
  }
};
</script>
