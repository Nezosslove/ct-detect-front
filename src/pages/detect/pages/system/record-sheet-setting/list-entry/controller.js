import api from '@/api/back/record-sheet-setting';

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
          prop: 'tableName',
          label: '表名称',
          minWidth: 160
        },
        {
          prop: 'tableCodeNames',
          label: '表编号',
          minWidth: 160,
          sortable: true
        },
        {
          prop: 'classifyNames',
          label: '所属分类',
          minWidth: 160
        },
        {
          prop: 'isOffline',
          label: '是否离线表',
          minWidth: 160,
          render: (h, { row }) => {
            const isOffline = row.isOffline === '是';
            return h('span', {
              style: {
                display: 'inline-block',
                lineHeight: 1.4,
                padding: '0 4px',
                fontSize: '12px',
                color: isOffline ? '#f5222d' : '#52c41a',
                border: '1px solid ' + (isOffline ? '#f5222d' : '#52c41a'),
                borderRadius: '3px'
              }
            }, isOffline ? '离线' : '在线');
          }
        },
        {
          prop: 'isExport',
          label: '是否支持导入导出数据',
          minWidth: 200,
          render: (h, { row }) => {
            const isExport = row.isExport === '1';
            return h('span', {
            }, isExport ? '是' : '否');
          }
        },
        {
          prop: 'sortOrder',
          label: '排序号',
          minWidth: 160,
          sortable: true
        },
        {
          prop: 'template',
          label: '表模板',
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
          width: 110,
          useSlot: true
        }
      ]),
      actionButtons: [],
      classifyList: [],
      record: {},
      searchForm: {
        search: '',
        tableName: '',
        tableNum: '',
        classify: ''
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
    this.getTree();
    this.init();
  },
  methods: {
    init () {
      this.$refs.proxyTable.fetch();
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
          pageNum,
          pageSize,
          sort: sortColumn,
          direction: sortOrder,
          listGridColumnInfo: 'tableName,tableCode',
          ...this.searchForm
        }, true);

        if (data.code === 200) {
          const { operateBtn, tableList } = data.data;

          this.actionButtons = Object.freeze(operateBtn || []);
          resolve({ data: Object.freeze(tableList), total: data.total });
        }
      } catch (e) {}
    },
    async getTree () {
      try {
        const { data } = await api.getTree();

        if (data.code === 200) {
          this.classifyList = (data.data.ztreeList || []);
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
    }
  }
};
