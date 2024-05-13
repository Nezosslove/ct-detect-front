import api from '@/api/test-and-detection/instrument';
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
      disabled: true,
      formData: {},
      isLoading: false,
      deptList: []
    };
  },
  computed: {
    isShowAction ({ params, $ActionTypes }) {
      return params && params.action === $ActionTypes.SHOW;
    },
    rules () {
      return {
        name: [
          validateRequired()
        ],
        code: [
          validateRequired(),
          {
            required: true,
            validator: this.validateCode,
            message: '该编号已存在',
            trigger: 'blur'
          }
        ],
        deptId: [
          validateRequired('change')
        ]
      };
    },
    enableCancelButton ({ currentStep }) {
      return currentStep === 1;
    },
    enableSaveButton ({ currentStep, disabled }) {
      return currentStep === 3 && !disabled;
    },
    enableCloseButton ({ currentStep, disabled }) {
      return currentStep === 3 && disabled;
    }
  },
  created () {
    this.getTree();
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
    async getTree () {
      try {
        const { data } = await api.getTree();

        if (data.code === 200) {
          this.deptList = data.data.tableList;
        }
      } catch (e) {}
    },
    fmtResult (result) {
      const { entity } = result;

      this.formData = entity;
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
    async doSave () {
      this.$refs.elForm.validate(async (valid) => {
        if (valid) {
          this.isLoading = true;

          const { data } = await api.save(this.formData);

          if (data.code === 200) {
            this.$message.success('保存成功!');
            this.$emit('after-save');
          } else {
            this.$message.error(data.msg);
            this.isLoading = false;
          }
        } else {
          this.isLoading = false;
        }
      });
    },
    onChange (nodes) {
      this.selectedNodes = Object.freeze(nodes);
    },
    async validateCode (rule, value, callback) {
      try {
        const { data } = await api.validateCode({ id: this.formData.id, code: value });

        if (data.code === 200) {
          if (data.data) {
            callback();
          } else {
            callback(new Error(rule.message));
          }
        }
      } catch (e) {}
    },
    filterTreeNode () {
      return true;
    }
  }
};
