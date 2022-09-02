import api from '@/api/test-and-detection/origin-record-duplicate-check';

export default {
  data () {
    return {
      columns: Object.freeze([
        {
          label: '序号',
          type: 'index',
          fixed: 'left'
        },
        {
          prop: 'projectName',
          label: '项目',
          minWidth: 160
        },
        {
          prop: 'taskRegisterName',
          label: '任务',
          minWidth: 160
        },
        {
          prop: 'recordCode',
          label: '记录编号',
          minWidth: 160
        },
        {
          prop: 'tableName',
          label: '表名称',
          minWidth: 160
        },
        {
          prop: 'recordDate',
          label: '记录日期',
          minWidth: 160
        },
        {
          prop: 'instrumentCode',
          label: '主要仪器',
          minWidth: 160
        },
        {
          prop: 'userNames',
          label: '检测人',
          minWidth: 160
        },
        {
          prop: 'record',
          label: '记录人',
          minWidth: 160
        },
        {
          prop: 'review',
          label: '复核人',
          minWidth: 160
        },
        {
          prop: 'actions',
          label: '操作',
          align: 'right',
          fixed: 'right',
          width: 60,
          useSlot: true
        }
      ]),
      actionButtons: [],
      classifyList: [],
      record: {},
      searchForm: {
        recordDate: [],
        instrumentCode: '',
        userNames: '',
        record: '',
        review: ''
      },
      selection: []
    };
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
        case $ActionTypes.SHOW:
          this.$emit('dispatch', { action, record });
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
        sortColumn = 'recordCode',
        sortOrder = 'asc'
      } = query;
      const { searchForm } = this;
      const { recordDate, ...others } = searchForm;

      try {
        const { data } = await api.listJsonTable({
          pageNum,
          pageSize,
          sort: sortColumn,
          direction: sortOrder,
          recordDateStart: recordDate[0] || '',
          recordDateEnd: recordDate[1] || '',
          ...others
        }, true);

        if (data.code === 200) {
          const { operateBtn, tableList } = data.data;

          this.actionButtons = Object.freeze(operateBtn || []);
          resolve({ data: Object.freeze(tableList), total: data.total });
        }
      } catch (e) {}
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
    }
  }
};
