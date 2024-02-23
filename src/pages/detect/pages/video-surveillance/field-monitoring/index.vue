<template>
  <div class="flex flex-col" style="height: 100%; width: 100%;">
    <div v-show="showMonitor" class="shrink-0" style="margin-bottom: 16px;">
      <ProxyButton code="back" @click="handleActions">返回</ProxyButton>
    </div>
    <div class="flex grow">
      <div v-show="showMonitor" class="shrink-0" style="width: 280px; margin-right: 16px;">
        <div class="channel-details-mod">
          <div class="project-details-mod">
            <div>外检项目名称：{{ projectDetails.name }}</div>
            <div>现场负责人：{{ projectDetails.principal }}</div>
            <div>作业地点：{{ projectDetails.place }}</div>
            <div>计划开始时间：{{ projectDetails.planStartDate }}</div>
            <div>计划结束时间：{{ projectDetails.planEndDate }}</div>
            <div>实际开始时间：{{ projectDetails.realStartDate }}</div>
          </div>
          <div class="channel-mod">
            <div style="font-size: 16px; font-weight: bold; margin-bottom: 16px;">监控设备：</div>
            <ul>
              <li :class="{ 'is-disabled': +item.online === 0 }" v-for="item of channelManagerList" :key="item.id" @click="openMonitor(item)">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M15 10l4.553 -2.276a1 1 0 0 1 1.447 .894v6.764a1 1 0 0 1 -1.447 .894l-4.553 -2.276v-4z" /><path d="M3 6m0 2a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2z" /></svg>
                <span style="margin-left: 10px;" :title="item.name">{{ item.name }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div class="grow" style="height: 100%;">
        <div :id="mapId" class="td-map" style="width: 100%; height: 100%;"></div>
      </div>
      <div v-show="!showMonitor" class="shrink-0" style="width: 280px; margin-left: 16px;">
        <div class="project-mod">
          <div style="font-size: 16px; font-weight: bold; margin-bottom: 16px;">外检项目：</div>
          <ul v-if="list.length">
            <li v-for="item of list" :key="item.id" @click="handleClick(item)">
              <span>{{ item.name }}{{ item.channelSize }}</span>
            </li>
          </ul>
          <div v-else style="font-size: 16px;">当前时间暂无外检项目</div>
        </div>
      </div>
    </div>
    <MonitorVideoView ref="MonitorVideoView" @close="onVideoClose" />
  </div>
</template>

<script>
import { FieldMonitoringService } from '@/api/video-surveillance/field-monitoring';
import { fetchMapSDK } from '@/common/js/fetchMapSDK';
import MonitorVideoView from '@/components/monitor-video-view';

const ZoomLevel = 12;

export default {
  name: 'index',

  components: {
    MonitorVideoView
  },

  data () {
    this.defaultCenter = { lng: 113.289381, lat: 23.053098 };

    return {
      mapId: 'map_' + Date.now(),
      showMonitor: false,
      list: [],
      projectDetails: {},
      channelManagerList: [],
      live: true,
      showDialog: false
    };
  },

  mounted () {
    this.getList();

    fetchMapSDK().then(MapUtil => {
      this._MapUtil = MapUtil;

      const map = this._map = new MapUtil.Map(this.mapId);

      this.setCenterAndZoom(this.defaultCenter.lng, this.defaultCenter.lat);

      map.addControl(new MapUtil.Control.Zoom());

      this.addProjectMarker();
    });
  },

  methods: {
    async getList () {
      try {
        const { data } = await FieldMonitoringService.list();

        if (data.code === 200) {
          const { tableList } = data.data;

          this.list = Object.freeze(tableList || []);
          this.addProjectMarker();
        }
      } catch (e) {}
    },

    addProjectMarker () {
      if (!this._map) {
        return;
      }
      this._map.clearOverLays();

      if (this.list.length) {
        const item = this.list[0];

        this.setCenterAndZoom(item.longitude, item.latitude);

        const toggle = (evt, data) => {
          evt.originalEvent && evt.originalEvent.preventDefault();
          this.handleClick(data);
        };

        this.list.forEach(item => {
          if (!item.longitude || !item.latitude) {
            return;
          }
          const marker = new this._MapUtil.Marker(new this._MapUtil.LngLat(item.longitude, item.latitude));
          const label = new this._MapUtil.Label({
            text: item.name,
            position: marker.getLngLat(),
            offset: new this._MapUtil.Point(-80, -65)
          });

          this._map.addOverLay(marker);
          this._map.addOverLay(label);

          marker.addEventListener('dblclick', (evt) => {
            toggle(evt, item);
          });

          label.addEventListener('dblclick', (evt) => {
            toggle(evt, item);
          });
        });
      }
    },

    setCenterAndZoom (longitude, latitude) {
      if (longitude && latitude) {
        this._map.centerAndZoom(new this._MapUtil.LngLat(longitude, latitude), ZoomLevel);
      }
    },

    addMonitorMarker (data) {
      if (!this._map) {
        return;
      }
      this._map.clearOverLays();

      const baseUrl = process.env.NODE_ENV === 'development' ? '' : '/detect';
      const channelManagerList = this.channelManagerList.filter(item => (item.longitude && item.latitude));

      if (channelManagerList.length) {
        const item = channelManagerList[0] || data;

        this.setCenterAndZoom(item.longitude, item.latitude);

        channelManagerList.forEach(item => {
          let url = `${baseUrl}/static/icons/camera_offline.svg`;

          if (+item.online === 1) {
            url = `${baseUrl}/static/icons/camera_online.svg`;
          }

          const icon = new this._MapUtil.Icon({
            iconUrl: url,
            iconSize: new this._MapUtil.Point(36, 36),
            iconAnchor: new this._MapUtil.Point(18, 36)
          });
          const marker = new this._MapUtil.Marker(new this._MapUtil.LngLat(item.longitude, item.latitude), { icon });

          this._map.addOverLay(marker);
          this._map.addOverLay(new this._MapUtil.Label({
            text: item.channelName,
            position: marker.getLngLat(),
            offset: new this._MapUtil.Point(-80, -55)
          }));
        });
      }
    },

    handleClick (data) {
      this.projectDetails = {
        name: data.name,
        principal: data.principal,
        place: data.place,
        planStartDate: data.planStartDate,
        planEndDate: data.planEndDate,
        realStartDate: data.realStartDate
      };
      this.channelManagerList = Object.freeze(data.easycvrChannelList || []);
      this.addMonitorMarker(data);
      this.showMonitor = true;
    },

    handleActions (type, record) {
      if (type === 'back') {
        this.showMonitor = false;
        this.addProjectMarker();
      }
    },

    openMonitor (data) {
      if (+data.online === 0) {
        return this.$message.info('通道已离线，无法播放');
      }

      this.$nextTick(() => {
        this.$refs.MonitorVideoView.open([{
          channelId: data.channelID,
          deviceId: data.parentDeviceID
        }]);
      });
    },

    onDialogClose () {
      //
    },

    onVideoClose () {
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

.channel-details-mod {
  display: flex;
  flex-direction: column;
  height: 100%;

  .project-details-mod {
    flex-shrink: 0;
    margin-bottom: 20px;

    div {
      padding: 4px 0;
      font-size: 14px;
    }
  }
}

.channel-mod {
  flex: 1;
  overflow: auto;

  ul {
    li {
      display: flex;
      align-items: center;
      padding: 8px 0;
      font-size: 14px;
      color: #242424;
      cursor: pointer;

      svg {
        flex-shrink: 0;
      }

      span {
        flex: 1;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      &.is-disabled {
        opacity: 0.5;
      }
    }
  }
}
</style>
