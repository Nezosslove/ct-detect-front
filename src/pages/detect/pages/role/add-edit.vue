<template>
  <ct-dialog
    title=""
    :visible.sync="isShow"
    :close-on-click-modal="false"
    :before-close="closeFn"
    width="1000px"
  >
    <div>
        <el-form class="clearfix" ref="editForm" :rules="rules" :model="formData" label-width="100px">
          <el-row type="flex" class="row-bg" :gutter="20">
           <el-col :span="12">
              <el-form-item label="角色名称：" prop="name">
                <el-input v-model="formData.name" maxlength="100"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="角色编码：" prop="code">
                <el-input v-model="formData.code" maxlength="100"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row type="flex" class="row-bg">
           <el-col :span="24">
              <el-form-item label="角色说明：" prop="description">
                <el-input class="one-row"  v-model="formData.description" type="textarea" maxlength="500"></el-input>
              </el-form-item>
           </el-col>
          </el-row>
      </el-form>
    </div>
    <span slot="footer">
      <ct-button type="primary" @click="saveFn">保 存</ct-button>
    </span>
  </ct-dialog>
</template>
<script>

import roleApi from '@/api/back/role';
export default {
  name: 'add-edit',
  props: ['msgData'],
  data () {
    return {
      isShow: false,
      formData: {
        name: '',
        code: ''
      },
      rules: {
        name: [
          { required: true, message: '请输入角色名称!', trigger: 'blur' },
          { validator: this.roleNameValidator, trigger: 'blur', transform: this.roleNameValidateTransform }
        ],
        code: [
          { required: true, message: '请输入角色编码!', trigger: 'blur' },
          { validator: this.roleCodeValidator, trigger: 'blur', transform: this.roleCodeValidateTransform }
        ]
      }
    };
  },
  methods: {
    roleNameValidateTransform (val) {
      return { name: val, id: this.formData.id };
    },
    roleCodeValidateTransform (val) {
      return { code: val, id: this.formData.id };
    },
    roleNameValidator (rule, value, callback) {
      // 新增的情况下value中的id为undefind
      const obj = (value.id === undefined || value.id === '') ? { name: value.name } : { name: value.name, id: value.id };
      roleApi.validateName(obj).then(({ data }) => {
        if (data.code === 200) {
          if (data.data) {
            // eslint-disable-next-line standard/no-callback-literal
            callback();
          } else {
            // eslint-disable-next-line standard/no-callback-literal
            callback('该角色名称已存在');
          }
        }
      });
    },
    roleCodeValidator (rule, value, callback) {
      // 新增的情况下value中的id为undefind
      const obj = (value.id === undefined || value.id === '') ? { code: value.code } : { code: value.code, id: value.id };
      roleApi.validateCode(obj).then(({ data }) => {
        if (data.code === 200) {
          if (data.data) {
            // eslint-disable-next-line standard/no-callback-literal
            callback();
          } else {
            // eslint-disable-next-line standard/no-callback-literal
            callback('该角色编码已存在');
          }
        }
      });
    },
    async editFn (val) {
      this.isShow = true;
      const params = {
        id: val
      };
      try {
        const { data } = await roleApi.edit(params, true);
        if (data.code === this.$constant.responseCode.OK) {
          this.setBtns(data);
          this.formData = data.data.entity;
        }
      } catch (e) {
        console.log(`error: ${e}`);
      }
    },
    async addFn () {
      try {
        this.isShow = true;
        const { data } = await roleApi.add({}, true);
        if (data.code === this.$constant.responseCode.OK) {
          this.setBtns(data);
          this.formData = data.data.entity;
        }
      } catch (e) {
        console.log(`error: ${e}`);
      }
    },
    /**
     *保存角色
     *@author chenguang
     *@date 2021-07-14
     */
    async saveFn () {
      try {
        this.$refs.editForm.validate(async (valid) => {
          if (valid) {
            const { id, name, code, description } = this.formData;
            const { data } = await roleApi.save({ id, name, code, description });
            if (data.code === this.$constant.responseCode.OK) {
              this.$message({
                type: 'success',
                message: '保存成功!'
              });
              this.isShow = false;
              this.$emit('refreshData');
            }
          }
        });
      } catch (e) {
        console.log(`error: ${e}`);
      }
    },
    closeFn () {
      this.formData = {};
      this.isShow = false;
    }
  }
};
</script>

<style lang="scss" scoped>
  .add-edit-box{
    position: fixed;
    top: 50%;
    background: #fff;
    width: 800px;
    height: auto;
    right: 50%;
    margin-right: -400px;
    border: 1px solid #ccc;
    z-index: 9;
    padding: 20px;
    border-radius: 3px;
    text-align: center;
    div{
      margin: 5px;
    }
  }
</style>
