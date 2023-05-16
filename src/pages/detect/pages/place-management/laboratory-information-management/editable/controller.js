import { LaboratoryInformationService } from '@/api/place-management/laboratory-information-management';
import { validateRequired, validateNumeric } from '@/common/js/shared';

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
      deptAuthorityTree: [],
      typeList: [],
      projectCompleteStatusList: []
    };
  },
  computed: {
    isShowAction ({ params, $ActionTypes }) {
      return params && params.action === $ActionTypes.SHOW;
    },
    rules () {
      return {
        deptId: [
          validateRequired('change')
        ],
        type: [
          validateRequired()
        ],
        location: [
          validateRequired()
        ],
        certifiedPersonNum: [
          validateRequired(),
          validateNumeric()
        ],
        areaCovered: [
          validateRequired(),
          validateNumeric({ allowDot: true, message: '请输入0或正数，保留两位小数' })
        ],
        authorizationNum: [
          validateRequired(),
          validateNumeric()
        ],
        projectCompleteStatus: [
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
      const { deptAuthorityTree, entity, typeList, projectCompleteStatusList } = result;

      this.deptAuthorityTree = deptAuthorityTree;
      this.formData = entity;
      this.typeList = typeList || [];
      this.projectCompleteStatusList = projectCompleteStatusList || [];
    },
    async doShow ({ id }) {
      try {
        const { data } = await LaboratoryInformationService.show({ id });

        if (data.code === 200) {
          this.fmtResult(data.data);
        }
      } catch (e) {}
    },
    async doAdd () {
      try {
        const { data } = await LaboratoryInformationService.add();

        if (data.code === 200) {
          this.fmtResult(data.data);
          this.disabled = false;
        }
      } catch (e) {}
    },
    async doEdit ({ id }) {
      try {
        const { data } = await LaboratoryInformationService.edit({ id });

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
          switch (this.formData.type) {
            // 2023/5/9 暂时写死类型
            case '实验室':
              delete this.formData.projectCompleteStatus;
              break;
            case '监测项目':
              delete this.formData.certifiedPersonNum;
              delete this.formData.areaCovered;
              delete this.formData.authorizationNum;
          }

          const { data } = await LaboratoryInformationService.save(this.formData);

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
    },
    filterTreeNode () {
      return true;
    },
    onTreeNodeChange (value, treeNodes) {
      this.formData.deptName = treeNodes[0] ? treeNodes[0].text : '';
    }
  }
};
