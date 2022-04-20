import api from '@/api/back/user';
import { validateRequired, validatePassword } from '@/common/js/shared';
import JSEncrypt from 'jsencrypt/bin/jsencrypt';

export default {
  props: {
    params: {
      type: Object,
      default: () => ({})
    }
  },
  data () {
    /** 密钥对生成 http://web.chacuo.net/netrsakeypair */
    const publicKey = 'MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQDE9qTmEHxIyn8eq4lHenRZqMxH\n' +
      'cPfO3K9I8+dg9i/7E2UjOPq6EhaNLfAogdiEUD9Qv/dgcacDW+nti4RJ9K+tMLwj\n' +
      '86KFU4kXQzCql5VtsUYcRStGF9MjfOLdZhcS3At+AsLcx71v/pmUm0kAOK+unDak\n' +
      'Cvj3sMO3K6gWRDs32wIDAQAB';

    return {
      publicKey,
      disabled: true,
      formData: {},
      accountStatusList: [],
      deptList: [],
      roleList: []
    };
  },
  computed: {
    isAddAction ({ params, $ActionTypes }) {
      return params && params.action === $ActionTypes.ADD;
    },
    isResetPasswordAction ({ params, $ActionTypes }) {
      return params && params.action === $ActionTypes.RESET_PASSWORD;
    },
    rules () {
      return {
        username: [
          validateRequired()
        ],
        loginname: [
          validateRequired(),
          {
            validator: this.validateUniqueness(api.validateLoginName, 'loginname'),
            message: '该账号已存在',
            trigger: 'blur'
          }
        ],
        employeeNumber: [
          validateRequired(),
          {
            validator: this.validateUniqueness(api.validateEmployeeNumber, 'employeeNumber'),
            message: '该员工号已存在',
            trigger: 'blur'
          }
        ],
        status: [
          validateRequired('change')
        ],
        password: [
          validateRequired(),
          {
            validator: validatePassword,
            trigger: 'blur'
          }
        ],
        phone: [
          {
            validator: this.validateUniqueness(api.validatePhone, 'phone'),
            message: '该手机号已存在',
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
        case $ActionTypes.SHOW:
          this.doShow(record);
          break;
        case $ActionTypes.ADD:
          this.doAdd(record);
          break;
        case $ActionTypes.EDIT:
          this.doEdit(record);
          break;
        case $ActionTypes.RESET_PASSWORD:
          this.disabled = false;
          break;
      }
    },
    fmtResult (result) {
      const { accountStatusList = [], list, roleList, entity } = result;

      this.accountStatusList = Object.freeze(accountStatusList);
      this.deptList = Object.freeze(list);
      this.roleList = Object.freeze(roleList);

      const { roleIds, status } = entity;

      entity.roleIds = roleIds ? roleIds.split(',') : [];

      if (!status && accountStatusList[0]) {
        entity.status = accountStatusList[0].displayValue;
      }

      this.formData = entity;
    },
    fmtRequest (formData) {
      const _formData = {
        ...formData
      };

      _formData.roleIds = _formData.roleIds.join(',');

      if (this.isAddAction) {
        _formData.password = this.encrypt(_formData.password);
      }

      return _formData;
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
    doSave () {
      this.$refs.elForm.validate(async valid => {
        if (valid) {
          if (this.isResetPasswordAction) {
            await this.doSavePassword();
          } else {
            await this.doSaveForm();
          }
        }
      });
    },
    async doSaveForm () {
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
    async doSavePassword () {
      try {
        const password = this.encrypt(this.formData.password);
        const { data } = await api.resetPwd({ userIds: this.params.record, password });

        if (data.code === 200) {
          this.$message.success('重置成功!');
          this.$emit('after-save');
        } else {
          this.$message.error(data.msg);
        }
      } catch (e) {}
    },
    /** 校验唯一性 */
    validateUniqueness (api, field) {
      let valueIdKey = 'id';

      if (field === 'employeeNumber') {
        valueIdKey = 'userId';
      }

      return async (rule, value, callback) => {
        try {
          const { data } = await api({ [valueIdKey]: this.formData.id, [field]: value });

          if (data.code === 200) {
            if (data.data) {
              callback();
            } else {
              callback(rule.message);
            }
          }
        } catch (e) {}
      };
    },
    /** 加密 */
    encrypt (txt) {
      const encryptor = new JSEncrypt();

      encryptor.setPublicKey(this.publicKey);

      return encryptor.encrypt(txt);
    },
    filterTreeNode (treeNode) {
      return treeNode.type === 'dept';
    }
  }
};
