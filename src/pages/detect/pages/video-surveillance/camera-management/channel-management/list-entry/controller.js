import { ChannelManagementService } from '@/api/video-surveillance/camera-management/channel';

export default {
  props: {
    videoRecorderManagerId: String,
    videoRecorderManagerName: String
  },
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
          prop: 'channelCode',
          label: '通道号',
          minWidth: 160
        },
        {
          prop: 'channelName',
          label: '通道名称',
          minWidth: 160
        },
        {
          prop: 'instrumentName',
          label: '监控对象',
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
        name: '',
        code: '',
        deptName: '',
        location: ''
      },
      selection: [],
      showDialog: false,
      live: false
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
        case 'broadcast':
          this.live = true;
          this.openVideoDialog(record);
          break;
        case 'playback':
          this.live = false;
          this.openVideoDialog(record);
          break;
      }
    },

    async fetchData (query = {}, resolve) {
      const {
        currentPage: pageNum,
        pageSize,
        sortColumn,
        sortOrder
      } = query;

      try {
        const { data } = await ChannelManagementService.list({
          pageSize,
          pageNum,
          sort: sortColumn || 'channelCode',
          direction: sortOrder || 'asc',
          videoRecorderManagerId: this.videoRecorderManagerId,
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
        const { data } = await ChannelManagementService.remove(selection);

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

    async getVideo (id) {
      try {
        const { data } = await ChannelManagementService.showVideo({ id });

        if (data.code === 200) {
          this.videoURL = data.data.entity;
        } else {
          this.$message.error(data.msg);
        }
      } catch (e) {}
    },

    openVideoDialog (record) {
      this.showDialog = true;

      this.$nextTick(() => {
        this.$refs.iPlayer.play([{
          title: `${this.videoRecorderManagerName} ${record.channelName}`,
          szIP: record.ipAddress,
          iPort: record.port,
          szUserName: record.userName,
          szPassword: record.password,
          iStreamType: record.codeStream,
          iChannelID: record.channelCode,
          iChannelName: record.channelName,
          bZeroChannel: record.zeroChannel || false,
          iRtspPort: record.rtspPort,
          iDevicePort: record.devicePort
        }]);
      });
    }
  }
};
