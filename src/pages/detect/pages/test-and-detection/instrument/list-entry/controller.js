import api from '@/api/test-and-detection/instrument';
import { downloadBlob } from '@/common/js/utils';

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
          prop: 'code',
          label: '设备编号',
          minWidth: 160,
          sortable: true
        },
        {
          prop: 'name',
          label: '设备名称',
          minWidth: 160
        },
        {
          prop: 'brandModel',
          label: '品牌型号',
          minWidth: 160
        },
        {
          prop: 'purchasingDate',
          label: '购买日期',
          minWidth: 160,
          sortable: true
        },
        {
          prop: 'deptName',
          label: '所属机构',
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
          width: 110,
          useSlot: true
        }
      ]),
      actionButtons: [],
      record: {},
      searchForm: {
        name: '',
        code: '',
        brandModel: '',
        deptName: ''
      },
      selection: [],
      showDialog: false,
      file: null,
      fileValue: '',
      importResult: null,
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
        case $ActionTypes.IMPORT:
          this.doImport();
          break;
        case $ActionTypes.EXPORT:
          this.doExport();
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
      }
    },
    async fetchData (query = {}, resolve) {
      const {
        currentPage: pageNum,
        pageSize,
        sortColumn = 'createDate',
        sortOrder = 'desc'
      } = query;

      this.sortColumn = sortColumn;
      this.sortOrder = sortOrder;

      try {
        const { data } = await api.listJson({
          pageSize,
          pageNum,
          sort: sortColumn,
          direction: sortOrder,
          ...this.searchForm
        });

        if (data.code === 200) {
          const { operateBtn, tableList } = data.data;

          this.actionButtons = Object.freeze(operateBtn || []);
          resolve({ data: Object.freeze(tableList), total: data.total });
        }
      } catch (e) {}
    },
    async downloadTemplate () {
      try {
        const { data } = await api.getPublicURL({
          id: '8a7482ed813cbc760181b293e6bf0014'
        });

        if (data.code === 200) {
          window.open(data.data);
        }
      } catch (e) {}
    },
    handleFileChange (e) {
      const file = e.target.files[0];

      if (!/.(xls|xlsx)$/.test(file.name)) {
        return this.$message.warning('请上传.xls或.xlsx格式文件！');
      }

      this.file = e.target.files[0];

      this.doSaveFile(file);

      e.target.value = '';
    },
    onFileDelete () {
      this.file = null;
      this.fileValue = '';
    },
    async doSaveFile (file) {
      if (!file) {
        return this.$message.warning('请上传文件！');
      }

      const formData = new FormData();

      formData.append('files', file);

      const { data } = await api.import(formData);

      if (data.code === 200) {
        this.showDialog = true;
        this.importResult = Object.freeze(data.data.entity);
        this.$message.success('保存成功！');
        this.init();
      } else {
        this.$message.error(data.msg);
      }
    },
    onSelectionChange (val) {
      this.selection = val.map(item => item.id);
    },
    doImport () {
      this.importResult = null;
      // this.dialogTitle = '导入';
      // this.file = null;
      // this.fileValue = '';
      // this.importResult = null;
      // this.showDialog = true;
      this.$refs.file.click();
    },
    async doExport () {
      const { sortColumn, sortOrder, searchForm } = this;

      try {
        const { headers, data } = await api.export({
          sort: sortColumn,
          direction: sortOrder,
          listGridColumnInfo: 'createBy,name,code',
          ...searchForm
        });

        downloadBlob(headers.filename, data);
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
    },
    onDialogClose () {
      this.importResult = null;
    }
  }
};
