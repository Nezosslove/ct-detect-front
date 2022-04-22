import api from '@/api/back/menu';
import { validateRequired } from '@/common/js/shared';

export default {
  data () {
    return {
      formData: {},
      dictionaryList: [],
      params: {}
    };
  },
  computed: {
    rules () {
      const { type } = this.formData;

      return {
        code: [
          validateRequired(),
          ['0', '1'].includes(type) ? {
            validator: this.validateUniqueness(api.validateCode),
            message: '该编码已存在',
            trigger: 'blur'
          } : {}
        ],
        name: [
          validateRequired()
        ]
      };
    }
  },
  methods: {
    init (params) {
      if (params.action === this.$ActionTypes.ADD) {
        this.doAdd(params.record);
      } else {
        this.doEdit(params.record);
      }
    },
    fmtResult (result, baseData = {}) {
      const { dictionaryList, entity } = result;

      this.dictionaryList = Object.freeze(dictionaryList);

      entity.operateBtns = entity.operateBtns ? entity.operateBtns.split(',') : [];

      this.formData = Object.assign({}, entity, baseData);
    },
    async doAdd ({ parentId, parentIds }) {
      try {
        const { data } = await api.add({ parentId, parentIds });
        if (data.code === 200) {
          this.fmtResult(data.data, {
            parentId,
            parentIds,
            effectiveFlag: true,
            type: '0'
          });
        }
      } catch (e) {}
    },
    async doEdit ({ id }) {
      try {
        const { data } = await api.edit({ id });
        if (data.code === 200) {
          this.fmtResult(data.data);
        }
      } catch (e) {}
    },
    fmtRequest (formData) {
      return {
        ...formData,
        operateBtns: formData.operateBtns.join(',')
      };
    },
    async doSave () {
      try {
        this.$refs.elForm.validate(async (valid) => {
          if (valid) {
            const { data } = await api.save(this.fmtRequest(this.formData));

            if (data.code === 200) {
              this.$message.success('操作成功！');

              const { id } = data.data.entity || {};

              this.$emit('after-save', id);
            } else {
              this.$message.error(data.msg);
            }
          }
        });
      } catch (e) {}
    },
    onTypeChange () {
      this.$refs.elForm.validateField('code');
    },
    validateUniqueness (api) {
      return async (rule, value, callback) => {
        try {
          const { id, type } = this.formData;
          const { data } = await api({ code: value, id, type });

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
