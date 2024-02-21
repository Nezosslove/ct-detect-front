<template>
  <div class="flex flex-col" style="height: 100%; width: 100%;">
    <div class="shrink-0" style="margin-bottom: 16px;">
      <el-form
        ref="search"
        :model="searchForm"
        size="small"
        inline
      >
        <el-form-item class="mb--0" prop="channel">
          <el-select v-model="searchForm.channel" clearable filterable placeholder="通道别名" @change="onChannelChange">
            <el-option
              v-for="type in channelList"
              :label="type.name"
              :value="type.channelId"
              :key="type.channelId"
            />
          </el-select>
        </el-form-item>
        <el-form-item class="mb--0" prop="date">
          <el-date-picker
            v-model="searchForm.date"
            type="date"
            placeholder="定位时间"
            value-format="yyyy-MM-dd"
            clearable
          />
        </el-form-item>
        <el-form-item class="mb--0" prop="time">
          <el-time-picker
            is-range
            v-model="searchForm.time"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            placeholder="选择时间范围"
            value-format="HH:mm:ss"
          />
        </el-form-item>
        <el-form-item class="mb--0">
          <ProxyButton :code="$ActionTypes.SEARCH" @click="search()" />
          <ProxyButton :code="$ActionTypes.RESET" @click="search(true)" />
        </el-form-item>
      </el-form>
    </div>
    <div class="flex grow">
      <div class="grow" style="height: 100%;">
        <div :id="mapId" class="td-map" style="width: 100%; height: 100%;"></div>
      </div>
    </div>
    <MonitorVideoView ref="MonitorVideoView" :showTabs="false" @close="onVideoClose" />
  </div>
</template>

<script>
import { EasyCVRChannelService } from '@/api/video-surveillance/easycvr-channel';
import { fetchMapSDK } from '@/common/js/fetchMapSDK';
import MonitorVideoView from '@/components/monitor-video-view';

const ZoomLevel = 9;

export default {
  name: 'index',

  components: {
    MonitorVideoView
  },

  data () {
    this.defaultCenter = { lng: 113.289381, lat: 23.053098 };
    this.map = {};

    return {
      mapId: 'map_' + Date.now(),
      showMonitor: false,
      projectDetails: {},
      channelManagerList: [],
      live: true,
      showDialog: false,
      searchForm: {
        channel: '',
        date: '',
        // temp
        time: ['00:00:00', '23:59:59']
      },
      channelList: []
    };
  },

  mounted () {
    this.getChannelList();

    fetchMapSDK().then(MapUtil => {
      this._MapUtil = MapUtil;

      const map = this._map = new MapUtil.Map(this.mapId);

      this.setCenterAndZoom(new this._MapUtil.LngLat(this.defaultCenter.lng, this.defaultCenter.lat));

      map.addControl(new MapUtil.Control.Zoom());
    });
  },

  methods: {
    async getChannelList () {
      try {
        const { data } = await EasyCVRChannelService.list({
          pageSize: 2000,
          pageNum: 1,
          name: '',
          parentDeviceID: ''
        });

        if (data.code === 200) {
          const { tableList } = data.data;
          const map = this.map = {};

          // 只显示外业监控=是的通道
          this.channelList = tableList.map(item => {
            map[`${item.parentDeviceID}_${item.channelID}`] = +item.online === 1;

            return {
              channelId: item.channelID,
              name: item.name,
              deviceId: item.parentDeviceID
            };
          });
        }
      } catch (e) {}
    },

    onChannelChange (val) {
      if (!val) {
        this.searchForm.device = '';
      } else {
        const obj = this.channelList.find(item => item.channelId === val);

        if (obj) {
          this.searchForm.device = obj.deviceId;
        }
      }
    },

    openVideoDialog (record) {
      this.$refs.MonitorVideoView.open([{
        channelId: record.deviceID,
        deviceId: record.parentDeviceID,
        startPlayTime: record.createdAt
      }], false);
    },

    search (isReset) {
      if (isReset) {
        this.searchForm.channel = '';
        this.searchForm.device = '';
        this.searchForm.date = '';
        this.searchForm.time = ['00:00:00', '23:59:59'];
        return;
      }
      this.getGPSConfig();
    },

    async getGPSConfig () {
      const { channel, device, date, time } = this.searchForm;

      if (!channel) {
        return this.$message.info('请选择通道');
      }

      if (!date) {
        return this.$message.info('请选择定位时间');
      }

      try {
        const [start = '00:00:00', end = '23:59:59'] = time;
        const { data } = await EasyCVRChannelService.getGPSConfig({
          channel,
          device,
          starttime: date + ' ' + start,
          endtime: date + ' ' + end
        });

        if (data.code === 200) {
          const tableList = data.data.tableList || [];
          const map = this.map;
          let online = false;

          if (tableList.length) {
            online = map[`${tableList[0].deviceID}_${tableList[0].channelID}`] || false;
          }

          this.list = tableList.map(item => {
            item.online = online;
            return item;
          });
          this.addProjectMarker();
        }
      } catch (e) {}
    },

    addProjectMarker () {
      if (!this._map) {
        return;
      }

      this._map.clearOverLays();

      const points = this.list.map(item => {
        return {
          ...item,
          point: new this._MapUtil.LngLat(+item.longitude, +item.latitude)
        };
      });

      // 创建线对象
      var line = new this._MapUtil.Polyline(points.map(item => item.point), {
        color: 'red'
      });

      // 向地图上添加线
      this._map.addOverLay(line);

      if (points.length) {
        this.setCenterAndZoom(points[0].point);

        const infoWin = new this._MapUtil.InfoWindow();

        window._on_map_click_showMonitor = (online, index) => {
          if (!online) {
            return this.$message.info('通道已离线，无法播放');
          }
          this.openVideoDialog(this.list[index]);
        };

        points.forEach((item, index) => {
          const circle = new this._MapUtil.Circle(item.point, 100, {
            color: 'red',
            weight: 3,
            opacity: 1,
            fillColor: '#f5f4ee',
            fillOpacity: 1,
            lineStyle: 'solid'
          });
          // 向地图上添加圆
          this._map.addOverLay(circle);

          circle.addEventListener('click', (evt) => {
            evt.originalEvent && evt.originalEvent.preventDefault();
            infoWin.setContent(`
              <div style="font-size: 14px; line-height: 24px;">
                <div>定位时间：2023-15-10 15:00:25</div>
                <div>经度：${item.longitude}</div>
                <div>纬度：${item.latitude}</div>
                <span style="color: #2849BB; cursor: pointer;" onclick="_on_map_click_showMonitor(${item.online}, ${index})">查看监控</span>
              </div>
            `);
            circle.openInfoWindow(infoWin);
          });
        });
      }
    },

    setCenterAndZoom (point) {
      this._map.centerAndZoom(point, ZoomLevel);
    },

    onVideoClose () {
      //
    },

    onDialogClose () {
      //
    }
  }
};
</script>

<style lang="scss">
.td-map .tdt-label {
  display: inline-block;
  width: 120px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  text-align: center;
  color: #fff !important;
  background-color: #2a81cb !important;
}
</style>

<style scoped lang="scss">
ul {
  padding: 0;
  margin: 0;
}

.project-mod {
  ul {
    & > li {
      padding: 8px 12px;
      font-size: 14px;
      cursor: pointer;

      &:hover {
        color: var(--color-primary);
      }
    }
  }
}
</style>
