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
      />
    </div>
    <ct-dialog
      title="监控视频"
      :visible.sync="showDialog"
      :close-on-click-modal="false"
      :resizable="false"
      class="iPlayer-dialog"
      width="960px"
      height="650px"
      @close="onDialogClose"
    >
      <Player ref="iPlayer" :live="live" style="height: 100%;" />
    </ct-dialog>
  </div>
</template>

<script>
import MonitoringPlanScene from '@/components/monitoring-plan-scene';
import { MonitoringPlanSettingService } from '@/api/video-surveillance/monitoring-plan-settings';
import Player from '@/components/player';

export default {
  name: 'index',
  components: {
    MonitoringPlanScene,
    Player
  },
  data () {
    return {
      sessionId: '',
      dataSource: [],
      cameras: [],
      setting: {},
      cameraId: '',
      cameraTypeList: [],
      channelList: [],
      showDialog: false
    };
  },
  mounted () {
    this.getTree();
  },
  methods: {
    async getTree (treeNodeId) {
      try {
        const { data } = await MonitoringPlanSettingService.getTree();

        if (data.code === 200) {
          this.dataSource = Object.freeze((data.data.list || []).map(item => {
            if (item.type === 'FloorAreaSetting') {
              item._text = item.text;
              item.text = `${item._text}（${item.flag}）`;
            } else {
              item._text = item.text;
            }
            return item;
          }));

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
        const { data } = await MonitoringPlanSettingService.getCameraChannelListSet({ floorAreaSettingId });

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

    handleActions (type, record) {
      this.live = type === 'live';
      this.showDialog = true;

      this.$nextTick(() => {
        this.$refs.iPlayer.play([{
          szIP: record.ipAddress,
          iPort: record.port,
          szUserName: record.userName,
          szPassword: record.password,
          iStreamType: record.codeStream,
          iChannelID: record.channelCode,
          iChannelName: record.channelName,
          bZeroChannel: record.zeroChannel,
          iRtspPort: record.rtspPort,
          iDevicePort: record.devicePort
        }]);
      });
    },

    onDialogClose () {
      //
    }
  }
};
</script>

<style lang="scss" scoped>

</style>
