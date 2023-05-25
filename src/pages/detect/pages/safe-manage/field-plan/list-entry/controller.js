// import { MonitoringEquipmentService } from '@/api/video-surveillance/monitoring-equipment-management';
import api from '@/api/safe_manage/field_plan/index.js';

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
          prop: 'name',
          label: '外检项目名称',
          minWidth: 160
        },
        {
          prop: 'deptName',
          label: '所属机构',
          minWidth: 160
        },
        {
          prop: 'principal',
          label: '现场负责人',
          minWidth: 160
        },
        {
          prop: 'place',
          label: '作业地点',
          minWidth: 160
        },
        {
          prop: 'planStartDate',
          label: '计划时间',
          minWidth: 200,
          useSlot: true
        },
        {
          prop: 'realStartDate',
          label: '实际时间',
          minWidth: 200,
          useSlot: true
        },
        {
          prop: 'channelName',
          label: '使用的监控',
          minWidth: 180
        },
        {
          prop: 'createBy',
          label: '创建人',
          minWidth: 150
        },
        {
          prop: 'createDate',
          label: '创建时间',
          minWidth: 160,
          sortable: true
        },
        {
          prop: 'updateBy',
          label: '更新人',
          minWidth: 150
        },
        {
          prop: 'updateDate',
          label: '更新时间',
          minWidth: 160,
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
        deptName: '',
        channelName: '',
        createBy: ''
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
        case 'showVideo':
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
        const { data } = await api.listPage({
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

    onDialogClose () {
      this.importResult = null;
    },

    async getVideo (id) {
      try {
        const { data } = await api.showVideo({ id });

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
