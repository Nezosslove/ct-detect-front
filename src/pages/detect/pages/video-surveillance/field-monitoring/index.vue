<template>
  <div class="flex flex-col" style="height: 100%; width: 100%;">
    <div v-show="showMonitor" class="shrink-0" style="margin-bottom: 16px;">
      <ProxyButton code="back" @click="handleActions">返回</ProxyButton>
    </div>
    <div class="flex grow">
      <div class="grow" style="height: 100%;">
        <div :id="mapId" class="td-map" style="width: 100%; height: 100%;"></div>
      </div>
      <div class="shrink-0" style="width: 280px; margin-left: 16px;">
        <div v-if="showMonitor" class="channel-details-mod">
          <div class="project-details-mod">
            <div>外检项目名称：{{ projectDetails.name }}</div>
            <div>现场负责人：{{ projectDetails.principal }}</div>
            <div>作业地点：{{ projectDetails.place }}</div>
            <div>计划开始时间：{{ projectDetails.planStartDate }}</div>
            <div>计划结束时间：{{ projectDetails.planEndDate }}</div>
            <div>实际开始时间：{{ projectDetails.realStartDate }}</div>
          </div>
          <div class="channel-mod">
            <ul>
              <li v-for="item of channelManagerList" :key="item.id">
                <header><span :class="{ 'channel-online-flag': 1, 'is-active': +item.isOnline === 1 }"></span>{{ item.channelName }}</header>
                <div>
                  <ProxyButton v-if="+item.isOnline === 1" code="live" @click="action => handleActions(action, item)">直播</ProxyButton>
                  <ProxyButton code="playback" @click="action => handleActions(action, item)">回放</ProxyButton>
                </div>
              </li>
            </ul>
          </div>
        </div>
        <div v-else class="project-mod">
          <ul>
            <li v-for="item of list" :key="item.id" @click="handleClick(item)">
              <span>{{ item.name }}{{ item.channelSize }}</span>
            </li>
          </ul>
        </div>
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
import { FieldMonitoringService } from '@/api/video-surveillance/field-monitoring';
import { fetchMapSDK } from '@/common/js/fetchMapSDK';
import Player from '@/components/player';

const ZoomLevel = 17;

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

    addMonitorMarker () {
      if (!this._map) {
        return;
      }
      this._map.clearOverLays();

      const baseUrl = process.env.NODE_ENV === 'development' ? '' : '/detect';

      if (this.channelManagerList.length) {
        const item = this.channelManagerList[0];

        this.setCenterAndZoom(item.longitude, item.latitude);

        this.channelManagerList.forEach(item => {
          if (!item.longitude || !item.latitude) {
            return;
          }

          let url = `${baseUrl}/static/icons/camera_offline.svg`;

          if (+item.isOnline === 1) {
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
      this.channelManagerList = Object.freeze(data.channelManagerList || []);
      this.addMonitorMarker();
      this.showMonitor = true;
    },

    handleActions (type, record) {
      if (type === 'back') {
        this.showMonitor = false;
        this.addProjectMarker();
        return;
      }

      this.live = type === 'live';
      this.showDialog = true;

      this.$nextTick(() => {
        this.$refs.iPlayer.play([{
          title: `${record.videoName} ${record.channelName}`,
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
      font-size: 14px;
      margin-bottom: 16px;

      header {
        display: flex;
        align-items: center;
        padding: 12px 0;

        .channel-online-flag {
          display: inline-block;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background-color: #dddddd;
          margin-right: 8px;

          &.is-active {
            background-color: #1C7C0F;
          }
        }
      }
    }
  }
}
</style>
