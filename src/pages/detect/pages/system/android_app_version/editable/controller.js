import api from '@/api/back/android_app_version';
import { validateRequired, validateVersionNameFn } from '@/common/js/shared';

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
      formData: {},
      operateBtn: [],
      isLoading: false,

      treeType: '',
      defaultProps: {
        children: 'children',
        label: 'text'
      },
      userTree: [],
      roleTree: []
    };
  },
  computed: {
    rules () {
      return {
        platform: [
          validateRequired()
        ],
        versionNum: [
          validateRequired(),
          { validator: validateVersionNameFn, trigger: 'blur' }
        ],
        versionName: [
          validateRequired()
        ],
        updateContent: [
          validateRequired()
        ],
        isForce: [
          validateRequired('change')
        ],
        downloadLink: [
          validateRequired()
        ],
        scopeType: [
          validateRequired('change')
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
  async created () {
    this.init(this.params);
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
    fmtResult (result) {
      const { operateBtn, entity, userTree, roleTree } = result;
      this.operateBtn = operateBtn;
      // this.userTree = userTree || [];
      // this.roleTree = roleTree || [];
      this.userTree = userTree ? userTree.sort((a, b) => a.text.localeCompare(b.text)) : [];
      this.roleTree = roleTree ? roleTree.sort((a, b) => a.text.localeCompare(b.text)) : [];
      // this.userTree = userTree ? userTree.sort((a, b) => {
      //   const reg = /[a-zA-Z0-9]/;
      //   if (reg.test(a.text) || reg.test(b.text)) {
      //     if (a.text > b.text) {
      //       return 1;
      //     } else if (a.text < b.text) {
      //       return -1;
      //     } else {
      //       return 0;
      //     }
      //   } else {
      //     return a.text.localeCompare(b.text);
      //   }
      // }) : [];
      // this.roleTree = roleTree ? roleTree.sort((a, b) => {
      //   const reg = /[a-zA-Z0-9]/;
      //   if (reg.test(a.text) || reg.test(b.text)) {
      //     if (a.text > b.text) {
      //       return 1;
      //     } else if (a.text < b.text) {
      //       return -1;
      //     } else {
      //       return 0;
      //     }
      //   } else {
      //     return a.text.localeCompare(b.text);
      //   }
      // }) : [];
      this.formData = entity;

      const { scopeType, userIds, roleIds } = entity;

      if (scopeType === '0') {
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
        }, 100);
      }
    },
    fmtRequest (formData, treeType) {
      let userIds = '';
      let roleIds = '';

      if (formData.scopeType === '0') {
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
    async doShow ({ id }) {
      try {
        const { data } = await api.show({ id });

        if (data.code === 200) {
          this.fmtResult(data.data);
          this.disabled = true;
        }
      } catch (e) {}
    },
    async doAdd () {
      try {
        const { data } = await api.add();

        if (data.code === 200) {
          this.fmtResult(data.data);
          this.disabled = false;
        }
      } catch (e) {}
    },
    async doEdit ({ id }) {
      try {
        const { data } = await api.edit({ id });

        if (data.code === 200) {
          this.fmtResult(data.data);
          this.disabled = false;
        }
      } catch (e) {}
    },
    doSave () {
      this.$refs.elForm.validate(async valid => {
        if (valid) {
          this.$refs.ctUploader.handleConfirm();
          const { data } = await api.save(this.fmtRequest(this.formData, this.treeType));

          if (data.code === 200) {
            this.$message.success('保存成功!');
            this.$emit('after-save');
          } else {
            this.$message.error(data.msg);
          }
        }
      });
    },

    // 权限
    handleTypeChange () {
      const elTree = this.$refs.elTree;

      elTree && elTree.setCheckedKeys([]);
    }
  }
};
