import api from '@/api/back/company';

export default {
  data () {
    return {
      formData: {}
    };
  },
  created () {
    this.init();
  },
  methods: {
    handleActions (action) {
      this.$emit('dispatch', { action, record: null });
    },
    async init () {
      try {
        const { data } = await api.show();

        if (data.code === 200) {
          this.formData = Object.freeze(data.data.entity);
        }
      } catch (e) {}
    }
  }
};
