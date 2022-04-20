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
          validateRequired()
        ],
        code: [
          validateRequired()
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
  created () {
    this.getAppTypeDict();
  },
  methods: {
    init ({ action, record } = {}) {
      const { $ActionTypes } = this;

      this.$nextTick(() => {
        const form = this.$refs.crudForm;

        if (form) {
          form.clearValidate();
          form.resetFields();
        }
      });

      switch (action) {
        case $ActionTypes.SHOW:
          this.doShow(record.id);
          break;
        case $ActionTypes.ADD:
          this.doAdd(record.id);
          break;
        case $ActionTypes.EDIT:
          this.doEdit(record.id);
          break;
        case $ActionTypes.RESET_PASSWORD:
          this.disabled = false;
          break;
      }
    },
    /** 獲取APP類型 */
    async getAppTypeDict () {
      try {
        const { data } = await api.getDictionary({ value: 'appSystemType' });
        if ([200, 201].includes(data.code)) {
          this.appSystemTypeList = data.data;
        }
      } catch (e) {}
    },
    async doAdd (id) {
      try {
        const { data } = await api.add({ parentId: id });
        if ([200, 201].includes(data.code)) {
          const { entity, ...rest } = data.data;

          this.fmtResult({ ...rest, entity: { ...entity, appSystemType: 'android' } });
          this.disabled = false;
        }
      } catch (e) {}
    },
    async doShow (id) {
      try {
        const { data } = await api.show({ id });
        if ([200, 201].includes(data.code)) {
          this.fmtResult(data.data);
          this.disabled = true;
        }
      } catch (e) {}
    },
    async doEdit (id) {
      try {
        const { data } = await api.edit({ id });
        if (data.code === this.$constant.responseCode.OK) {
          this.fmtResult(data.data);
          this.disabled = false;
        }
      } catch (e) {}
    },
    fmtResult ({ entity, roles, users }) {
      this.formData = entity || {};
      this.roleTree = roles;
      this.userTree = users;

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
          if (data.code === 201) {
            this.$refs.uploader.handleConfirm();
            this.$message.success('保存成功！');
            this.formData = {};
            this.$emit('refresh');
          } else {
            this.$message.error(data.msg);
          }
        }
        this.isLoading = false;
      });
    },
    handleItemUploadSuccess ({ serverFilename }) {
      this.formData.url = `/supervisionstatic/${serverFilename}`;
    },
    handleTypeChange () {
      const elTree = this.$refs.elTree;

      elTree && elTree.setCheckedKeys([]);
    }
  }
};
