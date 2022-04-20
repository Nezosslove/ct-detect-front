import api from '@/api/back/workbench';

export default {
  data () {
    return {
      treeData: [],
      defaultProps: {
        children: 'children',
        label: 'text'
      },
      currentNode: null,
      hoverId: '',
      appSystemTypeList: []
    };
  },
  created () {
    this.init();
  },
  methods: {
    init () {
      this.getTree();
    },
    onNodeClick (node) {
      this.$emit('dispatch', { action: this.$ActionTypes.EDIT, record: node });
    },
    /** 标准分类树 */
    async getTree () {
      const { data } = await api.getTree({ appSystemType: '' });
      if ([200, 201].includes(data.code)) {
        this.treeData = data.data.ztreeList;
        this.$emit('dispatch', { action: this.$ActionTypes.EDIT, record: this.treeData[0] });
        this.$nextTick(() => {
          this.$refs.elTree.setCurrentKey(this.treeData[0].id);
        });
      }
    },
    renderNodeContent (h, { node, data }) {
      return h('div', {
        class: 'decorator-tree-node',
        on: {
          mouseenter: () => {
            this.hoverId = node.id;
          },
          mouseleave: () => {
            this.hoverId = null;
          }
        }
      }, [
        h('span', data.text),
        (node.isCurrent || this.hoverId === node.id) && h('span', {
          class: 'action'
        }, [
          h('i', {
            on: {
              click: evt => {
                evt.stopPropagation();
                this.$emit('dispatch', { action: this.$ActionTypes.ADD, record: data });
              }
            }
          }, '新增'),
          data.id !== 'root' && h('i', {
            on: {
              click: evt => {
                evt.stopPropagation();
                this.doRemove(data.id);
              }
            }
          }, '删除')
        ])
      ]);
    },
    async doRemove (id) {
      this.$confirm('此操作将永久删除该数据, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        const { data } = await api.remove({ id });
        if ([200, 201].includes(data.code)) {
          this.$message.success('数据删除成功！');
          this.init();
        }
      }).catch(() => {
        this.$message.info('已取消删除！');
      });
    },
    /** 拖拽 */
    async handleNodeDropFn (sourceNode, targetNode, inner) {
      sourceNode = sourceNode.data;
      targetNode = targetNode.data;

      // 拖拽类型
      let moveType = inner;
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

        if (data.code === this.$constant.responseCode.OK) {
          //
        }
      } catch (e) {}
    }
  }
};
