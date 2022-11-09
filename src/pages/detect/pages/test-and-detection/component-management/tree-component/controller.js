import api from '@/api/test-and-detection/component-management';
import { validateRequired } from '@/common/js/shared';

export default {
  data () {
    return {
      currentAction: null,
      dataSource: [],
      treeData: [],
      selectedNode: null,
      formData: {},
      dialogTitle: '',
      showDialog: false,
      file: null,
      fileValue: '',
      importResult: null,
      isLoading: false
    };
  },
  computed: {
    disabled () {
      return this.selectedNode === null;
    },
    rules () {
      return {
        name: [
          validateRequired()
        ]
      };
    }
  },
  mounted () {
    this.init();
  },
  methods: {
    async init () {
      const { data } = await api.getTree({});

      if (data.code === 200) {
        this.dataSource = Object.freeze(data.data.ztreeList || []);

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
    handleActions (action) {
      const { $ActionTypes, selectedNode } = this;

      this.currentAction = action;
      this.importResult = null;

      if (action !== $ActionTypes.REMOVE) {
        this.showDialog = true;
      }

      switch (action) {
        case $ActionTypes.ADD:
          this.dialogTitle = '新增';
          this.doAdd(selectedNode);
          break;
        case $ActionTypes.EDIT:
          this.dialogTitle = '编辑';
          this.doEdit(selectedNode);
          break;
        case $ActionTypes.REMOVE:
          this.doRemove(selectedNode);
          break;
        case $ActionTypes.IMPORT:
          this.dialogTitle = '导入';
          this.doImport();
          break;
        case $ActionTypes.ADJUST:
          this.dialogTitle = '调整';
          break;
      }
    },
    onRegister (flag, zTreeObj) {
      if (flag === 1) {
        this.zTreeObj = zTreeObj;
      } else {
        this.zTreeObj2 = zTreeObj;
      }
    },
    setParentId (obj, node) {
      let pIds = '';

      if (node) {
        const { parentIds, id } = node;

        if (parentIds) {
          pIds = `${parentIds},${id}`;
        } else {
          pIds = id;
        }
      }
      obj.parentIds = pIds;
    },
    onTreeNodeChange (val, nodes) {
      this.setParentId(this.formData, nodes[0]);
    },
    onExpandAll (expand, flag) {
      if (flag === 1) {
        this.zTreeObj.expandAll(expand);
      } else {
        this.zTreeObj2.expandAll(expand);
      }
    },
    onNodeClick (event, treeId, treeNode) {
      this.selectedNode = treeNode;
    },
    async doAdd () {
      try {
        const { data } = await api.add();

        if (data.code === 200) {
          const { list, entity } = data.data;

          if (this.selectedNode && !entity.parentId) {
            entity.parentId = this.selectedNode.id;
            this.setParentId(entity, this.selectedNode);
          }

          this.treeData = list;
          this.formData = entity;
        }
      } catch (e) {}
    },
    async doEdit ({ id }) {
      try {
        const { data } = await api.edit({ id });

        if (data.code === 200) {
          const { list, entity } = data.data;

          this.treeData = list;
          this.formData = entity;
        }
      } catch (e) {}
    },
    async onNodeDrop (event, treeId, treeNodes, targetNode, moveType) {
      try {
        if (!treeNodes || !targetNode) {
          return this.$message.error('请选择节点!');
        }

        const sourceNodes = treeNodes[0];

        const { data } = await api.dragDrop({
          targetId: targetNode.id,
          sourceId: sourceNodes.id,
          sourceType: sourceNodes.type,
          targetType: targetNode.type,
          moveType
        });

        if (data.code === 200) {
          this.$message.success('保存成功');
          this.init();
        } else {
          this.$message.error(data.msg);
        }
      } catch (e) {}
    },
    doRemove (node) {
      if (!node || !node.id) {
        return this.$message.info('请先选择节点');
      }

      this.$confirm('此操作将永久删除被选中的数据, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        const { data } = await api.remove({ id: node.id });

        if (data.code === 200) {
          this.$message.success('删除成功!');
          this.selectedNode = null;
          await this.init();
        } else {
          this.$message.error(data.msg);
        }
      }).catch((e) => {});
    },
    async doSave (isImport) {
      if (isImport) {
        this.componentFileImport();
      } else {
        this.$refs.elForm.validate(async (valid) => {
          if (valid) {
            this.isLoading = true;

            const { data } = await api.save(this.formData);

            if (data.code === 200) {
              this.$message.success('保存成功!');
              this.showDialog = false;
              this.init();
            } else {
              this.$message.error(data.msg);
            }
          }
          this.isLoading = false;
        });
      }
    },
    doImport () {
      this.file = null;
      this.fileValue = '';
      this.importResult = null;
    },
    /** 下载模板 */
    async downloadTemplate () {
      try {
        const { data } = await api.getPublicURL({
          id: '75421fbfe62748239e573c10a286272b'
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
    /** 保存导入文件 */
    async componentFileImport () {
      const { file } = this;

      if (!file) {
        return this.$message.warning('请上传文件！');
      }

      this.isLoading = true;

      const formData = new FormData();
      formData.append('file', this.file);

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

      this.isLoading = false;
    }
  }
};
