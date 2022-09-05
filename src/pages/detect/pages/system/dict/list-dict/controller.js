import api from '@/api/back/dict';

export default {
  props: {
    params: {
      type: Object,
      default: () => ({})
    }
  },
  data () {
    return {
      columns: Object.freeze([
        {
          label: '序号',
          type: 'index'
        },
        {
          prop: 'displayValue',
          label: '隐藏值'
        },
        {
          prop: 'displayName',
          label: '显示值'
        },
        {
          prop: 'name',
          label: '名称'
        },
        {
          prop: 'value',
          label: '编码值'
        },
        {
          prop: 'actions',
          label: '操作',
          align: 'right',
          fixed: 'right',
          width: 100,
          useSlot: true
        }
      ]),
      search: '',
      actionButtons: [],
      record: {},
      dialogTitle: '',
      showDialog: false
    };
  },
  methods: {
    init () {
      this.$refs.proxyTable.fetch();
    },
    handleActions (action, record) {
      const { $ActionTypes } = this;

      switch (action) {
        case $ActionTypes.ADD:
          this.doAdd({ ...this.params, action });
          break;
        case $ActionTypes.EDIT:
          this.doEdit({ action, record });
          break;
        case $ActionTypes.REMOVE:
          this.doRemove(record);
          break;
      }
    },
    async fetchData (query = {}, resolve) {
      const {
        currentPage: pageNum = 1,
        pageSize = 10000
      } = query;
      const { search, params } = this;
      const value = params.record.code;

      try {
        const { data } = await api.list({
          pageNum,
          pageSize,
          search,
          value,
          listGridColumnInfo: 'displayValue,displayName,name,value'
        });

        if (data.code === 200) {
          const { operateBtn, tableList } = data.data;

          this.actionButtons = Object.freeze(operateBtn || []);
          resolve({ data: Object.freeze(tableList), total: data.total });
        }
      } catch (e) {}
    },
    doAdd (params) {
      this.dialogTitle = '新增';
      this.showDialog = true;
      this.$nextTick(() => {
        this.$refs.editable.init(params, 'listDict');
      });
    },
    doEdit (params) {
      this.dialogTitle = '编辑';
      this.showDialog = true;
      this.$nextTick(() => {
        this.$refs.editable.init(params, 'listDict');
      });
    },
    doQuery () {
      this.init();
    },
    doRemove (record) {
      this.$confirm('此操作将永久删除该数据, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        const { data } = await api.remove({ type: 'list', list: [record.id] });

        if (data.code === 200) {
          this.$message.success('删除成功!');
          this.$emit('after-remove', this.dataSource.length === 1);
          this.init();
        } else {
          this.$message.error(data.msg);
        }
      }).catch((e) => {});
    },
    afterSave () {
      this.showDialog = false;
      this.init();
    }
  }
};
