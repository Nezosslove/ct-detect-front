<template>
  <ct-dialog
    :title="title"
    :visible.sync="isShow"
    :close-on-click-modal="false"
    :before-close="closeFn"
    width="1000px"
  >
    <div class="container">
      <div class="avatar-box">
        <div class="image-box">
          <img :src="`/static/avatar/${formData.avatar}`" style="border-radius: 50%;border: 2px solid #3a8ee6;" width="80" height="80"/>
        </div>
        <div class="upload-avatar-btn" @click="openAvatorDialog">上传头像</div>
      </div>
      <div class="form-container">
        <el-form :model="formData" ref="ctForm" :rules="rules" label-width="100px">
          <el-row type="flex" class="row-bg" :gutter="20">
            <el-col :span="12">
              <el-form-item label="姓名：" prop="username">
                <el-input class="form-input" maxlength="20" v-model="formData.username"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="上传头像：">
              </el-form-item>
            </el-col>
          </el-row>
          <el-row type="flex" class="row-bg" :gutter="20">
            <el-col :span="12">
              <el-form-item label="用户名：" prop="loginname">
                <el-input class="form-input" maxlength="100" v-model="formData.loginname"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
            </el-col>
          </el-row>
          <el-row type="flex" class="row-bg" :gutter="20">
            <el-col :span="12">
              <el-form-item label="电话：" prop="phone" >
                <el-input class="form-input" maxlength="50" v-model="formData.phone"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="电子邮箱：" prop="email">
                <el-input class="form-input" maxlength="50" v-model="formData.email"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row type="flex" class="row-bg" :gutter="20">
            <el-col :span="12">
              <el-form-item label="密码：" prop="password">
                <el-input class="form-input" maxlength="50" v-model="formData.password"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="确认密码：" prop="confirmPassword">
                <el-input class="form-input" maxlength="50" v-model="formData.confirmPassword"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row type="flex" class="row-bg" :gutter="20">
            <el-col :span="12">
              <el-form-item label="账号状态：" prop="status">
                <el-select v-model="formData.status" placeholder="请选择">
                  <el-option
                    v-for="item in accountStatus"
                    :key="item.displayValue"
                    :label="item.displayName"
                    :value="item.displayValue">
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
            </el-col>
          </el-row>
          <el-row type="flex" class="row-bg">
            <el-col :span="24">
              <el-form-item label="备注：" prop="memo">
                <el-input
                  type="textarea"
                  :rows="5"
                  maxlength="200"
                  placeholder="请输入"
                  v-model="formData.memo">
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
    </div>
    <div slot="footer">
      <ct-button v-if="operateBtns.includes('save')" type="primary" @click="saveFn">保存</ct-button>
    </div>
    <ct-dialog
      title="上传头像"
      :visible.sync="isAvatarDialogShow"
      :close-on-click-modal="false"
      :before-close="closeAvatarDialogFn"
      width="750px"
      height="500px"
      :showFooter="false"
    >
      <div>
        <upload-avator v-if="isAvatarDialogShow" :userId="formData.id" @avatarData="loadAvatarData"/>
      </div>
    </ct-dialog>
  </ct-dialog>
</template>

<script>
import api from '@/api/back/user';
import uploadAvator from './uploadAvator';
export default {
  name: 'list',
  components: {
    uploadAvator
  },
  data () {
    return {
      title: '',
      isShow: false,
      isAvatarDialogShow: false, // 是否显示上传头像的弹窗
      formData: {
        userName: '',
        userAccount: '',
        mobile: '',
        email: '',
        password: '',
        confirmPassword: '',
        status: '',
        avatar: 'default_avatar.png', // 默认头像
        memo: ''
      },
      rules: {
        username: [
          { required: true, message: '非空选项!', trigger: 'blur' }
        ],
        jobLevel: [
          { required: true, message: '非空选项!', trigger: 'change' }
        ],
        job: [
          { required: true, message: '非空选项!', trigger: 'change' }
        ],
        status: [
          { required: true, message: '非空选项!', trigger: 'change' }
        ],
        loginname: [
          { required: true, message: '非空选项!', trigger: 'blur' },
          { validator: this.validateLoginnameFn, trigger: 'blur', transform: this.loginnameUniqueValidateTransform }
        ],
        userType: [
          { required: true, message: '非空选项', trigger: 'change' }
        ],
        accountStatus: [
          { required: true, message: '非空选项!', trigger: 'change' }
        ]
      },
      accountStatus: [], // 帐号状态
      deptId: '',
      imgFile: '',
      params: {},
      previews: {},
      cropperOption: {
        img: '',
        outputSize: 1, // 剪切后的图片质量（0.1-1）
        full: true, // 输出原图比例截图 props名full
        outputType: 'png',
        canMove: true,
        original: false,
        canMoveBox: true,
        autoCrop: true,
        autoCropWidth: 150,
        autoCropHeight: 150,
        fixedBox: true,
        fixed: false
      }
    };
  },
  methods: {
    /**
     *登录帐号唯一性校验数据转换
     *@author chenguang
     *@date 2021-07-14
     */
    loginnameUniqueValidateTransform (val) {
      return { loginname: val, id: this.formData.id };
    },
    /**
     *登录帐号唯一性校验
     *@author chenguang
     *@date 2021-07-14
     */
    validateLoginnameFn (rule, value, callback) {
      const obj = value.id === undefined ? { loginname: value.loginname } : { loginname: value.loginname, id: value.id };
      api.validateLoginname(obj).then(({ data }) => {
        if (data.code === this.$constant.responseCode.OK) {
          callback();
        } else {
          // eslint-disable-next-line standard/no-callback-literal
          callback('该账号已存在');
        }
      });
    },
    /**
     * @Description 验证密码是否一致
     * @author wangkangzhang
     * @date 2021/6/20
    */
    specialValidate (rule, value, callback) {
      if (this.formData.password === this.formData.confirmPassword) {
        callback();
      } else {
        callback(new Error(`${rule.message}`));
      }
    },
    /**
     *获取用户数据
     *@author chenguang
     *@date 2021-07-19
     */
    async getFormData (item) {
      this.isShow = true;
      this.type = item.type;
      this.params = item.params || this.params;
      this.deptId = this.params.deptId;
      let params = {};
      if (this.type === 'add') { // 新增
        this.title = '新增';
        this.operateBtns.push('save');
        params = {
          deptId: this.params.deptId
        };
        this.$set(this.rules, 'password', [{ required: true, message: '请输入用户名!', trigger: 'blur' }]);
        this.$set(this.rules, 'confirmPassword', [
          { required: true, message: '非空选项!', trigger: 'blur' },
          { message: '密码不一致', validator: this.specialValidate, trigger: 'blur' }
        ]);
      } else {
        this.title = '编辑';
        params = {
          id: this.params.id,
          deptId: this.params.deptId
        };
      }
      setTimeout(() => {
        this.$refs.ctForm.clearValidate();
      }, 100);
      const { data } = await api[item.type](params, true);
      if (data.code === this.$constant.responseCode.OK) {
        this.accountStatus = data.data.accountStatus;
        this.formData = data.data.entity;
        this.setBtns(data);
      }
    },
    /**
     *保存
     *@author chenguang
     *@date 2021-07-14
     */
    async saveFn () {
      try {
        this.$refs.ctForm.validate(async (valid) => {
          if (valid) {
            const { data } = await api.save({ user: this.formData, deptId: this.deptId });
            if (data.code === this.$constant.responseCode.OK) {
              this.$message({
                message: '操作成功！',
                type: 'success'
              });
              this.isShow = false;
              this.$emit('showList', 'refresh');
            }
          } else {
            return false;
          }
        });
      } catch (e) {
        console.log(e);
      }
    },
    closeFn () {
      this.formData = {};
      this.isShow = false;
    },
    /**
     *打开上传头像窗口
     *@author chenguang
     *@date 2021-08-02
     */
    openAvatorDialog () {
      this.isAvatarDialogShow = true;
    },
    /**
     *关闭头像窗口
     *@author chenguang
     *@date 2021-08-02
     */
    closeAvatarDialogFn () {
      this.isAvatarDialogShow = false;
    },
    /**
     *头像url(采取直接链接的方式，不再采用base64码)
     *@author chenguang
     *@date 2021-08-02
     */
    loadAvatarData (avatarUrl) {
      this.formData.avatar = avatarUrl;
      this.closeAvatarDialogFn();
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
      overflow: hidden;
      .el-select {
        width: 100%;
      }
      .el-checkbox {
        margin-left: 0;
      }
      .row-two{
        /deep/.el-form-item__content{
          display: flex;
          .el-select{
            width: 100%;
          }
        }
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
  .elOption {
    display: none !important;
  }
  .avatar-box {
    position: absolute;
    right: 16%;
    z-index: 4;
    .image-box {
    }
    .upload-avatar-btn {
      text-align: center;
      font-size: 14px;
      color: #8c939d;
      &:hover {
        color: #3a8ee6;
        cursor: pointer;
      }
    }
  }
</style>
