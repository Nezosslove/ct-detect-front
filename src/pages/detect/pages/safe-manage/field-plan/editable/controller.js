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
      videoRecorderManagerList: [],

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
        longitude: [
          validateRequired(['change', 'blur'], '* 请选择地点经纬度')
        ],
        planDate: [
          validateRequired('change')
        ]
        // jiankon: [
        //   validateRequired()
        // ]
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
      const { deptTree, videoRecorderManagerList, entity } = result;
      const { planStartDate, planEndDate, realStartDate, realEndDate, channelIdList } = entity;
      this.deptTree = deptTree;

      if (channelIdList && channelIdList.length > 0) {
        entity.jiankon = channelIdList.slice();
      } else {
        entity.jiankon = [];
      }

      this.formData = entity;
      this.videoRecorderManagerList = videoRecorderManagerList || [];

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
      const { planDate, realDate, jiankon, ...others } = result;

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
        ...others,
        planStartDate,
        planEndDate,
        realStartDate,
        realEndDate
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
          this.$refs.ctUploader.handleConfirm();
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
    onChannelChange (val) {
      if (val && val.length) {
        const result = this.videoRecorderManagerList.filter(item => val.includes(item.channelID));

        this.formData.channelName = result.map(item => item.name).join(',');
        this.formData.easycvrChannelList = result.slice();
      } else {
        this.formData.channelName = '';
        this.formData.easycvrChannelList = [];
      }
      this.formData.channelIdList = val;
      this.formData.channelId = val.map(item => item.channelID).join(',');
    },
    videoSelect (obj) {
      console.log('value', obj);
      // const { channelManagerList, channelIdList } = obj;
      if (obj && obj.label) {
        this.formData.channelIdList = obj.value.split(',');
        this.formData.channelName = obj.label;
      }
    },

    doPlace () {
      this.showDialog = true;
    },
    doSaveMap () {
      this.$refs.mapSearch.validate((data) => {
        console.log('data', data);
        const { latitude, longitude } = data;
        if (latitude && longitude) {
          this.$set(this.formData, 'latitude', String(latitude) || '');
          this.$set(this.formData, 'longitude', String(longitude) || '');
        }
        // this.$set(this.formData, 'realPlace', address || '');
        // this.$set(this.formData, 'latitude', String(latitude) || '');
        // this.$set(this.formData, 'longitude', String(longitude) || '');
        this.$refs.elForm.validateField('longitude');
        this.showDialog = false;
      });
    }
  }
};
