import api from '@/api/test-and-detection/origin-record-export';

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
          prop: 'trustDept',
          label: '委托单位'
        },
        {
          prop: 'trustDate',
          label: '委托日期',
          sortable: true
        }
      ]),
      dataSource: [],
      pageNum: 1,
      pageSize: 20,
      total: 0,
      sort: '',
      loading: false,
      searchForm: {
        search: ''
      }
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
    async fetchData (query) {
      const {
        sortColumn = 'trustDate',
        sortOrder = 'desc'
      } = query || {};

      const { pageNum, pageSize, searchForm } = this;
      this.loading = true;

      try {
        const { data } = await api.listProjectRegister({
          pageNum,
          pageSize,
          sort: sortColumn,
          direction: sortOrder,
          listGridColumnInfo: 'projectName,trustDept',
          ...searchForm
        }, true);

        if (data.code === 200) {
          const { tableList } = data.data;

          this.dataSource = Object.freeze(tableList);
          this.total = data.total;

          if (this.dataSource[0]) {
            this.$nextTick(() => {
              this.$refs.proxyTable.getTableRef().setCurrentRow(this.dataSource[0]);
              this.onRowClick(this.dataSource[0]);
            });
          }
        }
      } catch (e) {}

      this.loading = false;
    },
    doQuery () {
      this.init();
    },
    onRowClick (...args) {
      this.$emit('row-click', ...args);
    }
  }
};
