// import { MonitoringEquipmentService } from '@/api/video-surveillance/monitoring-equipment-management';
import api from '@/api/safe_manage/field_plan/index.js';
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
      deptTree: [],

      showDialog: false,
      dialogTitle: '地图选点'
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
        deptId: [
          validateRequired('change')
        ],
        principal: [
          validateRequired()
        ],
        place: [
          validateRequired()
        ],
        realPlace: [
          validateRequired(['change', 'blur'])
        ],
        planDate: [
          validateRequired('change')
        ],
        jiankon: [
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
      const { deptTree, entity } = result;
      const { planStartDate, planEndDate, realStartDate, realEndDate } = entity;
      this.deptTree = deptTree;
      this.formData = entity;

      if (planStartDate && planEndDate) {
        this.$set(this.formData, 'planDate', [planStartDate, planEndDate] || '');
        this.formData.planDate = [planStartDate, planEndDate];
      }
      if (realStartDate && realEndDate) {
        this.$set(this.formData, 'realDate', [realStartDate, realEndDate] || '');
        // this.formData.realDate = [realStartDate, realEndDate];
      }
      console.log('this.formData', this.formData);
    },
    fmtRespone (result) {
      const { planDate, realDate, ...others } = result;

      let planStartDate;
      let planEndDate;
      let realStartDate;
      let realEndDate;

      if (planDate) {
        planStartDate = planDate[0];
        planEndDate = planDate[1];
      }
      if (realDate) {
        realStartDate = realDate[0];
        realEndDate = realDate[1];
      };

      return {
        planStartDate,
        planEndDate,
        realStartDate,
        realEndDate,
        ...others
      };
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
    async doSave () {
      this.$refs.elForm.validate(async (valid) => {
        if (valid) {
          this.isLoading = true;

          const { data } = await api.save(this.fmtRespone(this.formData));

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
    filterTreeNode () {
      return true;
    },
    dpetSelect (obj) {
      console.log('value', obj);
      if (obj && obj.label) {
        this.formData.deptName = obj.label;
      }
    },

    doPlace () {
      this.showDialog = true;
    },
    doSaveMap () {
      this.$refs.mapSearch.validate((data) => {
        console.log('data', data);
        const { address, latitude, longitude } = data;
        this.$set(this.formData, 'realPlace', address || '');
        this.$set(this.formData, 'latitude', latitude || '');
        this.$set(this.formData, 'longitude', longitude || '');
        // this.formData.realPlace = address || '';
        // this.formData.latitude = latitude || '';
        // this.formData.longitude = longitude || '';
        this.showDialog = false;
      });
    }
  }
};
