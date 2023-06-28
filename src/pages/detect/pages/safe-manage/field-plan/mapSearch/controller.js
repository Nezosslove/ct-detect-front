// import api from '@/api/safe_manage/field_plan/index.js';
import { fetchMapSDK, useMapUtil, mapLocalSearch } from '@/common/js/fetchMapSDK.js';
// import { validateRequired } from '@/common/js/shared';
export default {
  data () {
    this.defaultCenter = { lng: 113.289381, lat: 23.053098 };
    return {
      formData: {
        address: ''
      }
    };
  },
  computed: {
    rules () {
      return {
        address: [
          // validateRequired(['change', 'blur'])
        ]
      };
    }
  },
  async mounted () {
    await fetchMapSDK().then(MapUtil => {
      // const _self = this;
      const map = this._map = new MapUtil.Map('mapContainer');

      const util = this._mapUtil = useMapUtil(MapUtil, map, {});

      // 中心点渲染
      util.setCenterAndZoom(this.defaultCenter);

      // 创建缩放平移控件对象
      const control = new MapUtil.Control.Zoom();
      // 添加缩放平移控件
      map.addControl(control);

      // 搜索定位
      const mapLocal = this._mapLocal = mapLocalSearch(MapUtil, map, { suggestsDivId: 'suggestsDiv' });

      // 地图添加点击事件
      map.addEventListener('click', (e) => {
        mapLocal.MapClick(e);
        setTimeout(() => {
          const item = mapLocal.selected.poi;
          this.formData.address = item.name;
          this.formData.latitude = item.lat;
          this.formData.longitude = item.lng;
        }, 400);
      });

      document.getElementById('suggestsDiv').addEventListener('click', () => {
        setTimeout(() => {
          const item = mapLocal.selected.poi;
          this.formData.address = item.name;
          this._mapUtil.setCenterAndZoom({ lng: item.lng, lat: item.lat }, 15);
        }, 200);
      });
    });
  },
  methods: {
    initData (item) {
      this.formData = item;
    },

    validate (callback) {
      this.$refs.mapForm.validate(valid => {
        if (valid) {
          const { formData } = this;

          // eslint-disable-next-line standard/no-callback-literal
          callback && callback(formData);
        }
      });
    },

    handleLocalSearch () {
      this._mapLocal.localSearch.search(this.formData.address, 7);
    }
  }
};
