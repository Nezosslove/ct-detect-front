import * as echarts from 'echarts';
import { LaboratoryInformationService } from '@/api/place-management/laboratory-information-management';
import geoAtlas from '@public/geoAtlas.json';

export default {
  data () {
    return {
      columns: Object.freeze([
        {
          type: 'selection',
          fixed: 'left'
        },
        {
          label: '序号',
          type: 'index'
        },
        {
          prop: 'deptName',
          label: '场所名称',
          minWidth: 160
        },
        {
          prop: 'type',
          label: '场所类型',
          minWidth: 160
        },
        {
          prop: 'location',
          label: '所在地',
          minWidth: 160
        },
        // {
        //   prop: 'certifiedPersonNum',
        //   label: '持证人员数',
        //   minWidth: 160
        // },
        // {
        //   prop: 'areaCovered',
        //   label: '占地面积（m²）',
        //   minWidth: 160
        // },
        // {
        //   prop: 'authorizationNum',
        //   label: '授权参数数量',
        //   minWidth: 160
        // },
        {
          prop: 'principal',
          label: '负责人',
          minWidth: 160
        },
        {
          prop: 'contact',
          label: '联系方式',
          minWidth: 160
        },
        {
          prop: 'createBy',
          label: '创建人',
          minWidth: 160
        },
        {
          prop: 'createDate',
          label: '创建时间',
          minWidth: 180,
          sortable: true
        },
        {
          prop: 'updateBy',
          label: '更新人',
          minWidth: 160
        },
        {
          prop: 'updateDate',
          label: '更新时间',
          minWidth: 180,
          sortable: true
        },
        {
          prop: 'actions',
          label: '操作',
          align: 'right',
          fixed: 'right',
          width: 200,
          useSlot: true
        }
      ]),
      actionButtons: [],
      record: {},
      searchForm: {
        location: '',
        deptName: '',
        type: ''
      },
      selection: [],
      showDialog: false,
      dialogTitle: ''
    };
  },
  computed: {
    hasSelection ({ selection }) {
      return selection.length === 0;
    }
  },
  mounted () {
    this.init();
  },
  beforeDestroy () {
    if (this.echartsInstance) {
      this.echartsInstance.dispose();
    }
  },
  methods: {
    init () {
      this.$refs.proxyTable.fetch({ currentPage: 1 });
    },

    handleActions (action, record) {
      const { $ActionTypes } = this;

      switch (action) {
        case $ActionTypes.ADD:
          this.$emit('dispatch', { action, record });
          break;
        case $ActionTypes.SHOW:
          this.$emit('dispatch', { action, record });
          break;
        case $ActionTypes.EDIT:
          this.$emit('dispatch', { action, record });
          break;
        case $ActionTypes.REMOVE:
          this.doRemove(this.selection);
          break;
        case $ActionTypes.SEARCH:
          this.doSearch();
          break;
        case $ActionTypes.RESET:
          this.doReset();
          break;
        case 'mapPoint':
          this.openMapPointDialog(record);
          break;
      }
    },

    async fetchData (query = {}, resolve) {
      const {
        currentPage: pageNum,
        pageSize,
        sortColumn = 'createDate',
        sortOrder = 'desc'
      } = query;

      try {
        const { data } = await LaboratoryInformationService.list({
          pageSize,
          pageNum,
          sort: sortColumn || 'createDate',
          direction: sortOrder || 'desc',
          ...this.searchForm
        });

        if (data.code === 200) {
          const { operateBtn, tableList } = data.data;

          this.actionButtons = Object.freeze(operateBtn || []);
          resolve({ data: Object.freeze(tableList), total: data.total });
        }
      } catch (e) {}
    },

    onSelectionChange (val) {
      this.selection = val.map(item => item.id);
    },

    doQuery () {
      this.init();
    },

    doSearch () {
      this.doQuery();
    },

    doReset () {
      this.$refs.search.resetFields();
      this.doQuery();
    },

    doRemove (selection) {
      this.$confirm('此操作将永久删除被选中的数据, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        const { data } = await LaboratoryInformationService.remove(selection);

        if (data.code === 200) {
          this.$message.success('删除成功!');
          this.selection = [];
          this.init();
        } else {
          this.$message.error(data.msg);
        }
      }).catch((e) => {});
    },

    onDialogClose () {
      this.importResult = null;
    },

    async openMapPointDialog (record) {
      this.showDialog = true;

      await this.getEntity(record);

      this.isMarked = false;

      this.$nextTick(() => {
        this.initEcharts();
      });
    },

    async getEntity ({ id }) {
      try {
        const { data } = await LaboratoryInformationService.edit({ id });

        if (data.code === 200) {
          const { entity } = data.data;

          this.formData = entity;
        }
      } catch (e) {}
    },

    async saveMapPoint (point) {
      if (!this.formData) {
        return;
      }

      this.formData.mapPoint = point.join(',');

      await LaboratoryInformationService.save(this.formData);
    },

    removeMapPoint () {
      if (this.echartsInstance) {
        this.echartsInstance.setMapPoint([]);
        this.saveMapPoint([]);
      }
    },

    initEcharts () {
      if (this.echartsInstance) {
        this.echartsInstance.dispose();
      }

      const echartsInstance = this.echartsInstance = echarts.init(this.$refs.mapPointContainer);
      const options = {
        geo: {
          type: 'map',
          map: 'gd',
          roam: true,
          label: {
            show: true
          },
          itemStyle: {
            color: '#478ff7',
            borderColor: '#51d1ff'
          },
          emphasis: {
            itemStyle: {
              color: '#51d1ff'
            }
          }
        },
        series: [
          {
            type: 'scatter',
            coordinateSystem: 'geo',
            symbol: 'path://M504.4224 929.07519999c-6.69696-2.72384-10.79296-7.3728-12.55424-14.27456-0.88064-3.42016-1.024-31.06816-1.024-221.7984 0-216.12544 0-217.84576-1.37216-219.07456-0.88064-0.8192-4.44416-1.69984-11.0592-2.80576-36.2496-6.08256-70.18496-21.64736-98.16064-45.19936-7.9872-6.69696-21.97504-21.03296-28.2624-28.81536C331.776 371.85535999 317.99296 342.07743999 311.296 309.45279999c-4.7104-22.9376-5.05856-50.5856-0.96256-74.48576 10.0352-58.10176 45.40416-109.62944 96.19456-140.0832C429.52704 81.10079999 454.30784 72.29439999 482.65216 67.91167999c13.25056-1.98656 42.1888-2.19136 54.94784-0.26624 45.52704 6.69696 83.5584 25.04704 115.15904 55.56224 76.1856 73.66656 83.5584 192.1024 16.9984 274.90304-5.59104 7.02464-19.92704 21.504-27.38176 27.79136-28.4672 23.9616-63.54944 39.87456-99.67616 45.32224-5.67296 0.88064-8.25344 1.57696-9.35936 2.51904l-1.57696 1.37216-0.14336 219.5456-0.2048 219.5456-1.78176 3.82976c-3.4816 7.43424-9.56416 11.53024-17.67424 12.02176-3.21536 0.14336-5.3248-0.14336-7.5776-1.024zM417.64864 250.16319999c13.312-4.7104 23.49056-14.9504 28.2624-28.4672 1.37216-3.82976 1.57696-5.7344 1.57696-14.336s-0.2048-10.50624-1.57696-14.336c-4.77184-13.5168-15.29856-24.02304-28.81536-28.81536-3.82976-1.37216-5.7344-1.57696-14.336-1.57696s-10.50624 0.2048-14.336 1.57696c-13.5168 4.77184-24.1664 15.50336-28.73344 28.81536-2.048 6.08256-2.60096 18.2272-1.024 24.84224 3.072 12.96384 11.93984 24.1664 23.90016 30.04416 7.3728 3.62496 11.6736 4.5056 21.56544 4.23936 7.10656-0.14336 9.35936-0.47104 13.5168-1.98656z',
            symbolSize: 28,
            symbolKeepAspect: true,
            symbolOffset: [0, -14],
            itemStyle: {
              color: 'red'
            },
            data: []
          }
        ]
      };

      echartsInstance.setMapPoint = point => {
        const options = echartsInstance.getOption();

        this.isMarked = point.length > 0;

        options.series[0].data = [
          {
            name: 'point',
            value: point
          }
        ];
        echartsInstance.setOption(options);
      };

      echarts.registerMap('gd', geoAtlas);

      echartsInstance.setOption(options);

      echartsInstance.on('click', (evt) => {
        const latLng = echartsInstance.convertFromPixel('geo', [evt.event.offsetX, evt.event.offsetY]);

        if (latLng && !this.isMarked) {
          echartsInstance.setMapPoint(latLng);
          this.saveMapPoint(latLng);
        }
      });

      if (this.formData && this.formData.mapPoint) {
        echartsInstance.setMapPoint(this.formData.mapPoint.split(',').map(v => Number(v)));
      }
    }
  }
};
