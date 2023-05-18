<template>
  <div class="flex">
    <div class="shrink-0" style="width: 240px;">
      <ProxyTree
        ref="proxyTree"
        :setting="setting"
        :dataSource="dataSource"
        transform
        @click="onNodeClick"
        @register="onRegister"
      />
    </div>
    <div class="grow">
      <MonitoringPlanScene
        editable
        imageURL="https://prd-opba.oss-cn-beijing.aliyuncs.com/sjj/1521025617709ja9m8yew5gmw3um.png?x-oss-process=image/resize,w_1780,limit_0"
        @drop="onDrop"
        @remove="onRemove"
      />
    </div>
    <div class="shrink-0" style="width: 240px; margin-left: 16px;">
      <p>请选择监控并拖到平面图的正确位置</p>
      <div>
        <el-select v-model="cameraId" size="small" placeholder="请选择录像机选择" style="width: 100%;">
          <el-option
            v-for="item of cameraTypeList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </div>
      <ul class="channel-list">
        <li
          v-for="item of channelList"
          :key="item.id"
          draggable="true"
          @dragstart.stop="evt => onDragStart(item, evt)"
        >{{ item.name }}</li>
      </ul>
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
    const data = [
      { id: 1, name: '材料室门口' },
      { id: 2, name: '水泥一室' },
      { id: 3, name: '水泥二室' }
    ];

    this.channelListCopy = [...data];

    return {
      dataSource: [],
      setting: {},
      cameraId: '',
      cameraTypeList: [],
      channelList: [...data]
    };
  },
  mounted () {
    this.getTree();
  },
  methods: {
    async getTree () {
      try {
        const { data } = await MonitoringPlanSettingService.getTree();

        if (data.code === 200) {
          this.dataSource = Object.freeze(data.data.list || []);
        }
      } catch (e) {}
    },

    async getVideoRecorderManager (deptId) {
      try {
        const { data } = await MonitoringPlanSettingService.getVideoRecorderManager({ deptId });

        if (data.code === 200) {
          //
        }
      } catch (e) {}
    },

    async getCameraChannelListSet (floorAreaSettingId) {
      try {
        const { data } = await MonitoringPlanSettingService.getCameraChannelListSet({ floorAreaSettingId });

        if (data.code === 200) {
          //
        }
      } catch (e) {}
    },

    onNodeClick (e, treeId, treeNode) {
      if (treeNode.type === 'FloorAreaSetting') {
        const parent = treeNode.getParentNode();

        this.getCameraChannelListSet(treeNode.id);
        parent && this.getVideoRecorderManager(parent.sourceId);
      }
      console.log(treeNode);
    },

    onRegister () {},

    onDragStart (data, evt) {
      this.currentCamera = data;
      evt.dataTransfer.setData('camera-info', JSON.stringify(data));
    },

    onDrop () {
      const cameraId = this.currentCamera.id;
      const index = this.channelList.findIndex(item => item.id === cameraId);

      if (index > -1) {
        this.channelList.splice(index, 1);
      }
    },

    onRemove (data) {
      if (this.channelListCopy.some(item => item.id === data.id)) {
        const idx = this.channelList.map(item => item.id).concat([data.id]);
        this.channelList = this.channelListCopy.filter(item => idx.includes(item.id));
      }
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

  li {
    display: inline-block;
    padding: 8px 12px;
    font-size: 14px;
    border: 1px solid #303133;
    cursor: pointer;
    margin-right: 16px;
    margin-bottom: 16px;
  }
}
</style>
