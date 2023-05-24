import { ChannelManagementService } from '@/api/video-surveillance/camera-management/channel';
import { validateRequired } from '@/common/js/shared';

export default {
  props: {
    videoRecorderManagerId: String,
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
      monitoringList: []
    };
  },
  computed: {
    isShowAction ({ params, $ActionTypes }) {
      return params && params.action === $ActionTypes.SHOW;
    },
    rules () {
      return {
        channelCode: [
          validateRequired(),
          {
            trigger: 'blur',
            validator: (rule, value, callback) => {
              if (!value || !/^[1-9]\d*$/.test(value)) {
                callback(new Error('请输入正整数'));
              } else {
                callback();
              }
            }
          }
        ],
        ipAddress: [
          validateRequired()
        ],
        channelName: [
          validateRequired()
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
    fmtResult (result) {
      const { monitoringList, entity } = result;

      this.monitoringList = Object.freeze(monitoringList || []);
      this.formData = entity;
    },
    async doShow ({ id }) {
      try {
        const { data } = await ChannelManagementService.show({ id });

        if (data.code === 200) {
          this.fmtResult(data.data);
        }
      } catch (e) {}
    },
    async doAdd () {
      try {
        const { data } = await ChannelManagementService.add({ videoRecorderManagerId: this.videoRecorderManagerId });

        if (data.code === 200) {
          this.fmtResult(data.data);
          this.disabled = false;
        }
      } catch (e) {}
    },
    async doEdit ({ id }) {
      try {
        const { data } = await ChannelManagementService.edit({ id });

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

          const { data } = await ChannelManagementService.save(this.formData);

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
    onDeptChange (value) {
      const result = this.deptList.find(v => v.displayValue === value);
      let displayName = '';

      if (result) {
        displayName = result.displayName;
      }
      this.formData.deptName = displayName;
    }
  }
};
