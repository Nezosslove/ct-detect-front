import uploadAPI from '@/api/upload';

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
          label: '文件名',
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
          minWidth: 160,
          sortable: true
        },
        {
          prop: 'actions',
          label: '操作',
          align: 'right',
          width: 100,
          useSlot: true
        }
      ]),
      actionButtons: [],
      record: {},
      selection: [],
      sessionId: ''
    };
  },
  computed: {
    hasSelection ({ selection }) {
      return selection.length === 0;
    },
    multiple () {
      return this.modular === '帮助手册';
    }
  },
  methods: {
    init (params) {
      this.sessionId = params.sessionId;
      this.$refs.proxyTable.fetch();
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
    async fetchData (query = {}, resolve) {
      try {
        const { data } = await uploadAPI.findBySessionId({
          sessionId: this.sessionId
        });

        if (data.code === 200) {
          this.total = data.data.length;
          resolve({ data: Object.freeze(data.data) });
        }
      } catch (e) {}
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

      uploader.clickUpload();
    },
    onUploadSuccess () {
      this.init({ sessionId: this.sessionId });
    },
    doRemove (selection) {
      this.$confirm('此操作将永久删除被选中的数据, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        const { data } = await uploadAPI.deleteByIds(selection);

        if (data.code === 200) {
          this.$message.success('删除成功!');
          this.selection = [];
          this.init({ sessionId: this.sessionId });
        } else {
          this.$message.error(data.msg);
        }
      }).catch((e) => {});
    }
  }
};
