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
    <div class="flex flex-col grow ml-16">
      <div class="grow" style="background-color: #858585;">
        <MonitoringPlanScene
          :editable="canSave"
          :sessionId="sessionId"
          :defaultCameras="cameras"
          @drop="onDrop"
          @remove="onRemove"
          @move="move"
        />
      </div>
      <div class="shrink-0 mt-16">
        <Authorized :include="$ActionTypes.REMOVE" :canIAccess="actionButtons">
          <ProxyButton :code="$ActionTypes.REMOVE" text="删除所有监控点位" @click="() => remove('*')" />
        </Authorized>
      </div>
    </div>
    <div class="flex flex-col shrink-0 ml-16" style="width: 240px;">
      <p class="shrink-0">请选择监控并拖到平面图的正确位置</p>
      <div class="shrink-0">
        <el-select v-model="cameraId" size="small" placeholder="请选择录像机选择" style="width: 100%;" @change="onCameraSelect">
          <el-option
            v-for="item of cameraTypeList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </div>
      <div class="grow mt-16" style="overflow: auto;">
        <ul v-show="channelList.length" class="channel-list">
          <li
            v-for="item of channelList"
            :key="item.id"
            :draggable="canSave"
            @dragstart.stop="evt => onDragStart(item, evt)"
          >{{ item.channelName }}</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script>
import MonitoringPlanScene from '@/components/monitoring-plan-scene';
import { MonitoringPlanSettingService } from '@/api/video-surveillance/monitoring-plan-settings';

export default {
  name: 'index',
  components: {
    MonitoringPlanScene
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
      actionButtons: []
    };
  },
  computed: {
    canSave ({ actionButtons }) {
      return actionButtons.includes('save');
    }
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

    async getVideoRecorderManager (deptId) {
      try {
        const { data } = await MonitoringPlanSettingService.getVideoRecorderManager({ deptId });

        if (data.code === 200) {
          this.cameraTypeList = Object.freeze(data.data.list || []);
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
          this.actionButtons = Object.freeze(data.data.operateBtn || []);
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
        parent && this.getVideoRecorderManager(this.laboratoryManagerId);
      }
    },

    onRegister (zTreeObj) {
      this.zTreeObj = zTreeObj;
    },

    async save (formData, callback) {
      try {
        const { data } = await MonitoringPlanSettingService.save(formData);

        if (data.code === 200) {
          this.$message.success('操作成功');
          callback && callback();
        }
      } catch (e) {}
    },

    async remove (ids) {
      const isAll = ids === '*';

      if (isAll) {
        ids = this.cameras.map(item => item.id);
      }

      if (!ids.length) {
        return;
      }

      const fn = async () => {
        try {
          const { data } = await MonitoringPlanSettingService.remove(ids);

          if (data.code === 200) {
            this.$message.success('删除成功');
            this.getTree(this.floorAreaSettingId);
          }
        } catch (e) {}
      };

      if (isAll) {
        this.$confirm('确定删除所有监控?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(fn).catch((e) => {});
      } else {
        fn();
      }
    },

    onDragStart (data, evt) {
      evt.dataTransfer.setData('camera-info', JSON.stringify(data));
    },

    onDrop (camera) {
      const index = this.channelList.findIndex(item => item.id === camera.id);

      if (index > -1) {
        this.save({
          channelId: camera.id,
          channelName: camera.name,
          floorAreaSettingId: this.floorAreaSettingId,
          laboratoryManagerId: this.laboratoryManagerId,
          videoRecorderManagerId: this.videoRecorderManagerId,
          videoRecorderManagerName: this.videoRecorderManagerName,
          x: camera.x,
          y: camera.y
        }, () => {
          this.getTree(this.floorAreaSettingId);
        });
      }
    },

    onRemove (data) {
      this.remove([data.id]);
    },

    move (data) {
      this.save(data);
    }
  }
};
</script>

<style lang="scss" scoped>
.channel-list {
  display: flex;
  flex-wrap: wrap;
  padding: 16px 16px 0;
  border: 1px solid #DCDFE6;
  margin: 0;

  li {
    display: inline-block;
    padding: 6px 12px;
    line-height: 1.4;
    font-size: 14px;
    border: 1px solid #303133;
    cursor: pointer;
    margin-right: 16px;
    margin-bottom: 16px;
  }
}
</style>
