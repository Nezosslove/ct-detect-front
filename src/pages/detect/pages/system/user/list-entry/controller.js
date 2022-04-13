import api from '@/api/back/user';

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
          prop: 'username',
          label: '姓名',
          sortable: true
        },
        {
          prop: 'employeeNumber',
          label: '员工号',
          sortable: true
        },
        {
          prop: 'loginname',
          label: '账号',
          sortable: true
        },
        {
          prop: 'phone',
          label: '手机号'
        },
        {
          prop: 'status',
          label: '账号状态'
        },
        {
          prop: 'deptNames',
          label: '所属机构'
        },
        {
          prop: 'roleNames',
          label: '所属角色'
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
      accountStatusList: [],
      record: {},
      searchForm: {
        search: '',
        username: '',
        employeeNumber: '',
        loginname: '',
        phone: '',
        status: '',
        deptName: '',
        roleName: ''
      },
      selection: []
    };
  },
  computed: {
    listGridColumnInfo ({ columns }) {
      const arr = [];

      columns.forEach(col => {
        if (!col.type && col.prop) {
          arr.push(col.prop);
        }
      });

      return arr.join(',');
    },
    hasSelection ({ selection }) {
      return selection.length === 0;
    }
  },
  created () {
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
        case $ActionTypes.RESET_PASSWORD:
          this.$emit('dispatch', { action, record: this.selection });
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

      const { pageNum, pageSize, searchForm, listGridColumnInfo } = this;

      this.loading = true;

      try {
        const { data } = await api.listJson({
          pageNum,
          pageSize,
          sort: sortColumn,
          direction: sortOrder,
          listGridColumnInfo,
          ...searchForm
        }, true);

        if (data.code === 200) {
          const { operateBtn, accountStatusList, tableList, total } = data.data;

          this.actionButtons = Object.freeze(operateBtn || []);
          this.accountStatusList = Object.freeze(accountStatusList || []);
          this.dataSource = Object.freeze(tableList);
          this.total = total;
        }
      } catch (e) {}

      this.loading = false;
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
