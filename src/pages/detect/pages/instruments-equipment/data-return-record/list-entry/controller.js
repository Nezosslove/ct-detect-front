// import { MonitoringEquipmentService } from '@/api/video-surveillance/monitoring-equipment-management';
import api from '@/api/instruments-equipment/data-return-record/index.js';
import { downloadFile } from '@/common/js/utils.js';
import UploadAPI from '@/api/upload';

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
          prop: 'instrumentCode',
          label: '设备编号',
          minWidth: 160
        },
        {
          prop: 'instrumentName',
          label: '设备名称',
          minWidth: 160
        },
        {
          prop: 'brandModel',
          label: '品牌型号',
          minWidth: 160
        },
        {
          prop: 'deptName',
          label: '所属机构',
          minWidth: 160
        },
        {
          prop: 'fileName',
          label: '数据文件',
          minWidth: 160
        },
        {
          prop: 'testType',
          label: '试验类型',
          minWidth: 160
        },
        {
          prop: 'testDate',
          label: '试验时间',
          minWidth: 180
        },
        {
          prop: 'actions',
          label: '操作',
          align: 'right',
          fixed: 'right',
          width: 160,
          useSlot: true
        }
      ]),
      actionButtons: [],
      record: {},
      searchForm: {
        instrumentCode: '',
        deptName: '',
        startDate: '',
        endDate: ''
      },
      selection: [],
      showDialog: false,
      videoURL: ''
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
        case $ActionTypes.REMOVE:
          this.doRemove(this.selection);
          break;
        case $ActionTypes.SEARCH:
          this.doSearch();
          break;
        case $ActionTypes.RESET:
          this.doReset();
          break;
        case $ActionTypes.DOWNLOAD:
          this.getFileDownload(record);
          break;
        case 'broadcast':
          this.$emit('dispatch', { action, record });
          break;
        case 'playback':
          this.$emit('dispatch', { action, record });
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

      const { startDate, endDate, ...other } = this.searchForm;
      try {
        const { data } = await api.listJson({
          pageSize,
          pageNum,
          sort: sortColumn || 'testDate',
          direction: sortOrder || 'desc',
          startDate: startDate || '',
          endDate: endDate || '',
          ...other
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
        const { data } = await api.remove(selection);

        if (data.code === 200) {
          this.$message.success('删除成功!');
          this.selection = [];
          this.init();
        } else {
          this.$message.error(data.msg);
        }
      }).catch((e) => {});
    },

    getFileDownload ({ sessionId }) {
      sessionId && UploadAPI.findBySessionId({ sessionId }).then(({ data }) => {
        if (data.code === 200) {
          const item = (data.data || [])[0];

          if (item) {
            UploadAPI.getPreviewUrl({ attachmentId: item.id }).then(({ data }) => {
              if (data.code === this.$constant.responseCode.OK) {
                console.log('data.data.item', data.data.item);
                downloadFile(data.data.item);
                // const iosDownloadLink = data.data.url;
                // window.location.href = iosDownloadLink;
              }
            });
          }
        }
      });
    },

    onDialogClose () {
      this.importResult = null;
    },

    async getVideo (id) {
      try {
        const { data } = await api.playback({ id });

        if (data.code === 200) {
          this.videoURL = data.data.entity;
        } else {
          this.$message.error(data.msg);
        }
      } catch (e) {}
    },

    openVideoDialog (record) {
      this.showDialog = true;

      this.getVideo(record.id);
    }
  }
};
