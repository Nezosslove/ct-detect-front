<template>
  <div class="flex" style="height: 100%;">
    <div class="grow" style="height: 100%;">
      <div :id="mapId" style="width: 100%; height: 100%;"></div>
    </div>
    <div class="shrink-0" style="width: 240px;"></div>
  </div>
</template>

<script>
import { FieldMonitoringService } from '@/api/video-surveillance/field-monitoring';
import { fetchMapSDK } from '@/common/js/fetchMapSDK';

export default {
  name: 'index',

  data () {
    this.defaultCenter = { lng: 113.289381, lat: 23.053098 };

    return {
      mapId: 'map_' + Date.now()
    };
  },

  mounted () {
    fetchMapSDK().then(MapUtil => {
      const map = this._map = new MapUtil.Map(this.mapId);

      map.centerAndZoom(new MapUtil.LngLat(this.defaultCenter.lng, this.defaultCenter.lat), 10);
    });

    this.getList();
  },

  methods: {
    async getList () {
      try {
        const { data } = await FieldMonitoringService.list();

        if (data.code === 200) {
          const { tableList } = data.data;

          this.list = tableList || [];
          console.log(data.data);
        }
      } catch (e) {}
    }
  }
};
</script>

<style scoped lang="scss">

</style>
