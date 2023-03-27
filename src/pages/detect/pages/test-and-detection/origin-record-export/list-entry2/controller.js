import api from '@/api/test-and-detection/origin-record-export';
import { baseURL } from '@/common/js/ip';
import { mapGetters } from 'vuex';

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
          label: '任务',
          minWidth: 160
        },
        {
          prop: 'actions',
          label: '操作',
          align: 'right',
          fixed: 'right',
          width: 140,
          useSlot: true
        }
      ]),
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
  computed: {
    ...mapGetters(['personalMsg'])
  },
  watch: {
    projectId () {
      this.init();
    }
  },
  methods: {
    init () {
      this.$refs.proxyTable.fetch();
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
    async fetchData (query = {}, resolve) {
      const {
        currentPage: pageNum = 1,
        pageSize = 10000,
        sortColumn = 'createDate',
        sortOrder = 'desc'
      } = query;
      const { projectId, searchForm } = this;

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
          resolve({ data: Object.freeze(tableList) });
        }
      } catch (e) {}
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
      const employeeNumber = this.personalMsg.employeeNumber || '';
      window.open(`${baseURL}/report/report/generalPdfFile?id=${this.exportID}&employeeNumber=${employeeNumber}`);
    }
  }
};
