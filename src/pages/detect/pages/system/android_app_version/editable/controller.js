import api from '@/api/back/android_app_version';
import { validateRequired, validateVersionNumAndroidFn, validateVersionNameAndroidFn } from '@/common/js/shared';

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
      roleTree: [],

      token: null,
      timer: null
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
          { validator: validateVersionNumAndroidFn, trigger: 'blur' }
        ],
        versionName: [
          validateRequired(),
          { validator: validateVersionNameAndroidFn, trigger: 'blur' }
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
    await this.getToken();
  },
  beforeDestroy () {
    clearInterval(this.timer);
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

    onUploadSuccess (data) {
      // 成功回调比更新 sessionId 的早，需要延迟
      // setTimeout(async () => {
      //   await this.getPreviewUrl(this.formData.sessionId);
      // }, 100);

      this.timer = setInterval(async () => {
        await this.getPreviewUrl(this.formData.sessionId);
      }, 1000);
    },
    // 获取链接需要的
    async getToken () {
      const { data } = await api.token();
      if (data.code === 200) {
        this.token = data.data;
      }
    },
    async getPreviewUrl (sessionId) {
      if (sessionId) {
        const { data } = await api.getPreviewUrl({ dt: this.token, sessionId }, true);
        if (data.code === 200) {
          clearInterval(this.timer);
          this.$set(this.formData, 'downloadLink', data.data.url || '');
          // this.formData.downloadLink = data.data.url || '';
          console.log('this.formData.downloadLink', this.formData.downloadLink);
        }
      }
    },

    // 权限
    handleTypeChange () {
      const elTree = this.$refs.elTree;

      elTree && elTree.setCheckedKeys([]);
    }
  }
};
