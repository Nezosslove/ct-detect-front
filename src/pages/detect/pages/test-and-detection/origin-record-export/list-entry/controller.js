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
          label: '项目',
          minWidth: 160
        },
        {
          prop: 'trustDept',
          label: '委托单位',
          minWidth: 160
        },
        {
          prop: 'trustDate',
          label: '委托日期',
          minWidth: 160,
          sortable: true
        }
      ]),
      searchForm: {
        search: ''
      }
    };
  },
  mounted () {
    this.init();
  },
  methods: {
    init () {
      this.$refs.proxyTable.fetch();
    },
    async fetchData (query = {}, resolve) {
      const {
        currentPage: pageNum,
        pageSize,
        sortColumn = 'trustDate',
        sortOrder = 'desc'
      } = query;

      try {
        const { data } = await api.listProjectRegister({
          pageNum,
          pageSize,
          sort: sortColumn,
          direction: sortOrder,
          listGridColumnInfo: 'projectName,trustDept',
          ...this.searchForm
        }, true);

        if (data.code === 200) {
          const { tableList } = data.data;

          resolve({ data: Object.freeze(tableList), total: data.total });

          if (tableList[0]) {
            this.$nextTick(() => {
              this.$refs.proxyTable.getTableRef().setCurrentRow(tableList[0]);
              this.onRowClick(tableList[0]);
            });
          }
        }
      } catch (e) {}
    },
    doQuery () {
      this.init();
    },
    onRowClick (...args) {
      this.$emit('row-click', ...args);
    }
  }
};
