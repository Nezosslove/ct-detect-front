import api from '@/api/back/company';
import { validateRequired } from '@/common/js/shared';

export default {
  data () {
    return {
      formData: {}
    };
  },
  computed: {
    rules () {
      return {
        companyName: [
          validateRequired()
        ]
      };
    }
  },
  created () {
    this.init();
  },
  methods: {
    async init () {
      try {
        const { data } = await api.edit();

        if (data.code === 200) {
          this.formData = data.data.entity;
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
