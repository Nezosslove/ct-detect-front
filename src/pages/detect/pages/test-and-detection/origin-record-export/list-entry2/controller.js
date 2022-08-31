import api from '@/api/test-and-detection/origin-record-export';
import { baseURL } from '@/common/js/ip';

export default {
  props: {
    projectId: String
  },
  data () {
    return {
      columns: Object.freeze([
        {
          label: '序号',
          type: 'index'
        },
        {
          prop: 'taskRegisterName',
          label: '任务'
        },
        {
          prop: 'actions',
          label: '操作',
          width: 160,
          useSlot: true
        }
      ]),
      dataSource: [],
      loading: false,
      actionButtons: [],
      searchForm: {
        taskRegisterName: ''
      },
      reportLoading: true,
      showDialog: false,
      previewURL: '',
      docList: [],
      activeIndex: null,
      dialogTitle: ''
    };
  },
  watch: {
    projectId () {
      this.init();
    }
  },
  methods: {
    init () {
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
      }
    },
    async fetchData (query) {
      const {
        sortColumn = 'createDate',
        sortOrder = 'desc'
      } = query || {};

      const { pageNum, pageSize, projectId, searchForm } = this;

      this.loading = true;

      try {
        const { data } = await api.listTaskRegister({
          pageNum,
          pageSize,
          projectId,
          sort: sortColumn,
          direction: sortOrder,
          ...searchForm
        }, true);

        if (data.code === 200) {
          const { operateBtn, tableList } = data.data;

          this.actionButtons = Object.freeze(operateBtn || []);
          this.dataSource = Object.freeze(tableList);
        }
      } catch (e) {}

      this.loading = false;
    },
    async doExport ({ id, taskRegisterName }) {
      this.dialogTitle = taskRegisterName;
      this.showDialog = true;
      this.exportID = id;
      this.activeIndex = null;
      this.docList = [];

      try {
        const { data } = await api.export({ taskRegisterId: id });

        if (data.code === 200) {
          this.docList = Object.freeze(data.data);

          if (this.docList[0]) {
            this.onViewDoc(this.docList[0], 0);
          }
        }
      } catch (e) {}
    },
    doQuery () {
      this.init();
    },
    onViewDoc (item, index) {
      if (this.activeIndex === index) {
        return;
      }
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
