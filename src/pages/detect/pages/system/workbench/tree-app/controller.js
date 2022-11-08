import api from '@/api/back/workbench';

export default {
  data () {
    return {
      search: '',
      treeData: [],
      defaultProps: {
        children: 'children',
        label: 'text'
      },
      actionButtons: [],
      currentNode: null,
      appSystemTypeList: []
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
    init (treeId) {
      this.search = '';
      this.getTree(treeId);
    },
    onNodeClick (data) {
      /** 删除后或拖拽后比对 */
      this.treeIdTmp = data.id;
      this.$emit('dispatch', { action: this.$ActionTypes.EDIT, record: data });
    },
    /** 标准分类树 */
    async getTree (current) {
      const { data } = await api.getTree({ appSystemType: '' });
      if (data.code === 200) {
        const { operateBtn, tree } = data.data;

        this.actionButtons = Object.freeze(operateBtn);
        this.treeData = tree;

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
    },
    doAdd (evt, node, data) {
      evt.stopPropagation();
      this.$emit('dispatch', {
        action: this.$ActionTypes.ADD,
        record: {
          parentId: data.id,
          parentIds: `${data.parentIds},${data.id}`
        }
      });
    },
    /** 菜单树节点过滤 */
    filterNode (value, data) {
      if (!value) return true;

      return data.text.indexOf(value) !== -1;
    },
    /** 判断节点能否被拖拽 */
    allowDrag ({ data }) {
      return data.id !== 'root';
    },
    renderNodeContent (h, { node, data }) {
      const { type, text } = data;
      const { actionButtons } = this;

      return (
        <span class="t-custom-tree-node">
          <span class="tree-node-label">{text}</span>
          <span class="t-custom-tree-node-icons">
            {actionButtons.includes('add') && <svg-icon title="新增" size={14} iconClass="icon_new" onClick={(evt) => this.doAdd(evt, node, data)} />}
            {type !== 'root' && actionButtons.includes('remove') && <svg-icon title="删除" size={14} iconClass="icon_delete" onClick={(evt) => this.doRemove(evt, node, data)} />}
          </span>
        </span>
      );
    },
    async doRemove (evt, node, { id }) {
      evt.stopPropagation();

      this.$confirm('此操作将永久删除该数据, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        const { data } = await api.remove({ id });

        if (data.code === 200) {
          this.$message.success('数据删除成功！');

          const update = id === this.treeIdTmp;

          this.init(update ? null : this.treeIdTmp);
          this.$emit('after-remove', update);
        } else {
          this.$message.error(data.msg);
        }
      }).catch(() => {
        this.$message.info('已取消删除！');
      });
    },
    /** 拖拽 */
    async onNodeDrop (sourceNode, targetNode, moveType) {
      sourceNode = sourceNode.data;
      targetNode = targetNode.data;

      /** 拖拽类型 */
      if (moveType === 'before') {
        moveType = 'prev';
      }
      if (moveType === 'after') {
        moveType = 'next';
      }

      if (targetNode.type === '0' && (moveType === 'prev' || moveType === 'next')) {
        this.$message(`“${sourceNode.text}”节点不能拖拽到跟节点外！`);
      }

      try {
        const { data } = await api.dragDrop({
          targetId: targetNode.id,
          sourceId: sourceNode.id,
          sourceType: sourceNode.type,
          targetType: targetNode.type,
          moveType
        });

        if (data.code === 200) {
          this.$message.success('操作成功！');
          this.init(sourceNode.id);
        }
      } catch (e) {}
    }
  }
};
