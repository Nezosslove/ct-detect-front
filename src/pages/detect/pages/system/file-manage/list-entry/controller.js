import api from '@/api/back/file-manage';

export default {
  props: {
    modular: String
  },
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
          prop: 'fileName',
          label: '文件名'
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
          useSlot: true
        }
      ]),
      dataSource: [],
      pageNum: 1,
      pageSize: 10000,
      total: 0,
      loading: false,
      actionButtons: [],
      record: {},
      searchForm: {
        modular: '',
        fileName: '',
        search: ''
      },
      selection: [],
      modularList: [],
      sessionId: ''
    };
  },
  computed: {
    hasSelection ({ selection }) {
      return selection.length === 0;
    }
  },
  methods: {
    init (params) {
      this.pageNum = 1;

      if (params) {
        this.searchForm = Object.assign(this.searchForm, params);
      }
      this.fetchData();
    },
    handleActions (action, record) {
      const { $ActionTypes } = this;

      switch (action) {
        case $ActionTypes.ADD:
          this.doUpload();
          break;
        case $ActionTypes.SHOW:
          this.$emit('dispatch', { action, record });
          break;
        case $ActionTypes.REMOVE:
          this.doRemove(this.selection);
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
          listGridColumnInfo: 'modular,fileName',
          ...searchForm
        });

        if (data.code === 200) {
          const { modularList, operateBtn, tableList } = data.data;

          this.actionButtons = Object.freeze(operateBtn || []);
          this.modularList = modularList;
          this.dataSource = Object.freeze(tableList);
          this.total = data.total;
        }
      } catch (e) {}

      this.loading = false;
    },
    onSelectionChange (val) {
      this.selection = val.map(item => item.id);
    },
    doUpload () {
      if (!this.modular) {
        return this.$message.warning('请选择模块');
      }

      if (this.modular !== '帮助手册' && this.total > 0) {
        return this.$message.warning('只能上传一个文件');
      }

      const uploader = this.$refs.uploader;

      this.sessionId = uploader.generateUUID();
      uploader.clickUpload();
    },
    async onUploadSuccess (file) {
      try {
        const { modular, sessionId } = this;
        const { data } = await api.save({
          modular,
          fileName: file.fileName,
          sortOrder: '',
          sessionId,
          attachmentId: file.id
        });

        if (data.code === 200) {
          this.$message.success('上传成功!');
          this.init();
        } else {
          this.$message.error(data.msg);
        }
      } catch (e) {}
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
    }
  }
};
