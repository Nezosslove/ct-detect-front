import api from '@/api/back/role';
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
      maxSteps: 3,
      currentStep: 1,
      disabled: true,
      formData: {},
      setting: {},
      dataSource: [],
      showAssociatedUsersDialog: false,
      search: '',
      userList: [],
      selectedUserList: [],
      selectedNodes: [],
      checkAll: false,
      isIndeterminate: false,
      userIds: []
    };
  },
  computed: {
    isShowAction ({ params, $ActionTypes }) {
      return params && params.action === $ActionTypes.SHOW;
    },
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
    },
    enableCancelButton ({ currentStep }) {
      return currentStep === 1;
    },
    enablePrevButton ({ currentStep }) {
      return currentStep !== 1;
    },
    enableNextButton ({ currentStep }) {
      return currentStep !== 3;
    },
    enableSaveButton ({ currentStep, disabled }) {
      return currentStep === 3 && !disabled;
    },
    enableCloseButton ({ currentStep, disabled }) {
      return currentStep === 3 && disabled;
    },
    usersFilter ({ search, userList }) {
      if (search && search.trim()) {
        return userList.filter(({ username, phone }) => {
          return (username && username.includes(search)) || (phone && phone.includes(search));
        });
      }
      return userList.sort((a, b) => (a.sortOrder - b.sortOrder));
    }
  },
  created () {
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
    async getUsers (id) {
      try {
        const { data } = await api.listUserJson({ id });

        if (data.code === 200) {
          const { selectUsers, allUsers } = data.data;

          this.selectedUserList = selectUsers || [];
          this.userList = allUsers || [];
        }
      } catch (e) {}
    },
    fmtResult (result) {
      const { entity, list } = result;
      const { userIds } = entity;

      entity.userIds = userIds ? userIds.split(',') : [];

      this.getUsers(entity.id);

      this.formData = entity;
      this.dataSource = list;
    },
    async doShow ({ id }) {
      try {
        const { data } = await api.show({ id });

        if (data.code === 200) {
          this.fmtResult(data.data);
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
    onRegister () {
      if (this.disabled) {
        this.$refs.proxyTree.setDisableCheckbox();
      }
    },
    onClose () {
      this.$emit('close');
    },
    onCancel () {
      this.onClose();
    },
    onPrev () {
      if (this.currentStep > 1) {
        this.currentStep--;
      }
    },
    onNext () {
      if (this.currentStep < this.maxSteps) {
        if (this.currentStep === 1) {
          return this.$refs.elForm.validateField('name', msg => {
            if (msg) {
              return false;
            }
            this.currentStep++;
          });
        }
        this.currentStep++;
      }
    },
    fmtRequest (formData) {
      const _formData = { ...formData };

      _formData.permitDetailList = this.selectedNodes.map(({ id, type, actionUrl }) => {
        return { id, type, url: actionUrl };
      });

      const selectedUserList = this.selectedUserList.sort((a, b) => (a.sortOrder - b.sortOrder));

      _formData.userIds = selectedUserList.map(item => item.id).join(',');

      return _formData;
    },
    async doSave () {
      try {
        const { data } = await api.save(this.fmtRequest(this.formData));

        if (data.code === 200) {
          this.$message.success('保存成功!');
          this.$emit('after-save');
        } else {
          this.$message.error(data.msg);
        }
      } catch (e) {}
    },
    onChange (nodes) {
      this.selectedNodes = Object.freeze(nodes);
    },
    onCheckUserChange (value) {
      const checkedCount = value.length;

      this.checkAll = checkedCount === this.userList.length;
      this.isIndeterminate = checkedCount > 0 && checkedCount < this.userList.length;
    },
    /** 全选方法 */
    onCheckAllChange (value) {
      if (value) {
        this.userIds = this.userList.map(item => item.id);
      } else {
        this.userIds = [];
      }
      this.isIndeterminate = false;
    },
    onSure () {
      const { userList, userIds, selectedUserList } = this;

      userList.forEach((item, index) => {
        if (userIds.includes(item.id)) {
          selectedUserList.push(item);
          userList.splice(index, 1);
        }
      });

      this.selectedUserList = selectedUserList.sort((a, b) => (a.sortOrder - b.sortOrder));
      this.showAssociatedUsersDialog = false;
    },
    onUserDelete (user, index) {
      this.userList.push(user);
      this.selectedUserList.splice(index, 1);
    },
    async validateDeptName (rule, value, callback) {
      try {
        const { data } = await api.validateRoleName({ id: this.formData.id, name: value });

        if (data.code === 200) {
          if (data.data) {
            callback();
          } else {
            callback(rule.message);
          }
        }
      } catch (e) {}
    },
    openAssociatedUsersDialog () {
      this.search = '';
      this.userIds = [];
      this.showAssociatedUsersDialog = true;
    }
  }
};
