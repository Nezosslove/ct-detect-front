import api from '@/api/back/user';

let uid = 0;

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
          prop: 'username',
          label: '姓名',
          minWidth: 160,
          sortable: true
        },
        {
          prop: 'employeeNumber',
          label: '员工号',
          minWidth: 160,
          sortable: true
        },
        {
          prop: 'loginname',
          label: '账号',
          minWidth: 160,
          sortable: true
        },
        {
          prop: 'phone',
          label: '手机号',
          minWidth: 160
        },
        {
          prop: 'status',
          label: '账号状态',
          minWidth: 160,
          render (h, { row }) {
            const status = row.status;
            let klass = 'default';

            if (status === '启用') {
              klass = 'on';
            } else if (status === '停用') {
              klass = 'off';
            }

            return h('span', {
              class: `account-status--${klass}`
            }, status);
          }
        },
        {
          prop: 'deptNames',
          label: '所属机构',
          minWidth: 160
        },
        {
          prop: 'roleNames',
          label: '所属角色',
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
          fixed: 'right',
          width: 110,
          align: 'right',
          useSlot: true
        }
      ]),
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
      selection: [],
      tableData: []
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
  mounted () {
    this.init();
    this.tableData = Array.from({ length: 2 }, (_, i) => {
      return {
        id: ++uid,
        username: 'Level-1' + i,
        childs: Array.from({ length: 3 }, (_, i) => {
          return {
            id: ++uid,
            username: 'Level-2' + i,
            childs: Array.from({ length: 2 }, (_, i) => {
              return {
                id: ++uid,
                username: 'Level-3' + i
              };
            })
          };
        })
      };
    });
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
    async fetchData (query = {}, resolve) {
      const {
        currentPage: pageNum,
        pageSize,
        sortColumn = 'createDate',
        sortOrder = 'desc'
      } = query;
      const { searchForm, listGridColumnInfo } = this;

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
          const { operateBtn, accountStatusList, tableList } = data.data;

          this.actionButtons = Object.freeze(operateBtn || []);
          this.accountStatusList = Object.freeze(accountStatusList || []);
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
    }
  }
};
