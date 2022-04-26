import api from '@/api/back/record-sheet-category';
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
      moveTreeNodeMeta: {},
      setting: {},
      dataSource: []
    };
  },
  computed: {
    rules () {
      return {
        name: [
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
        case $ActionTypes.ADD:
          this.doAdd(record);
          break;
        case $ActionTypes.EDIT:
          this.doEdit(record);
          break;
      }
    },
    async doAdd (record) {
      const { id = '' } = record || {};
      let grade = 1;

      if (record && record.level != null) {
        grade = record.level + 2;
      }

      try {
        const { data } = await api.add({ parentId: id });

        if (data.code === 200) {
          this.formData = Object.assign({}, data.data.entity, { grade });
          console.log(this.formData);
        }
      } catch (e) {}
    },
    async doEdit (record) {
      try {
        const { data } = await api.edit({ id: record.id });

        if (data.code === 200) {
          this.formData = data.data.entity;
        }
      } catch (e) {}
    },
    doSave () {
      this.$refs.elForm.validate(async valid => {
        if (valid) {
          const { data } = await api.save(this.formData);

          if (data.code === 200) {
            this.$message.success('保存成功');
            this.$emit('after-save');
          } else {
            this.$message.error(data.msg);
          }
        }
      });
    }
  }
};
