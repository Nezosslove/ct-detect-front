<template>
  <ct-dialog
   :visible.sync="visible"
   :before-close="closeFn">
    <div class="add-edit-container1">
      <div class="form-container">
        <el-form :model="formData" :rules="rules" ref="ctForm" label-width="100px">
          <el-row type="flex" class="row-bg" :gutter="20">
            <el-col :span="12">
              <el-form-item label="编码值：" prop="value">
                <el-input class="form-input" v-model="formData.value"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="名称：" prop="name">
                <el-input class="form-input" v-model="formData.name" ></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row type="flex" class="row-bg" :gutter="20">
            <el-col :span="12">
              <el-form-item label="类型：" prop="type">
                <span>目录结构节点</span>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="有效：" prop="effectiveFlag" :rules="[$validate.RequiredChange]">
                <el-radio-group v-model="formData.effectiveFlag">
                  <el-radio label="1">有</el-radio>
                  <el-radio label="0">无</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row type="flex" class="row-bg" :gutter="20">
            <el-col :span="12">
              <el-form-item label="颜色：" prop="color">
                <color-picker v-model="formData.color"></color-picker>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="图标：" prop="icon">
                <el-input v-model="formData.icon"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
    </div>
    <div class="dialog-footer" slot="footer">
      <el-button @click="visible = false">取 消</el-button>
      <el-button v-if="operateBtns.includes('save')" type="primary" @click="saveFn">保 存</el-button>
    </div>
  </ct-dialog>
</template>

<script>
import colorPicker from '@/pages/detect/components/color-picker';
import dictionaryApi from '@/api/back/dictionary';
export default {
  components: {
    colorPicker
  },
  data () {
    return {
      visible: false,
      parentId: '',
      formData: {
        value: '',
        color: '#000000',
        icon: '',
        name: '',
        displayValue: '',
        displayName: '',
        memo: '',
        effectiveFlag: '1',
        type: '1'
      },
      rules: {
        value: [
          { required: true, message: '请输入编码值!', trigger: 'blur' },
          { validator: this.dictionaryValueValidator, trigger: 'blur', transform: this.dictionaryValueValidateTransform }
        ],
        name: [
          { required: true, message: '请输入名称!', trigger: 'blur' },
          { validator: this.dictionaryNameValidator, trigger: 'blur', transform: this.dictionaryNameValidateTransform }
        ]
      }
    };
  },
  props: {
    /* 列表传过来的数据 */
    form: {
      type: Object,
      default () {
        return {};
      }
    }
  },
  methods: {
    dictionaryValueValidateTransform (val) {
      return { value: val, id: this.formData.id };
    },
    dictionaryNameValidateTransform (val) {
      return { name: val, id: this.formData.id };
    },
    /**
     *数据字典编码唯一性校验
     *@author chenguang
     *@date 2021-07-01
     */
    dictionaryValueValidator (rule, value, callback) {
      // 新增的情况下value中的id为undefind
      const obj = (value.id === undefined || value.id === '') ? { value: value.value } : { value: value.value, id: value.id };
      dictionaryApi.validateDictionaryValue(obj).then(({ data }) => {
        if (data.code === this.$constant.responseCode.OK) {
          if (data.data) {
            // eslint-disable-next-line standard/no-callback-literal
            callback();
          } else {
            // eslint-disable-next-line standard/no-callback-literal
            callback('该目录编码已存在');
          }
        }
      });
    },
    /**
     *数据字典名称唯一性校验
     *@author chenguang
     *@date 2020/12/12 13:05
     */
    dictionaryNameValidator (rule, value, callback) {
      // 新增的情况下value中的id为undefind
      const obj = value.id === undefined ? { name: value.name } : { name: value.name, id: value.id };
      dictionaryApi.validateDictionaryName(obj).then(({ data }) => {
        if (data.code === 200) {
          if (data.data) {
            // eslint-disable-next-line standard/no-callback-literal
            callback();
          } else {
            // eslint-disable-next-line standard/no-callback-literal
            callback('该目录名称已存在');
          }
        }
      });
    },
    /**
     *获取表单数据
     *@author chenguang
     *@date 2021-07-01
     */
    async getFormData (item) {
      this.visible = true;
      if (item.type === 'add') { // 新增
        this.operateBtns.push('save');
        this.formData = { ...this.formData, ...item.params };
      } else { // 编辑
        const { data } = await dictionaryApi.edit({ id: item.params.id }, true);
        if (data.code === this.$constant.responseCode.OK) {
          this.setBtns(data);
          this.formData = data.data.entity;
        }
      }
    },
    /**
     * @description
     * @author wenruihuan
     * @date 2021-06-18
     */
    closeFn () {
      this.formData = {};
      this.visible = false;
    },
    /**
     * @description 保存表单数据
     * @author lvzhiyuan
     * @date 2019/9/28
     */
    saveFn () {
      this.$refs.ctForm.validate(async (valid) => {
        if (valid) {
          try {
            const { data } = await dictionaryApi.save(this.formData);
            if (data.code === this.$constant.responseCode.OK) {
              this.closeFn();
              this.$emit('refresh-list');
            }
          } catch (e) {
            console.log(`dictionary-list-save error: ${e}`);
          }
        }
      });
    }
  }
};
</script>

<style lang="scss" scoped>
</style>
