import api from '@/api/test-and-detection/origin-record-duplicate-check';

export default {
  data () {
    return {
      columns: Object.freeze([
        {
          label: '序号',
          type: 'index'
        },
        {
          prop: 'projectName',
          label: '项目'
        },
        {
          prop: 'taskRegisterName',
          label: '任务'
        },
        {
          prop: 'recordCode',
          label: '记录编号'
        },
        {
          prop: 'tableName',
          label: '表名称'
        },
        {
          prop: 'recordDate',
          label: '记录日期'
        },
        {
          prop: 'instrumentCode',
          label: '主要仪器'
        },
        {
          prop: 'userNames',
          label: '检测人'
        },
        {
          prop: 'record',
          label: '记录人'
        },
        {
          prop: 'review',
          label: '复核人'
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
        recordDate: [],
        instrumentCode: '',
        userNames: '',
        record: '',
        review: ''
      },
      selection: []
    };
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
    async fetchData (query) {
      const {
        sortColumn = 'recordCode',
        sortOrder = 'asc'
      } = query || {};

      const { pageNum, pageSize, searchForm } = this;
      const { recordDate, ...others } = searchForm;

      this.loading = true;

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
          this.dataSource = Object.freeze(tableList);
          this.total = data.total;
        }
      } catch (e) {}

      this.loading = false;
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
