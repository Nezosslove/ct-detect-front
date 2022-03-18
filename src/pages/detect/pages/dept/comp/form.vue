<template>
  <div class="container" v-loading="loading">
    <div class="form-container">
      <el-form :model="formData" :rules="rules" ref="ctForm" label-width="100px">
        <el-row type="flex" class="row-bg" :gutter="20">
          <el-col :span="12">
            <el-form-item label="机构名称：" prop="name">
              <el-input class="form-input" maxlength="100" v-model="formData.name"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="机构编码：" prop="code">
              <el-input class="form-input" v-model="formData.code"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <div class="btn">
      <ct-button size="small" v-if="operateBtns.includes('save')" type="primary" @click="saveFn">保存</ct-button>
    </div>
  </div>
</template>

<script>
import deptApi from '@/api/back/dept';
export default {
  name: 'list',
  data () {
    return {
      visibleDialog: true,
      loading: false,
      formData: {
        name: '',
        code: ''
      },
      rules: {
        name: [
          { required: true, message: '请输入部门名称!', trigger: 'blur' }
        ],
        code: [
          { required: true, message: '请输入部门编码!', trigger: 'blur' },
          { validator: this.deptCodeValidator, trigger: 'blur', transform: this.deptCodeValidateTransform }
        ]
      },
      type: '',
      params: {}
    };
  },
  methods: {
    deptCodeValidateTransform (val) {
      return { code: val, id: this.formData.id };
    },
    deptCodeValidator (rule, value, callback) {
      // 新增的情况下value中的id为undefind
      const obj = (value.id === undefined || value.id === '') ? { code: value.code } : { code: value.code, id: value.id };
      deptApi.validateDeptCode(obj).then(({ data }) => {
        if (data.code === 200) {
          if (data.data) {
            // eslint-disable-next-line standard/no-callback-literal
            callback();
          } else {
            // eslint-disable-next-line standard/no-callback-literal
            callback('该部门编码已存在');
          }
        }
      });
    },
    /**
       * @Description 获取表单数据
       * @author wangkangzhang
       * @date 2021/6/16
       */
    async getFormData (item) {
      this.type = item.type;
      this.params = item.params;
      this.$refs.ctForm.resetFields();
      this.loading = true;
      if (this.type === 'edit') {
        const { data } = await deptApi.edit({ id: this.params.id }, true);
        if (data.code === this.$constant.responseCode.OK) {
          this.setBtns(data);
          this.formData = data.data.entity;
        }
      } else {
        const { data } = await deptApi.add({}, true);
        if (data.code === this.$constant.responseCode.OK) {
          this.setBtns(data);
          this.formData = data.data.entity;
        }
        this.formData = { ...this.formData, ...this.params };
      }
      this.loading = false;
    },
    /**
       * @Description 保存
       * @author wangkangzhang
       * @date 2021/6/16
       */
    async saveFn () {
      try {
        this.$refs.ctForm.validate(async (valid) => {
          if (valid) {
            const { data } = await deptApi.save(this.formData);
            if (data.code === this.$constant.responseCode.OK) {
              this.$message({
                message: '操作成功！',
                type: 'success'
              });
              this.$emit('refreshTree');
            }
          } else {
            return false;
          }
        });
      } catch (e) {
        console.log(e);
      }
    }
  }
};
</script>

<style lang="scss" scoped>
  .container {
    height: 100%;
    box-sizing: border-box;
    position: relative;
    .form-container {
      width: 100%;
      height: calc(100% - 60px);
      overflow-y: auto;
      overflow-x: hidden;
      /*height: 500px;*/
      .el-select {
        width: 100%;
      }
      .el-checkbox {
        margin-left: 0;
      }
    }
    .btn {
      width: 100%;
      height: 40px;
      line-height: 40px;
      padding: 5px 0;
      text-align: center;
      position: absolute;
      bottom: 0;
      border-radius: 5px;
      border-top: 1px solid #f1f1f1;
    }
  }
</style>
