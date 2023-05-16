import { LaboratoryInformationService } from '@/api/place-management/laboratory-information-management';
import {
  validateRequired,
  validateNonNegativeFn,
  validatePositiveDoubleNumberFn
} from '@/common/js/shared';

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

      // oldNum: ''
    };
  },
  computed: {
    isShowAction ({ params, $ActionTypes }) {
      return params && params.action === $ActionTypes.SHOW;
    },
    rules () {
      return {
        deptId: [validateRequired('change')],
        type: [validateRequired()],
        location: [validateRequired()],
        certifiedPersonNum: [
          validateRequired(),
          {
            trigger: 'blur',
            validator: validateNonNegativeFn
          }
        ],
        areaCovered: [
          validateRequired(),
          {
            trigger: 'blur',
            validator: validatePositiveDoubleNumberFn
          }
        ],
        authorizationNum: [
          validateRequired(),
          {
            trigger: 'blur',
            validator: validateNonNegativeFn
          }
        ],
        projectCompleteStatus: [validateRequired()]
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
      const { deptAuthorityTree, entity, typeList, projectCompleteStatusList } =
        result;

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

          const { data } = await LaboratoryInformationService.save(
            this.formData
          );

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

    // inputNumber (item, field, integerLength, decimalLength) {
    //   // 消除前缀0
    //   function checkNumPrefix (string) {
    //     let prefixIndex = 0;
    //     for (let i = 0; i < string.length; i++) {
    //       if (string[i] === '0') {
    //         prefixIndex++;
    //       } else if (string[i] === '.') {
    //         break;
    //       } else {
    //         string = string.substr(prefixIndex);
    //       }
    //     }
    //     return string;
    //   }
    //   if (!item[field]) return;
    //   if (item[field] !== '0' && item[field] !== '0.' && !Number(item[field])) {
    //     // 输入非数字，还原到修改前的值
    //     this.$set(item, field, this.oldNum);
    //     return;
    //   }
    //   const arr = item[field].split('.');
    //   if (decimalLength > 0) {
    //     // 浮点数
    //     arr[0] = arr[0] && String(arr[0]).slice(0, integerLength);
    //     arr[0] = checkNumPrefix(arr[0]);
    //     arr[1] = arr[1] && String(arr[1]).slice(0, decimalLength);
    //     if (!arr[1]) {
    //       // 输入小数点，没有小数位时
    //       const resultValue = item[field].includes('.') ? arr[0] + '.' : arr[0];
    //       this.$set(item, field, resultValue);
    //     } else {
    //       this.$set(item, field, arr.join('.'));
    //     }
    //   } else {
    //     // 整数
    //     let val = String(arr[0]).slice(0, integerLength);
    //     val = checkNumPrefix(val);
    //     this.$set(item, field, String(val));
    //   }
    //   this.oldNum = item[field];
    // }
  }
};
