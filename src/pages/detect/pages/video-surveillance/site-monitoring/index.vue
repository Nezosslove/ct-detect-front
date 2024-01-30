<template>
  <div class="flex" style="height: 100%;">
    <div class="flex flex-col shrink-0" style="width: 240px;">
      <div class="shrink-0 tree-collapse-button-group mb-16">
        <el-dropdown @command="handleExpandLevel">
          <span class="el-icon-folder"> 展开</span>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item :command="0">第一级</el-dropdown-item>
            <el-dropdown-item :command="1">第二级</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
        <span class="el-icon-folder-opened ml-16" @click="onExpandAll(false, 2)"> 收起</span>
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
    <MonitorVideoView ref="MonitorVideoView" @close="onVideoClose" />
  </div>
</template>

<script>
import MonitoringPlanScene from '@/components/monitoring-plan-scene';
import { SiteMonitoringService } from '@/api/video-surveillance/site-monitoring';
import MonitorVideoView from '@/components/monitor-video-view';

export default {
  name: 'index',
  components: {
    MonitoringPlanScene,
    MonitorVideoView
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

    async getCameraChannelListSet (floorAreaSettingId) {
      try {
        const { data } = await SiteMonitoringService.getCameraChannelListSet({ floorAreaSettingId });

        if (data.code === 200) {
          const tableList = data.data.tableList || [];

          tableList.forEach(item => {
            if (item.easycvrChannel) {
              item.videoRecorderManagerName = item.easycvrChannel.parentDeviceName;
            }
          });

          this.cameras = tableList;
        }
      } catch (e) {}
    },

    handleExpandLevel (val) {
      if (!this.zTreeObj) {
        return;
      }

      const nodes = this.zTreeObj.getNodes();

      this.zTreeObj.expandAll(false);

      nodes.forEach(item => {
        this.zTreeObj.expandNode(item);

        if (val === 1) {
          (item.children || []).forEach(item => {
            this.zTreeObj.expandNode(item, true);
          });
        }
      });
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

    onDialogClose () {
      //
    },

    handleCameraClick (evt, data) {
      const { easycvrChannel } = data;

      if (!easycvrChannel) {
        return;
      }

      if (+easycvrChannel.online === 0) {
        return this.$message.info('通道已离线，无法播放');
      }

      setTimeout(() => {
        this.$refs.MonitorVideoView.open([{
          channelId: easycvrChannel.channelID,
          deviceId: easycvrChannel.parentDeviceID
        }]);
      }, 30);
    },

    onVideoClose () {
      //
    }
  }
};
</script>

<style lang="scss" scoped>

</style>
