<template>
  <div class="flex" style="height: 100%;">
    <div class="flex flex-col shrink-0" style="width: 240px;">
      <div class="shrink-0 tree-collapse-button-group mb-16">
        <el-dropdown @command="handleExpandLevel">
          <span class="el-icon-folder"> 展开</span>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item :command="1">展开到第1级</el-dropdown-item>
            <el-dropdown-item :command="2">展开到第2级</el-dropdown-item>
            <el-dropdown-item :command="3">展开到第3级</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
        <span class="el-icon-folder-opened ml-16" @click="onCollapseAll"> 收起</span>
      </div>
      <div class="grow" style="overflow: auto;">
        <el-tree
          ref="elTree"
          node-key="id"
          highlight-current
          default-expand-all
          :data="dataSource"
          :props="defaultProps"
          @node-click="onNodeClick"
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
import { transformTree } from '@/common/js/utils';

export default {
  name: 'index',
  components: {
    MonitoringPlanScene,
    MonitorVideoView
  },
  data () {
    return {
      defaultProps: {
        children: 'children',
        label: 'text',
        disabled: 'disabled'
      },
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
          this.dataSource = Object.freeze(transformTree(data.data.list));

          const getFirstNode = (item) => {
            if (item) {
              if (item.children && item.children[0]) {
                return getFirstNode(item.children[0]);
              } else {
                return item.type === 'FloorAreaSetting' ? item.id : null;
              }
            }
            return null;
          };

          setTimeout(() => {
            const elTree = this.$refs.elTree;

            if (elTree) {
              if (!treeNodeId) {
                treeNodeId = getFirstNode(this.dataSource[0]);
              }

              if (treeNodeId) {
                const node = elTree.getNode(treeNodeId);

                if (node) {
                  this.$refs.elTree.setCurrentKey(treeNodeId);
                  this.onNodeClick(null, node);
                }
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
      if (!this.$refs.elTree) {
        return;
      }

      const level = +val;

      Object.values(this.$refs.elTree.store.nodesMap).forEach(node => {
        if (!node.isLeaf) {
          node.expanded = node.level < level;
        }
      });
    },

    onCollapseAll () {
      if (!this.$refs.elTree) {
        return;
      }

      Object.values(this.$refs.elTree.store.nodesMap).forEach(node => {
        if (!node.isLeaf) {
          node.expanded = false;
        }
      });
    },

    onNodeClick (data, treeNode) {
      if (!data) {
        data = treeNode.data;
      }

      if (data.type === 'FloorAreaSetting') {
        const parent = treeNode.parent.data;

        this.floorAreaSettingId = data.id;
        this.laboratoryManagerId = parent.sourceId;
        this.sessionId = data.sourceId;
        this.getCameraChannelListSet(this.floorAreaSettingId);
      }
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
