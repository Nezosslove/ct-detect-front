import api from '@/api/back/dict';

export default {
  data () {
    return {
      defaultProps: {
        children: 'children',
        label: 'text'
      },
      dataSource: [],
      actionButtons: []
    };
  },
  created () {
    this.init();
  },
  methods: {
    init () {
      this.getTree();
    },
    async getTree () {
      try {
        const { data } = await api.getTree({});

        if (data.code === 200) {
          const { operateBtn, list } = data.data;

          this.actionButtons = Object.freeze(operateBtn);
          this.dataSource = Object.freeze(list);
        }
      } catch (e) {}
    },
    async onNodeClick (node, data) {
      if (this.actionButtons.includes('edit')) {
        this.$emit('dispatch', { action: this.$ActionTypes.SHOW, record: data });
      } else {
        this.$message.warning('您无权查看该内容！');
      }
    },
    filterNodes (value, data) {
      if (!value) return true;

      return data.text.indexOf(value) !== -1;
    },
    doAdd (evt, node, data) {
      evt.stopPropagation();

      this.$emit('dispatch', {
        action: this.$ActionTypes.ADD,
        record: {
          type: '0',
          parentId: data.id,
          parentIds: `${data.parentIds},${data.id}`
        }
      });
    },
    doAddCatalog (evt, node, data) {
      evt.stopPropagation();

      this.$emit('dispatch', {
        action: this.$ActionTypes.ADD,
        record: {
          type: '1',
          parentId: data.id,
          parentIds: `${data.parentIds},${data.id}`
        }
      });
    },
    doRemove (evt, node, data) {
      evt.stopPropagation();

      this.$confirm('此操作将会删除当前节点', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消'
      }).then(async () => {
        const { data: _data } = await api.remove({ type: 'tree', list: [data.id], nodeType: data.type });

        if (_data.code === 200) {
          this.$message.success('删除成功');
          this.init();
        } else {
          this.$message.error(data.msg);
        }
      });
    },
    renderNodeContent (h, { node, data }) {
      const { type, text } = data;
      const { actionButtons } = this;

      return (
        <span class="t-custom-tree-node" onClick={() => this.onNodeClick(node, data)}>
          {type === '1' && <svg-icon size={16} iconClass="dictionaryIndex" />}
          {type === '0' && <svg-icon size={16} iconClass="dictionaryContent" />}
          <span class="tree-node-label">{text}</span>
          <span class="t-custom-tree-node-icons">
            {(type === '1' || data.id === 'root') && actionButtons.includes('add') && <svg-icon title="添加内容节点" size={16} iconClass="add" onClick={(evt) => this.doAdd(evt, node, data)} />}
            {(type === '1' || data.id === 'root') && actionButtons.includes('addCatalog') && <svg-icon title="添加目录节点" size={16} iconClass="addCatalog" onClick={(evt) => this.doAddCatalog(evt, node, data)} />}
            {type !== 'root' && actionButtons.includes('remove') && <svg-icon fill="#ec4141" title="删除" size={16} iconClass="delete" onClick={(evt) => this.doRemove(evt, node, data)} />}
          </span>
        </span>
      );
    }
  }
};
