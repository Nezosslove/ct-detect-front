import api from '@/api/test-and-detection/bridge-inspection-report-management';
import uploadAPI from '@/api/upload';
import { downloadByURL } from '@/common/js/utils';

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
          label: '报告名称',
          minWidth: 160,
          sortable: true
        },
        {
          prop: 'projectName',
          label: '项目名称',
          minWidth: 160
        },
        {
          prop: 'status',
          label: '报告生成状态',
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
          width: 220,
          useSlot: true
        }
      ]),
      actionButtons: [],
      record: {},
      statusList: [],
      searchForm: {
        name: '',
        projectName: '',
        status: []
      },
      selection: []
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
        case 'downLoad':
          this.doExport(record);
          break;
        case 'generate':
          this.genReport(record);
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

      try {
        const { data } = await api.listJson({
          pageSize,
          pageNum,
          sort: sortOrder ? sortColumn : 'createDate',
          direction: sortOrder || 'desc',
          ...this.searchForm,
          status: this.searchForm.status.join(',')
        });

        if (data.code === 200) {
          const { operateBtn, tableList, statusList } = data.data;

          this.actionButtons = Object.freeze(operateBtn || []);
          this.statusList = Object.freeze(statusList || []);
          resolve({ data: Object.freeze(tableList), total: data.total });
        }
      } catch (e) {}
    },
    onSelectionChange (val) {
      this.selection = val.map(item => item.id);
    },
    async genReport (record) {
      this.$confirm('确定重新生成, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          const { data } = await api.export({
            id: record.id
          });

          console.log(data);

          if (data.code === 200) {
            clearTimeout(this._timer);
            this._timer = setTimeout(() => {
              this.$refs.proxyTable.fetch();
            }, 3 * 1000);
          }
        } catch (e) {}
      }).catch((e) => {});
    },
    async doExport (record) {
      this.getFileURL(record.sessionId);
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

    getFileURL (sessionId) {
      uploadAPI.findBySessionId({ sessionId }).then(({ data }) => {
        if (data.code === this.$constant.responseCode.OK) {
          const list = data.data;

          list[0] && uploadAPI.getPreviewUrl({ attachmentId: list[0].id }).then(({ data }) => {
            if (data.code === this.$constant.responseCode.OK) {
              downloadByURL(data.data.url, list[0].originalFileName);
            }
          });
        }
      });
    }
  }
};
