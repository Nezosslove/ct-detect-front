import { EasyCVRChannelService } from '@/api/video-surveillance/easycvr-channel';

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
      deptList: [],
      isFieldList: [],
      monitoringList: []
    };
  },
  computed: {
    rules () {
      return {};
    }
  },
  created () {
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
    fmtResult (result) {
      const { entity, monitoringList, isFieldList } = result;

      this.isFieldList = Object.freeze(isFieldList || []);
      this.monitoringList = Object.freeze(monitoringList || []);

      if (entity.monitorObjectId) {
        entity.monitorObjectId = entity.monitorObjectId.split(',');
      } else {
        entity.monitorObjectId = [];
      }
      this.formData = entity;
    },
    async doEdit ({ id }) {
      try {
        const { data } = await EasyCVRChannelService.edit({ id });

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

          const { formData } = this;
          const monitorObjectId = formData.monitorObjectId || [];
          let monitorObject = '';

          if (monitorObjectId.length) {
            monitorObject = this.monitoringList.filter(item => monitorObjectId.includes(item.id)).map(item => item.code).join('、');
          }

          const { data } = await EasyCVRChannelService.save({
            ...this.formData,
            monitorObjectId: monitorObjectId.join(','),
            monitorObject
          });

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
    }
  }
};
