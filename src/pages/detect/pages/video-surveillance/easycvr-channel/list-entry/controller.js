import { EasyCVRChannelService } from '@/api/video-surveillance/easycvr-channel';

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
          prop: 'parentDeviceID',
          label: '设备ID',
          minWidth: 100
        },
        {
          prop: 'parentDeviceName',
          label: '设备名称',
          minWidth: 160
        },
        {
          prop: 'channelID',
          label: '通道号',
          minWidth: 100
        },
        {
          prop: 'name',
          label: '通道名称',
          minWidth: 160
        },
        {
          prop: '_online',
          label: '通道状态',
          minWidth: 100
        },
        {
          prop: 'snapUrl',
          label: '快照',
          minWidth: 100,
          useSlot: true
        },
        {
          prop: 'longLat',
          label: '经纬度',
          minWidth: 130
        },
        {
          prop: 'createBy',
          label: '获取人',
          minWidth: 130
        },
        {
          prop: 'createDate',
          label: '获取时间',
          minWidth: 180
        },
        {
          prop: 'isField',
          label: '是否外业监控',
          minWidth: 160
        },
        {
          prop: 'monitorObject',
          label: '监控对象',
          minWidth: 180
        },
        {
          prop: 'exitBy',
          label: '编辑人',
          minWidth: 130
        },
        {
          prop: 'exitDate',
          label: '编辑时间',
          minWidth: 180
        },
        {
          prop: 'actions',
          label: '操作',
          align: 'right',
          fixed: 'right',
          width: 140,
          useSlot: true
        }
      ]),
      actionButtons: [],
      record: {},
      searchForm: {
        name: '',
        parentDeviceID: [],
        online: ''
      },
      devicesList: [],
      onlineList: [],
      selection: [],
      showDialog: false,
      file: null,
      fileValue: '',
      importResult: null,
      dialogTitle: ''
    };
  },
  computed: {
    hasSelection ({ selection }) {
      return selection.length === 0;
    }
  },
  mounted () {
    this.getChannelConfig();
  },
  beforeDestroy () {
    clearInterval(this.channelConfigTimer);
  },
  methods: {
    init () {
      this.$refs.proxyTable.fetch({ currentPage: 1 });
    },
    handleActions (action, record) {
      const { $ActionTypes } = this;

      switch (action) {
        case 'channelsconfig':
          this.getChannelConfig();
          break;
        case $ActionTypes.SHOW:
          if (+record.online === 0) {
            return this.$message.info('通道已离线，无法播放');
          }
          this.openVideoDialog(record);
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
      }
    },

    async fetchData (query = {}, resolve) {
      const {
        currentPage: pageNum,
        pageSize,
        sortColumn = 'createDate',
        sortOrder = 'desc'
      } = query;

      this.sortColumn = sortColumn;
      this.sortOrder = sortOrder;

      try {
        const { data } = await EasyCVRChannelService.list({
          pageSize,
          pageNum,
          sort: sortColumn,
          direction: sortOrder,
          ...this.searchForm,
          parentDeviceID: (this.searchForm.parentDeviceID || []).join(',')
        });

        if (data.code === 200) {
          const { operateBtn, devicesList, onlineList, isFieldList, tableList } = data.data;
          const obj = {};
          const obj2 = {};

          ;(onlineList || []).forEach(item => {
            obj[item.displayValue] = item.displayName;
          });

          ;(isFieldList || []).forEach(item => {
            obj2[item.displayValue] = item.displayName;
          });

          tableList.forEach(item => {
            item._online = obj[item.online] || item.online;
            item.isField = obj2[item.isField] || item.isField;
            item.longLat = `(${item.longitude}, ${item.latitude})`;
          });

          this.actionButtons = Object.freeze(operateBtn || []);
          this.devicesList = Object.freeze(devicesList || []);
          this.onlineList = Object.freeze(onlineList || []);
          resolve({ data: Object.freeze(tableList), total: data.total });
        }
      } catch (e) {}
    },

    openVideoDialog (record) {
      this.$refs.MonitorVideoView.open([{
        channelId: record.channelID,
        deviceId: record.parentDeviceID
      }]);
    },

    onVideoClose () {
      this.init();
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
    async getChannelConfig () {
      try {
        const { data } = await EasyCVRChannelService.getChannelConfig();

        if (data.code === 200) {
          this.$message.success('操作成功');

          this.channelConfigTimer = setInterval(() => {
            this.getChannelConfig();
          }, 1000 * 60 * 10);
        }
      } catch (e) {} finally {
        this.init();
      }
    },
    doRemove (selection) {
      this.$confirm('此操作将永久删除被选中的数据, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        const { data } = await EasyCVRChannelService.remove(selection);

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
    }
  }
};
