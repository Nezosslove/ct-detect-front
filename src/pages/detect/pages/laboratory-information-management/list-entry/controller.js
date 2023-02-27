import { LaboratoryInformationService } from '@/api/laboratory-information-management';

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
          prop: 'deptName',
          label: '实验室名称',
          minWidth: 160
        },
        {
          prop: 'location',
          label: '所在地',
          minWidth: 160
        },
        {
          prop: 'certifiedPersonNum',
          label: '持证人员数',
          minWidth: 160
        },
        {
          prop: 'areaCovered',
          label: '占地面积（m²）',
          minWidth: 160
        },
        {
          prop: 'authorizationNum',
          label: '授权参数数量',
          minWidth: 160
        },
        {
          prop: 'principal',
          label: '负责人',
          minWidth: 160
        },
        {
          prop: 'contact',
          label: '联系方式',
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
          align: 'right',
          fixed: 'right',
          width: 200,
          useSlot: true
        }
      ]),
      actionButtons: [],
      record: {},
      searchForm: {
        location: '',
        deptName: ''
      },
      selection: [],
      showDialog: false,
      dialogTitle: ''
    };
  },
  computed: {
    hasSelection ({ selection }) {
      return selection.length === 0;
    }
  },
  mounted () {
    this.init();
  },
  methods: {
    init () {
      this.$refs.proxyTable.fetch({ currentPage: 1 });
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
        case 'mapPoint':
          this.openMapPointDialog();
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

      try {
        const { data } = await LaboratoryInformationService.list({
          pageSize,
          pageNum,
          sort: sortColumn || 'createDate',
          direction: sortOrder || 'desc',
          ...this.searchForm
        });

        if (data.code === 200) {
          const { operateBtn, tableList } = data.data;

          this.actionButtons = Object.freeze(operateBtn || []);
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
        const { data } = await LaboratoryInformationService.remove(selection);

        if (data.code === 200) {
          this.$message.success('删除成功!');
          this.selection = [];
          this.init();
        } else {
          this.$message.error(data.msg);
        }
      }).catch((e) => {});
    },
    onDialogClose () {
      this.importResult = null;
    },
    openMapPointDialog () {
      this.showDialog = true;
    }
  }
};
