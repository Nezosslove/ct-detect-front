import { CameraManagementService } from '@/api/video-surveillance/camera-management';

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
          prop: 'laboratoryManagerName',
          label: '场所名称',
          minWidth: 160
        },
        {
          prop: 'name',
          label: '录像机名称',
          minWidth: 160
        },
        {
          prop: 'ip',
          label: 'IP地址',
          minWidth: 160
        },
        {
          prop: 'port',
          label: 'HTTP端口',
          minWidth: 160
        },
        {
          prop: 'devicePort',
          label: 'TCP端口',
          minWidth: 160
        },
        {
          prop: 'rtspPort',
          label: 'RTSP端口',
          minWidth: 160
        },
        {
          prop: '_codeStream',
          label: '码流',
          minWidth: 160
        },
        {
          prop: 'brandModel',
          label: '品牌',
          minWidth: 160
        },
        {
          prop: 'modelNumber',
          label: '型号',
          minWidth: 160
        },
        {
          prop: 'equipmentSerialNumber',
          label: '设备序列号',
          minWidth: 160
        },
        {
          prop: 'buyDate',
          label: '购买日期',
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
      brandModelList: [],
      searchForm: {
        laboratoryManagerName: '',
        name: '',
        ip: '',
        brandModel: '',
        modelNumber: ''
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
        case 'channelManager':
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

      try {
        const { data } = await CameraManagementService.list({
          pageSize,
          pageNum,
          sort: sortColumn || 'createDate',
          direction: sortOrder || 'desc',
          ...this.searchForm
        });

        if (data.code === 200) {
          const { operateBtn, codeStreamList, brandModelList, tableList } = data.data;
          const map = (codeStreamList || []).reduce((total, curr) => {
            total[curr.displayValue] = curr.displayName;
            return total;
          }, Object.create(null));

          this.brandModelList = brandModelList || [];

          tableList.forEach(item => {
            item._codeStream = map[item.codeStream] || map[item.codeStream];
          });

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
        const { data } = await CameraManagementService.remove(selection);

        if (data.code === 200) {
          this.$message.success('删除成功!');
          this.selection = [];
          this.init();
        } else {
          this.$message.error(data.msg);
        }
      }).catch((e) => {});
    }
  }
};
