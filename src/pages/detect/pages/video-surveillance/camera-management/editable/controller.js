import { CameraManagementService } from '@/api/video-surveillance/camera-management';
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
      codeStreamList: [],
      brandModelList: []
    };
  },
  computed: {
    isShowAction ({ params, $ActionTypes }) {
      return params && params.action === $ActionTypes.SHOW;
    },
    rules () {
      return {
        laboratoryManagerId: [
          validateRequired('change')
        ],
        name: [
          validateRequired()
        ],
        ip: [
          validateRequired()
        ],
        port: [
          validateRequired()
        ],
        devicePort: [
          validateRequired()
        ],
        rtspPort: [
          validateRequired()
        ],
        codeStream: [
          validateRequired('change')
        ],
        brandModel: [
          validateRequired('change')
        ],
        userName: [
          validateRequired()
        ],
        password: [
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
      const { deptTree, codeStreamList, brandModelList, entity } = result;

      this.deptTree = deptTree || [];
      this.codeStreamList = codeStreamList || [];
      this.brandModelList = brandModelList || [];
      this.formData = entity;
    },
    async doShow ({ id }) {
      try {
        const { data } = await CameraManagementService.show({ id });

        if (data.code === 200) {
          this.fmtResult(data.data);
        }
      } catch (e) {}
    },
    async doAdd () {
      try {
        const { data } = await CameraManagementService.add();

        if (data.code === 200) {
          this.fmtResult(data.data);
          this.disabled = false;
        }
      } catch (e) {}
    },
    async doEdit ({ id }) {
      try {
        const { data } = await CameraManagementService.edit({ id });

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

          const { data } = await CameraManagementService.save(this.formData);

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
    onTreeNodeChange (value, treeNodes) {
      const result = this.deptTree.find(item => item.id === value);

      this.formData.laboratoryManagerName = result ? result.deptName : '';
    }
  }
};
