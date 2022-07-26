import api from '@/api/test-and-detection/instrument';
import { downloadBlob } from '@/common/js/utils';

export default {
  data () {
    return {
      columns: Object.freeze([
        {
          type: 'selection'
        },
        {
          label: '序号',
          type: 'index'
        },
        {
          prop: 'name',
          label: '名称',
          sortable: true
        },
        {
          prop: 'code',
          label: '编号',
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
          prop: 'updateBy',
          label: '更新人'
        },
        {
          prop: 'updateDate',
          label: '更新时间',
          sortable: true
        },
        {
          prop: 'actions',
          label: '操作',
          useSlot: true
        }
      ]),
      dataSource: [],
      pageNum: 1,
      pageSize: 20,
      total: 0,
      loading: false,
      actionButtons: [],
      record: {},
      searchForm: {
        name: '',
        code: '',
        createBy: '',
        search: ''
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
    async fetchData (query) {
      const {
        sortColumn = 'createDate',
        sortOrder = 'desc'
      } = query || {};
      const { pageNum, pageSize, searchForm } = this;

      this.sortColumn = sortColumn;
      this.sortOrder = sortOrder;

      this.loading = true;

      try {
        const { data } = await api.listJson({
          pageSize,
          pageNum,
          sort: sortColumn,
          direction: sortOrder,
          listGridColumnInfo: 'createBy,name,code',
          ...searchForm
        });

        if (data.code === 200) {
          const { operateBtn, tableList } = data.data;

          this.actionButtons = Object.freeze(operateBtn || []);
          this.dataSource = Object.freeze(tableList);
          this.total = data.total;
        }
      } catch (e) {}

      this.loading = false;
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
    },
    onFileDelete () {
      this.file = null;
      this.fileValue = '';
    },
    async doSaveFile () {
      const { file } = this;

      if (!file) {
        return this.$message.warning('请上传文件！');
      }

      const formData = new FormData();
      formData.append('files', this.file);

      const { data } = await api.import(formData);
      if (data.code === 200) {
        this.onFileDelete();
        this.dialogTitle = '导入结果';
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
      this.dialogTitle = '导入';
      this.file = null;
      this.fileValue = '';
      this.importResult = null;
      this.showDialog = true;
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
      }).catch((e) => {
        console.log(e);
      });
    },
    onDialogClose () {
      this.importResult = null;
    }
  }
};
