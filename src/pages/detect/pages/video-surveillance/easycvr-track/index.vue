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
            type="daterange"
            range-separator="至"
            start-placeholder="定位时间"
            end-placeholder="定位时间"
            value-format="yyyy-MM-dd"
            clearable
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
    <ct-dialog
      :title="`${live ? '直播' : '回放'}`"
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
import { EasyCVRChannelService } from '@/api/video-surveillance/easycvr-channel';
import { fetchMapSDK } from '@/common/js/fetchMapSDK';
import Player from '@/components/player';

const ZoomLevel = 9;

export default {
  name: 'index',

  components: {
    Player
  },

  data () {
    this.defaultCenter = { lng: 113.289381, lat: 23.053098 };

    return {
      mapId: 'map_' + Date.now(),
      showMonitor: false,
      projectDetails: {},
      channelManagerList: [],
      live: true,
      showDialog: false,
      searchForm: {
        date: []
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

          // 只显示外业监控=是的通道
          this.channelList = tableList.map(item => {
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

    search (isReset) {
      if (isReset) {
        this.searchForm.channel = '';
        this.searchForm.device = '';
        this.searchForm.date = [];
      }
      this.getGPSConfig();
    },

    async getGPSConfig () {
      const { channel, device, date } = this.searchForm;

      if (!channel) {
        return this.$message.info('请选择通道');
      }

      try {
        const { data } = await EasyCVRChannelService.getGPSConfig({
          channel,
          device,
          starttime: date[0] || '',
          endtime: date[1] || ''
        });

        if (data.code === 200) {
          this.list = data.data.tableList || [];
          this.addProjectMarker();
        }
      } catch (e) {}
    },

    addProjectMarker () {
      if (!this._map) {
        return;
      }

      this._map.clearOverLays();

      // this.list = [
      //   { longitude: 116.41136, latitude: 39.97569, time: '', online: 1 },
      //   { longitude: 116.411794, latitude: 39.9068, time: '', online: 1 },
      //   { longitude: 116.32969, latitude: 39.92940, time: '', online: 1 },
      //   { longitude: 116.385438, latitude: 39.90610, time: '', online: 0 }
      // ];

      const points = this.list.map(item => {
        return {
          ...item,
          point: new this._MapUtil.LngLat(+item.longitude, +item.gpsLatitude)
        };
      });

      console.log(points);

      // 创建线对象
      var line = new this._MapUtil.Polyline(points.map(item => item.point), {
        color: 'red'
      });

      // 向地图上添加线
      this._map.addOverLay(line);

      if (points.length) {
        this.setCenterAndZoom(points[0].point);

        const infoWin = new this._MapUtil.InfoWindow();

        window._on_map_click_showMonitor = (online, id) => {
          if (+online === 0) {
            return this.$message.info('通道已离线，无法播放');
          }
          console.log(id);
        };

        points.forEach(item => {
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
                <span style="color: #2849BB; cursor: pointer;" onclick="_on_map_click_showMonitor(${item.online}, ${item.id})">查看监控</span>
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
