<template>
  <div class="flex" style="height: 100%;">
    <div class="flex flex-col shrink-0" style="width: 240px;">
      <div class="shrink-0 tree-collapse-button-group mb-16">
        <span class="el-icon-folder" @click="onExpandAll(true, 2)"> 展开</span>
        <span class="el-icon-folder-opened" @click="onExpandAll(false, 2)"> 收起</span>
      </div>
      <div class="grow" style="overflow: auto;">
        <ProxyTree
          ref="proxyTree"
          :setting="setting"
          :dataSource="dataSource"
          transform
          @click="onNodeClick"
          @register="onRegister"
        />
      </div>
    </div>
    <div class="grow ml-16" style="background-color: #858585;">
      <MonitoringPlanScene
        :sessionId="sessionId"
        :defaultCameras="cameras"
        @camera-click="handleCameraClick"
      />
    </div>
    <ct-dialog
      title="查看监控"
      :visible.sync="showDialog"
      :close-on-click-modal="false"
      :resizable="false"
      class="iPlayer-dialog"
      width="960px"
      height="650px"
      @close="onDialogClose"
    >
      <div class="flex flex-col" style="height: 100%;">
        <div class="grow">
          <Player v-if="rendered" ref="iPlayer" :live="live" style="height: 100%;" />
        </div>
        <div class="shrink-0 p-16" style="background-color: #fff;">
          <ProxyButton v-if="showLiveButton" code="live" @click="handleActions">直播</ProxyButton>
          <ProxyButton code="playback" @click="handleActions">回放</ProxyButton>
        </div>
      </div>
    </ct-dialog>
  </div>
</template>

<script>
import MonitoringPlanScene from '@/components/monitoring-plan-scene';
import { SiteMonitoringService } from '@/api/video-surveillance/site-monitoring';
import Player from '@/components/player';

export default {
  name: 'index',
  components: {
    MonitoringPlanScene,
    Player
  },
  data () {
    return {
      rendered: true,
      sessionId: '',
      dataSource: [],
      cameras: [],
      setting: {},
      cameraId: '',
      cameraTypeList: [],
      channelList: [],
      showDialog: false,
      live: true,
      showLiveButton: true
    };
  },
  mounted () {
    this.getTree();
  },
  methods: {
    async getTree (treeNodeId) {
      try {
        const { data } = await SiteMonitoringService.getTree();

        if (data.code === 200) {
          this.dataSource = Object.freeze(data.data.list || []);

          setTimeout(() => {
            const zTreeObj = this.zTreeObj;

            if (zTreeObj && treeNodeId) {
              const node = zTreeObj.getNodeByParam('id', treeNodeId);

              if (node) {
                zTreeObj.selectNode(node);
                this.onNodeClick(null, null, node);
              }
            }
          }, 300);
        }
      } catch (e) {}
    },

    onCameraSelect (val) {
      const result = this.cameraTypeList.find(item => item.id === val);

      if (result) {
        this.videoRecorderManagerId = val;
        this.videoRecorderManagerName = result.name;
        this.channelList = result.channelManagerList || [];
      }
    },

    async getCameraChannelListSet (floorAreaSettingId) {
      try {
        const { data } = await SiteMonitoringService.getCameraChannelListSet({ floorAreaSettingId });

        if (data.code === 200) {
          this.cameras = data.data.tableList || [];
        }
      } catch (e) {}
    },

    onExpandAll (expand, flag) {
      if (!this.zTreeObj) {
        return;
      }

      if (flag === 1) {
        this.zTreeObj.expandAll(expand);
      } else {
        this.zTreeObj.expandAll(expand);
      }
    },

    onNodeClick (evt, treeId, treeNode) {
      if (treeNode.type === 'FloorAreaSetting') {
        const parent = treeNode.getParentNode();

        this.floorAreaSettingId = treeNode.id;
        this.laboratoryManagerId = parent.sourceId;
        this.sessionId = treeNode.sourceId;
        this.getCameraChannelListSet(this.floorAreaSettingId);
      }
    },

    onRegister (zTreeObj) {
      this.zTreeObj = zTreeObj;
    },

    handleActions (type) {
      this.live = type === 'live';

      this.play();
    },

    onDialogClose () {
      //
    },

    play () {
      const { data } = this._dataCache || {};
      const record = data.channelManager;

      this.$nextTick(() => {
        this.$refs.iPlayer.play([{
          title: `${data.videoRecorderManagerName} ${record.channelName}`,
          szIP: record.ip,
          iPort: record.port,
          szUserName: record.userName,
          szPassword: record.password,
          iStreamType: record.codeStream,
          iChannelID: record.channelCode,
          iChannelName: record.channelName,
          bZeroChannel: record.zeroChannel || false,
          iRtspPort: record.rtspPort,
          iDevicePort: record.devicePort
        }]);
      });
    },

    handleCameraClick (evt, data) {
      const record = data.channelManager;

      this._dataCache = { data };

      this.showLiveButton = +record.isOnline === 1;
      this.live = this.showLiveButton || false;
      this.showDialog = true;

      setTimeout(() => {
        this.play();
      }, 30);
    }
  }
};
</script>

<style lang="scss" scoped>

</style>
