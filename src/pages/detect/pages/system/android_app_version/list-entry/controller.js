import api from '@/api/back/android_app_version';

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
          prop: 'platform',
          label: '平台',
          minWidth: 160
        },
        {
          prop: 'versionNum',
          label: '版本号',
          minWidth: 160
        },
        {
          prop: 'versionName',
          label: '版本名称',
          minWidth: 160
        },
        {
          prop: 'updateContent',
          label: '更新内容',
          minWidth: 160
        },
        {
          prop: 'downloadLink',
          label: '下载链接',
          minWidth: 200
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
        versionNum: '',
        platform: '',
        createBy: '',
        createDate: ''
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

      const { createDate, ...others } = this.searchForm;
      try {
        const { data } = await api.listPage({
          pageNum,
          pageSize,
          sort: sortColumn,
          direction: sortOrder,
          listGridColumnInfo: 'versionNum,platform,createBy',
          startCreateDate: createDate?.[0] || '',
          endCreateDate: createDate?.[1] || '',
          ...others
        }, true);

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

        if (data.code === 200 || data.code === 201) {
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
