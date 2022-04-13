import api from '@/api/back/user';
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
      formData: {}
    };
  },
  computed: {
    rules () {
      return {
        username: [
          validateRequired()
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
    doSave () {
      this.$refs.elForm.validate(async valid => {
        if (valid) {
          try {
            const { data } = await api.save(this.formData);

            if (data.code === 200) {
              this.$message.success('保存成功!');
              this.$emit('after-save');
            } else {
              this.$message.error(data.msg);
            }
          } catch (e) {}
        }
      });
    }
  }
};
