<template>
  <header class="layout-header">
    <div class="header-logo">
      <span>
        <img src="../../img/logo.png">
      </span>
      <span class="title">试验检测平台</span>
    </div>
    <div class="header-item-list">
      <div class="item avatar">
        <img src="../../img/avatar.png">
        <div class="userinfo">
          <span>{{ personalMsg.username }}</span>
          <span>{{ personalMsg.loginName }}</span>
        </div>
      </div>
      <div class="item">
        <svg-icon fill="#004D8C" :size="24" icon-class="icon_doc"></svg-icon>
      </div>
      <div class="item" @click="openPasswordDialog">
        <svg-icon fill="#004D8C" :size="24" icon-class="icon_password"></svg-icon>
      </div>
      <div class="item" @click="logoutFn">
        <svg-icon fill="#004D8C" :size="24" icon-class="icon_logout"></svg-icon>
      </div>
    </div>
    <ct-dialog
      title="修改密码"
      :visible.sync="showPasswordDialog"
      :close-on-click-modal="false"
      width="600px"
      height="400px"
    >
      <div class="t-layout">
        <div class="t-layout-auto">
          <el-form
            ref="elForm"
            class="t-form-editable"
            :model="formData"
            :rules="rules"
            label-width="140px"
            size="small"
          >
            <el-form-item label="原密码：" prop="originPassword">
              <el-input v-model="formData.originPassword" maxlength="50" placeholder="6-50个数字和字符的组合，区分大小写"></el-input>
            </el-form-item>
            <el-form-item label="新密码：" prop="newPassword">
              <el-input v-model="formData.newPassword" maxlength="50" placeholder="6-50个数字和字符的组合，区分大小写"></el-input>
            </el-form-item>
            <el-form-item label="确认新密码：" prop="confirmPassword">
              <el-input v-model="formData.confirmPassword" maxlength="50" placeholder="再次输入新密码"></el-input>
            </el-form-item>
          </el-form>
        </div>
        <div class="t-layout-basis t-dialog-footer">
          <ProxyButton :code="$ActionTypes.SAVE" :show-icon="false" type="primary" @click="doSave"></ProxyButton>
        </div>
      </div>
    </ct-dialog>
  </header>
</template>

<script>
import { mapGetters } from 'vuex';
import user from '@/api/back/user';
import JSEncrypt from 'jsencrypt/bin/jsencrypt';
import { validateRequired, validatePassword } from '@/common/js/shared';

/** 密钥对生成 http://web.chacuo.net/netrsakeypair */
const publicKey = 'MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQDE9qTmEHxIyn8eq4lHenRZqMxH\n' +
  'cPfO3K9I8+dg9i/7E2UjOPq6EhaNLfAogdiEUD9Qv/dgcacDW+nti4RJ9K+tMLwj\n' +
  '86KFU4kXQzCql5VtsUYcRStGF9MjfOLdZhcS3At+AsLcx71v/pmUm0kAOK+unDak\n' +
  'Cvj3sMO3K6gWRDs32wIDAQAB';

export default {
  name: 'index',
  data () {
    return {
      publicKey,
      showPasswordDialog: false,
      formData: {}
    };
  },
  computed: {
    ...mapGetters([
      'personalMsg'
    ]),
    rules () {
      const checks = [
        validateRequired(),
        {
          validator: validatePassword,
          trigger: 'blur'
        }
      ];

      return {
        originPassword: checks,
        newPassword: checks,
        confirmPassword: checks
      };
    }
  },
  methods: {
    logoutFn () {
      this.$confirm('确定退出当前登录?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        user.logout({}).then(({ data }) => {
          if (data.code === this.$constant.responseCode.OK) {
            window.open('/login/', '_self');
          }
        });
      }).catch((e) => {
        console.log(e);
      });
    },
    openPasswordDialog () {
      this.showPasswordDialog = true;
    },
    async doSave () {
      try {
        this.$refs.elForm.validate(async valid => {
          if (valid) {
            const { formData } = this;

            if (formData.newPassword !== formData.confirmPassword) {
              return this.$message.error('两次密码输入不一致');
            }

            const { data } = await user.changePwd({
              originPassword: this.encrypt(formData.originPassword),
              newPassword: this.encrypt(formData.newPassword)
            });

            if (data.code === 200) {
              this.$message.success('修改成功！');
              this.showPasswordDialog = false;
            } else {
              this.$message.error(data.msg);
            }
          }
        });
      } catch (e) {}
    },
    /** 加密 */
    encrypt (txt) {
      const encryptor = new JSEncrypt();

      encryptor.setPublicKey(this.publicKey);

      return encryptor.encrypt(txt);
    }
  }
};
</script>

<style lang="scss" scoped>
.layout-header {
  display: flex;
  justify-content: space-between;
  height: 80px;
  position: relative;
  z-index: 10;
  box-shadow: 0 1px 4px rgba(#004D8C, .14);
}

.header-logo {
  display: flex;
  align-items: center;
  padding: 0 32px;

  .title {
    line-height: 1;
    font-size: 28px;
    font-weight: bold;
    color: #40434A;
    margin-left: 24px;
  }
}

.header-item-list {
  display: flex;
  align-items: center;
  padding-right: 16px;

  .item {
    margin: 0 16px;
  }

  .avatar {
    display: flex;
    align-items: center;

    .userinfo {
      font-size: 12px;
      color: #000000;
      margin-left: 8px;

      span:last-child {
        color: #004D8C;
        margin-top: 4px;
      }
    }

    span {
      display: block;
    }
  }
}
</style>
