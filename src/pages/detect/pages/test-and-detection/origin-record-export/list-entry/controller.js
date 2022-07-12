import api from '@/api/test-and-detection/origin-record-export';
import { baseURL } from '@/common/js/ip';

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
          label: '工程名称'
        },
        {
          prop: 'trustDept',
          label: '委托单位'
        },
        {
          prop: 'trustDate',
          label: '委托日期',
          sortable: true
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
      sort: '',
      loading: false,
      actionButtons: [],
      searchForm: {
        projectName: '',
        trustDept: '',
        trustDate: []
      },
      reportLoading: true,
      showDialog: false,
      previewURL: '',
      docList: [],
      activeIndex: 0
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
        case $ActionTypes.EDIT:
          this.$emit('dispatch', { action, record });
          break;
        case $ActionTypes.EXPORT:
          this.doExport(record);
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
        sortColumn = 'trustDate',
        sortOrder = 'desc'
      } = query || {};

      const { pageNum, pageSize, searchForm } = this;
      const { trustDate, ...others } = searchForm;

      this.loading = true;

      try {
        const { data } = await api.listJson({
          pageNum,
          pageSize,
          sort: sortColumn,
          direction: sortOrder,
          trustDateStart: trustDate[0] || '',
          trustDateEnd: trustDate[1] || '',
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
    async doExport ({ id }) {
      this.showDialog = true;

      this.exportID = id;

      try {
        const { data } = await api.export({ id });

        if (data.code === 200) {
          this.docList = Object.freeze(data.data);

          if (this.docList[0]) {
            this.onViewDoc(this.docList[0]);
          }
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
    },
    onViewDoc (item, index = 0) {
      this.activeIndex = index;
      this.previewURL = `${baseURL}/report/reportJsp/showReport.jsp?rpx=${item.description}.rpx&id=${item.object.id}`;
      this.reportLoading = true;
      document.querySelector('#iframe').onload = () => {
        this.reportLoading = false;
      };
    },
    doDownload () {
      window.open(`${baseURL}/report/report/generalPdfFile?id=${this.exportID}`);
    }
  }
};
