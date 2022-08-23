import api from '@/api/back/record-sheet-setting';

export default {
  data () {
    return {
      columns: Object.freeze([
        {
          type: 'selection'
        },
        {
          label: '序号',
          type: 'index'
        },
        {
          prop: 'tableName',
          label: '表名称'
        },
        {
          prop: 'tableCodeNames',
          label: '表编号',
          sortable: true
        },
        {
          prop: 'classifyNames',
          label: '所属分类'
        },
        {
          prop: 'isOffline',
          label: '是否离线表'
        },
        {
          prop: 'sortOrder',
          label: '排序号',
          sortable: true
        },
        {
          prop: 'template',
          label: '表模板'
        },
        {
          prop: 'createBy',
          label: '创建人'
        },
        {
          prop: 'createDate',
          label: '创建时间',
          sortable: true
        },
        {
          prop: 'updateBy',
          label: '更新人'
        },
        {
          prop: 'updateDate',
          label: '更新时间',
          sortable: true
        },
        {
          prop: 'actions',
          label: '操作',
          width: 160,
          useSlot: true
        }
      ]),
      dataSource: [],
      pageNum: 1,
      pageSize: 20,
      total: 0,
      search: '',
      sort: '',
      loading: false,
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
  created () {
    this.getTree();
    this.init();
  },
  methods: {
    init () {
      this.pageNum = 1;
      this.fetchData();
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
    async fetchData (query) {
      const {
        sortColumn = 'createDate',
        sortOrder = 'desc'
      } = query || {};

      const { pageNum, pageSize, searchForm } = this;

      this.loading = true;

      try {
        const { data } = await api.listJson({
          pageNum,
          pageSize,
          sort: sortColumn,
          direction: sortOrder,
          listGridColumnInfo: 'tableName,tableCode',
          ...searchForm
        }, true);

        if (data.code === 200) {
          const { operateBtn, tableList } = data.data;

          this.actionButtons = Object.freeze(operateBtn || []);
          this.dataSource = Object.freeze(tableList);
          this.total = data.total;
        }
      } catch (e) {}

      this.loading = false;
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
      }).catch((e) => {
        console.log(e);
      });
    }
  }
};
