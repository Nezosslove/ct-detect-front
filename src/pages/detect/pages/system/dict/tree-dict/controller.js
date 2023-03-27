import api from '@/api/back/dict';

export default {
  data () {
    return {
      search: '',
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
  watch: {
    search (val) {
      this.$nextTick(() => {
        const elTree = this.$refs.elTree;

        if (elTree) {
          elTree.filter(val);
        }
      });
    }
  },
  methods: {
    init (current) {
      this.search = '';
      this.getTree(current);
    },
    async getTree (current) {
      try {
        const { data } = await api.getTree({});

        if (data.code === 200) {
          const { operateBtn, list } = data.data;

          this.actionButtons = Object.freeze(operateBtn || []);
          this.dataSource = Object.freeze(list);

          this.$nextTick(() => {
            const elTree = this.$refs.elTree;

            if (current && elTree) {
              const node = elTree.getNode(current);

              if (node) {
                elTree.setCurrentKey(node.data.id);
                this.onNodeClick(node.data);
              }
            }
          });
        }
      } catch (e) {}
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
          this.$emit('after-remove');
          this.init();
        } else {
          this.$message.error(data.msg);
        }
      });
    },
    onNodeClick (data) {
      if (data.id === 'root') {
        return this.$message.info('根节点无法编辑！');
      }

      if (this.actionButtons.includes('edit')) {
        this.$emit('dispatch', { action: this.$ActionTypes.SHOW, record: data });
      } else {
        this.$message.warning('您无权查看该内容！');
      }
    },
    renderNodeContent (h, { node, data }) {
      const { type, id, text } = data;
      const { actionButtons } = this;

      return (
        <span class="t-custom-tree-node">
          {type === '0' && <svg-icon size={16} iconClass="dictionaryContent" />}
          {type === '1' && <svg-icon size={16} iconClass="dictionaryIndex" />}
          <span class="tree-node-label">{text}</span>
          <span class="t-custom-tree-node-icons">
            {(type === '1' || id === 'root') && actionButtons.includes('add') && <svg-icon title="添加内容节点" size={14} iconClass="icon_new" onClick={(evt) => this.doAdd(evt, node, data)} />}
            {(type === '1' || id === 'root') && actionButtons.includes('addCatalog') && <svg-icon title="添加目录节点" size={14} iconClass="addCatalog" onClick={(evt) => this.doAddCatalog(evt, node, data)} />}
            {id !== 'root' && actionButtons.includes('remove') && <svg-icon title="删除" size={14} iconClass="icon_delete" onClick={(evt) => this.doRemove(evt, node, data)} />}
          </span>
        </span>
      );
    }
  }
};
