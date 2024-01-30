<template>
  <section class="t-layout">
    <div v-if="showMonitor" class="flex flex-col" style="height: 100%;">
      <div v-show="showMonitor" class="shrink-0" style="margin-bottom: 16px;">
        <ProxyButton code="back" @click="handleActions">返回</ProxyButton>
      </div>
      <div class="grow" style="overflow: auto;">
        <MonitoringLive v-if="live" entry="dataReturn" :id="id"/>
        <MonitoringPlayback v-else entry="dataReturn" :id="id" :startPlayTime="testDate" />
      </div>
    </div>
    <ListEntry
      v-else
      ref="listEntry"
      @dispatch="onDispatch"
    />
  </section>
</template>

<script>
import ListEntry from './list-entry';
import MonitoringLive from '@/pages/detect/pages/video-surveillance/monitoring-live/index.vue';
import MonitoringPlayback from '@/pages/detect/pages/video-surveillance/monitoring-playback/index.vue';

export default {
  name: 'index',
  components: {
    ListEntry,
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
      testDate: ''
    };
  },
  methods: {
    onDispatch ({ action, record }) {
      this.params = { action, record };

      switch (action) {
        case 'broadcast':
          this.live = true;
          this.id = record.id;
          this.showMonitor = true;
          break;
        case 'playback':
          this.live = false;
          this.id = record.id;

          if (record.testDate) {
            this.planStartDate = record.testDate;
          } else {
            this.planStartDate = '';
          }

          this.showMonitor = true;
          break;
      }
    },
    handleActions () {
      this.showMonitor = false;
    },
    afterSave () {
      this.showDialog = false;
      this.$refs.listEntry.init();
    }
  }
};
</script>
