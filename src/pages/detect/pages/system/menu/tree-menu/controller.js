import api from '@/api/back/menu';

export default {
  data () {
    return {
      dataSource: [],
      defaultProps: {
        children: 'children',
        label: 'name'
      },
      actionButtons: [],
      defaultExpandedKeys: [],
      search: ''
    };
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
  mounted () {
    this.init();
  },
  methods: {
    init (current) {
      this.search = '';
      this.getTree(current);
    },
    getDefaultExpandedKeys (data) {
      const defaultExpandedKeys = [];
      const getKeys = (data) => {
        if (!data || data.length === 0) {
          return defaultExpandedKeys;
        }

        for (const item of data) {
          const { type, id, children } = item;

          if (type !== '2') {
            if (children && children.every(item => item.type === '2')) {
              continue;
            }

            defaultExpandedKeys.push(id);

            getKeys(children);
          }
        }
        return defaultExpandedKeys;
      };

      return getKeys(data);
    },
    async getTree (current) {
      const { data } = await api.getTree({});
      if (data.code === 200) {
        const { operateBtn, list } = data.data;

        this.defaultExpandedKeys = Object.freeze(this.getDefaultExpandedKeys(list));
        this.actionButtons = Object.freeze(operateBtn || []);
        this.dataSource = Object.freeze(list || []);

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
    onNodeClick (data) {
      if (data.id !== 'root') {
        /** 删除后或拖拽后比对 */
        this.treeIdTmp = data.id;
        this.$emit('dispatch', {
          action: this.$ActionTypes.EDIT,
          record: data
        });
      }
    },
    doAdd (evt, node, data) {
      evt.stopPropagation();

      this.$emit('dispatch', {
        action: this.$ActionTypes.ADD,
        record: {
          parentId: data.id,
          parentIds: data.id === 'root' ? `${data.id}` : `${data.parentIds},${data.id}`
        }
      });
    },
    doRemove (evt, node, data) {
      evt.stopPropagation();

      this.$confirm('此操作将会删除包括当前节点下面的所有子节点', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消'
      }).then(async () => {
        const { data: result } = await api.remove({ id: data.id });

        if (result.code === 200) {
          this.$message.success('删除成功');

          const update = data.id === this.treeIdTmp;

          this.init(update ? null : this.treeIdTmp);
          this.$emit('after-remove', update);
        } else {
          this.$message.error(result.msg);
        }
      });
    },
    /** 菜单树节点过滤 */
    filterNode (value, data) {
      if (!value) return true;

      return data.name.indexOf(value) !== -1;
    },
    /** 拖拽 */
    async onNodeDrop (sourceNode, targetNode, moveType) {
      sourceNode = sourceNode.data;
      targetNode = targetNode.data;

      if (moveType === 'before') {
        moveType = 'prev';
      }

      if (moveType === 'after') {
        moveType = 'next';
      }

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
    },
    /** 判断节点能否被拖拽 */
    allowDrag ({ data }) {
      return !(data.id === 'root' || data.type === '2');
    },
    /** 拖拽时判定目标节点能否被放置 */
    allowDrop (draggingNode, dropNode, moveType) {
      const { id: draggingNodeId, type: draggingNodeType } = draggingNode.data;
      const { id: dropNodeId, type: dropNodeType } = dropNode.data;

      /** 0 => 菜单节点, 1 => 系统节点, 2 => url节点, */
      const RootNodeType = 'root';
      const SystemNodeType = '1';
      const ModuleNodeType = '0';

      if (draggingNodeType === ModuleNodeType) {
        if (dropNodeType === SystemNodeType) {
          /** 菜单节点只能拖拽至系统节点下 */
          return moveType === 'inner';
        }
        return dropNodeId !== RootNodeType;
      }

      if (draggingNodeType === SystemNodeType) {
        if (dropNodeType === ModuleNodeType) {
          return false;
        }

        if (dropNodeType === SystemNodeType) {
          return moveType !== 'inner';
        }

        if (draggingNodeId === RootNodeType) {
          return moveType === 'inner';
        }
      }

      return true;
    },
    renderNodeContent (h, { node, data }) {
      const { type, id, icon, name } = data;
      const { actionButtons } = this;

      return (
        <span class="t-custom-tree-node">
          {type === '0' && icon && <svg-icon size={14} iconClass={icon} />}
          {type === '1' && <svg-icon size={14} iconClass="system" />}
          {type === '2' && <svg-icon size={14} iconClass="url" />}
          <span class="tree-node-label">{name}</span>
          <span class="t-custom-tree-node-icons">
            {type !== '2' && actionButtons.includes('add') && <svg-icon title="新增" size={14} iconClass="icon_new" onClick={(evt) => this.doAdd(evt, node, data)} />}
            {id !== 'root' && actionButtons.includes('remove') && <svg-icon title="删除" size={14} iconClass="icon_delete" onClick={(evt) => this.doRemove(evt, node, data)} />}
          </span>
        </span>
      );
    }
  }
};
