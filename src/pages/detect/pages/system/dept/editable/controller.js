import api from '@/api/back/dept';
import { validateRequired } from '@/common/js/shared';

export default {
  props: {
    params: {
      type: Object,
      default: () => ({})
    }
  },
  data () {
    return {
      isAdjust: false,
      formData: {},
      moveTreeNodeMeta: {},
      setting: {},
      dataSource: []
    };
  },
  computed: {
    rules () {
      return {
        name: [
          validateRequired(),
          {
            required: true,
            validator: this.validateDeptName,
            message: '该部门名称已存在',
            trigger: 'blur'
          }
        ]
      };
    }
  },
  created () {
    this.init(this.params);
  },
  methods: {
    init ({ action, record } = {}) {
      const { $ActionTypes } = this;

      switch (action) {
        case $ActionTypes.ADD:
          this.doAdd(record);
          break;
        case $ActionTypes.EDIT:
          this.doEdit(record);
          break;
        case $ActionTypes.ADJUST:
          this.doAdjust();
          break;
      }
    },
    async doAdd (record) {
      try {
        const { data } = await api.add();

        if (data.code === 200) {
          const { entity } = data.data;

          if (record) {
            Object.assign(entity, {
              parentId: record.id,
              parentName: record.text,
              parentIds: `${record.parentIds},${record.id}`
            });
          }

          this.formData = entity;
        }
      } catch (e) {}
    },
    async doEdit (record) {
      try {
        const { data } = await api.edit({ id: record.id });

        if (data.code === 200) {
          this.formData = data.data.entity;
        }
      } catch (e) {}
    },
    doSave () {
      if (this.isAdjust) {
        this.doSaveAdjust();
      } else {
        this.doSaveForm();
      }
    },
    doSaveForm () {
      this.$refs.elForm.validate(async valid => {
        if (valid) {
          const { data } = await api.save(this.formData);

          if (data.code === 200) {
            this.$message.success('保存成功');
            this.$emit('after-save');
          } else {
            this.$message.error(data.msg);
          }
        }
      });
    },
    async doSaveAdjust () {
      const { treeNodes, targetNode, moveType } = this.movedNodeData || {};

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
        this.$emit('after-save');
      } else {
        this.$message.error(data.msg);
      }
    },
    doAdjust () {
      this.isAdjust = true;
      this.getTree();
    },
    async getTree () {
      const { data } = await api.getTree({});

      if (data.code === 200) {
        this.dataSource = data.data.list || [];
      }
    },
    async validateDeptName (rule, value, callback) {
      try {
        const { data } = await api.validateDeptName({ id: this.formData.id, name: value });

        if (data.code === 200) {
          if (data.data) {
            callback();
          } else {
            callback(rule.message);
          }
        }
      } catch (e) {}
    },
    onNodeDrop (event, treeId, treeNodes, targetNode, moveType) {
      this.movedNodeData = { treeNodes, targetNode, moveType };
    }
  }
};
