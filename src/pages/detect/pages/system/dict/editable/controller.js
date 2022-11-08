import api from '@/api/back/dict';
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
      formData: {},
      useModule: ''
    };
  },
  computed: {
    isListDict () {
      return this.useModule === 'listDict';
    },
    rules () {
      if (this.isListDict) {
        return {
          displayValue: [
            validateRequired(),
            {
              validator: this.validateUniqueness(api.validateDisplayValue, 'displayValue'),
              message: '该隐藏值已存在',
              trigger: 'blur'
            }
          ],
          displayName: [
            validateRequired(),
            {
              validator: this.validateUniqueness(api.validateDisplayName, 'displayName'),
              message: '该显示值已存在',
              trigger: 'blur'
            }
          ],
          effectiveFlag: [
            validateRequired()
          ]
        };
      }
      return {
        value: [
          validateRequired(),
          {
            validator: this.validateUniqueness(api.validateValue, 'value'),
            message: '该编码值已存在',
            trigger: 'blur'
          }
        ],
        name: [
          validateRequired(),
          {
            validator: this.validateUniqueness(api.validateName, 'name'),
            message: '该名称已存在',
            trigger: 'blur'
          }
        ]
      };
    }
  },
  methods: {
    init (params = {}, useModule) {
      this.useModule = useModule;

      if (useModule === 'listDict') {
        if (params.action === this.$ActionTypes.ADD) {
          const { text, code, parentId, parentIds } = params.record;

          this.doAdd({ parentId, type: '0' }, {
            parentId,
            parentIds,
            name: text,
            value: code
          });
        } else {
          this.doEdit(params.record);
        }
      } else {
        if (params.action === this.$ActionTypes.ADD) {
          this.doAdd(params.record);
        } else {
          this.doEdit(params.record);
        }
      }
    },
    async doAdd ({ parentId, type }, baseData = {}) {
      try {
        const { data } = await api.add({ parentId, type });
        if (data.code === 200) {
          this.formData = Object.assign({}, data.data.entity, baseData);
        }
      } catch (e) {}
    },
    async doEdit ({ id }) {
      try {
        const { data } = await api.edit({ id });
        if (data.code === 200) {
          this.formData = data.data.entity;
        }
      } catch (e) {}
    },
    /** 校验唯一性 */
    validateUniqueness (api, field) {
      const params = {
        id: this.formData.id || ''
      };

      if (['displayValue', 'displayName'].includes(field)) {
        params.value = this.formData.value;
      }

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
    },
    async doSave () {
      this.$refs.elForm.validate(async (valid) => {
        if (valid) {
          try {
            const { data } = await api.save(this.formData);

            if (data.code === 200) {
              const { id } = data.data.treeNode || {};

              this.$emit('after-save', id);
            } else {
              this.$message.error(data.msg);
            }
          } catch (e) {}
        }
      });
    }
  }
};
