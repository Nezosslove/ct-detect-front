import api from '@/api/test-and-detection/origin-record-export';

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
      formData: {}
    };
  },
  computed: {
    rules () {
      return {};
    }
  },
  async created () {
    this.init(this.params);
  },
  methods: {
    init ({ action, record } = {}) {
      const { $ActionTypes } = this;

      switch (action) {
        case $ActionTypes.EDIT:
          this.doEdit(record);
          break;
      }
    },
    fmtResult (result, { taskRegisterId }) {
      const { entity } = result;

      this.formData = Object.assign({ taskRegisterId }, entity);
    },
    async doEdit ({ id }) {
      try {
        const { data } = await api.edit({ taskRegisterId: id });

        if (data.code === 200) {
          this.fmtResult(data.data, { taskRegisterId: id });
          this.disabled = false;
        }
      } catch (e) {}
    },
    doSave () {
      this.$refs.elForm.validate(async valid => {
        if (valid) {
          const { data } = await api.save(this.formData);

          if (data.code === 200) {
            this.$message.success('保存成功!');
            this.$emit('after-save');
          } else {
            this.$message.error(data.msg);
          }
        }
      });
    }
  }
};
