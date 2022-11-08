import api from '@/api/back/record-sheet-category';

export default {
  data () {
    return {
      setting: {},
      dataSource: [],
      selectedNode: null,
      actionButtons: []
    };
  },
  computed: {
    disabled () {
      return this.selectedNode === null;
    },
    enableAddButton () {
      return this.actionButtons.includes(this.$ActionTypes.ADD);
    },
    enableEditButton () {
      return this.actionButtons.includes(this.$ActionTypes.EDIT);
    },
    enableRemoveButton () {
      return this.actionButtons.includes(this.$ActionTypes.REMOVE);
    }
  },
  created () {
    this.init();
  },
  methods: {
    async init () {
      const { data } = await api.getTree({});

      if (data.code === 200) {
        const { operateBtn, ztreeList } = data.data;

        this.actionButtons = Object.freeze(operateBtn);
        this.dataSource = Object.freeze(ztreeList || []);

        setTimeout(() => {
          const zTreeObj = this.zTreeObj;

          if (zTreeObj && this.selectedNode) {
            const node = zTreeObj.getNodeByParam('id', this.selectedNode.id);

            if (node) {
              zTreeObj.selectNode(node);
            }
          }
        }, 300);
      }
    },
    onRegister (zTreeObj) {
      this.zTreeObj = zTreeObj;
    },
    handleActions (action) {
      const { $ActionTypes, selectedNode } = this;

      switch (action) {
        case $ActionTypes.ADD:
          if (selectedNode && selectedNode.grade && selectedNode.grade >= 2) {
            return this.$message.warning('最多只能添加两级');
          }

          this.doAdd({ action, record: selectedNode });
          break;
        case $ActionTypes.EDIT:
          this.doEdit({ action, record: selectedNode });
          break;
        case $ActionTypes.REMOVE:
          this.doRemove({ action, record: selectedNode });
          break;
      }
    },
    onNodeClick (event, treeId, treeNode) {
      this.selectedNode = treeNode;
    },
    doAdd (params) {
      this.$emit('dispatch', params);
    },
    doEdit (params) {
      if (!params.record) {
        return this.$message.error('请选择节点！');
      }
      this.$emit('dispatch', params);
    },
    doAdjust (params) {
      this.$emit('dispatch', params);
    },
    doRemove (params) {
      this.$confirm('此操作将永久删除被选中的数据, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        const { data } = await api.remove({ id: params.record.id });

        if (data.code === 200) {
          this.$message.success('删除成功!');
          this.selectedNode = null;
          await this.init();
        } else {
          this.$message.error(data.msg);
        }
      }).catch((e) => {});
    }
  }
};
