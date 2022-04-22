import api from '@/api/back/workbench';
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
      disabled: false,
      defaultProps: {
        children: 'children',
        label: 'text'
      },
      formData: {},
      appSystemTypeList: [],
      userTree: [],
      roleTree: [],
      treeType: '',
      isLoading: false
    };
  },
  computed: {
    rules () {
      return {
        name: [
          validateRequired(),
          {
            validator: this.validateUniqueness(api.validateName, 'name'),
            message: '该名称已存在',
            trigger: 'blur'
          }
        ],
        code: [
          validateRequired(),
          {
            validator: this.validateUniqueness(api.validateCode, 'code'),
            message: '该编码已存在',
            trigger: 'blur'
          }
        ],
        appSystemType: [
          validateRequired()
        ],
        icon: [
          validateRequired()
        ],
        isShow: [
          validateRequired()
        ]
      };
    },
    treeData ({ treeType, userTree, roleTree }) {
      if (treeType === 'role') {
        return roleTree;
      }

      if (treeType === 'user') {
        return userTree;
      }

      return [];
    }
  },
  methods: {
    init ({ action, record } = {}) {
      const { $ActionTypes } = this;

      switch (action) {
        case $ActionTypes.SHOW:
          this.doShow(record);
          break;
        case $ActionTypes.ADD:
          this.doAdd(record);
          break;
        case $ActionTypes.EDIT:
          this.doEdit(record);
          break;
      }
    },
    async doAdd ({ parentId, parentIds }) {
      try {
        const { data } = await api.add({ parentId, parentIds });
        if (data.code === 200) {
          const { entity, ...rest } = data.data;

          this.fmtResult({
            ...rest,
            entity: {
              ...entity,
              appSystemType: 'android',
              parentId,
              parentIds
            }
          });
          this.disabled = false;
        }
      } catch (e) {}
    },
    async doShow ({ id }) {
      try {
        const { data } = await api.show({ id });

        if (data.code === 200) {
          this.fmtResult(data.data);
          this.disabled = true;
        }
      } catch (e) {}
    },
    async doEdit ({ id }) {
      try {
        const { data } = await api.edit({ id });
        if (data.code === this.$constant.responseCode.OK) {
          this.fmtResult(data.data);
          this.disabled = false;
        }
      } catch (e) {}
    },
    fmtResult ({ appSystemTypeList, roles, users, entity }) {
      this.formData = entity || {};
      this.roleTree = roles;
      this.userTree = users;
      this.appSystemTypeList = Object.freeze(appSystemTypeList);

      const { scopeType, userIds, roleIds } = entity;

      if (scopeType === '1') {
        let checkNodes = [];

        if (userIds) {
          this.treeType = 'user';
          checkNodes = userIds.split(',');
        }

        if (roleIds) {
          this.treeType = 'role';
          checkNodes = roleIds.split(',');
        }

        setTimeout(() => {
          const elTree = this.$refs.elTree;

          elTree && elTree.setCheckedKeys(checkNodes || []);
        }, 1000);
      }
    },
    fmtRequest (formData, treeType) {
      let userIds = '';
      let roleIds = '';

      if (formData.scopeType === '1') {
        const checkedNodes = this.$refs.elTree.getCheckedNodes() || [];

        if (checkedNodes.length === 0) {
          this.isLoading = false;
          return this.$message.warning('请勾选用户或角色');
        }

        const ids = checkedNodes.map(item => item.id).join(',');

        if (treeType === 'role') {
          roleIds = ids;
        }

        if (treeType === 'user') {
          userIds = ids;
        }
      }

      return {
        ...formData,
        userIds,
        roleIds
      };
    },
    doSave () {
      this.isLoading = true;

      this.$refs.elForm.validate(async valid => {
        if (valid) {
          const { data } = await api.save(this.fmtRequest(this.formData, this.treeType));
          if (data.code === 200) {
            this.$refs.uploader.handleConfirm();
            this.$message.success('保存成功！');

            const { id } = data.data.entity || {};

            this.$emit('after-save', id);
          } else {
            this.$message.error(data.msg);
          }
        }
        this.isLoading = false;
      });
    },
    handleItemUploadSuccess ({ serverFilename }) {
      this.formData.url = `/default/${serverFilename}`;
    },
    handleTypeChange () {
      const elTree = this.$refs.elTree;

      elTree && elTree.setCheckedKeys([]);
    },
    /** 校验唯一性 */
    validateUniqueness (api, field) {
      const params = {
        id: this.formData.id || ''
      };

      return async (rule, value, callback) => {
        try {
          const { data } = await api({ ...params, [field]: value });

          if (data.code === 200) {
            if (data.data) {
              callback();
            } else {
              callback(rule.message);
            }
          }
        } catch (e) {}
      };
    }
  }
};
