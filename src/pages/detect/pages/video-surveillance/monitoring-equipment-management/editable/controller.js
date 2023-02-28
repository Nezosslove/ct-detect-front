import { MonitoringEquipmentService } from '@/api/video-surveillance/monitoring-equipment-management';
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
        location: [
          validateRequired()
        ],
        code: [
          validateRequired()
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
      const { deptList, entity } = result;

      this.deptList = deptList;
      this.formData = entity;
    },
    async doShow ({ id }) {
      try {
        const { data } = await MonitoringEquipmentService.show({ id });

        if (data.code === 200) {
          this.fmtResult(data.data);
        }
      } catch (e) {}
    },
    async doAdd () {
      try {
        const { data } = await MonitoringEquipmentService.add();

        if (data.code === 200) {
          this.fmtResult(data.data);
          this.disabled = false;
        }
      } catch (e) {}
    },
    async doEdit ({ id }) {
      try {
        const { data } = await MonitoringEquipmentService.edit({ id });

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

          const { data } = await MonitoringEquipmentService.save(this.formData);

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
