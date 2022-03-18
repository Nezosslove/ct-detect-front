<template>
  <div style="height: 100%;">
    <div class="login-container">
      <el-form ref="loginForm" :model="loginForm" :rules="loginRules" class="login-form" autocomplete="on" label-position="left">

        <div class="title-container">
          <img src="./login.png" width="60px" height="60px">
          <div class="desc"> 不积跬步无以至千里,不积小流无以成江海 </div>
        </div>

        <el-form-item prop="username" style="margin-bottom: 30px;">
        <span class="svg-container">
          <svg-icon icon-class="user" />
        </span>
          <el-input
            ref="username"
            v-model="loginForm.username"
            placeholder="账号: (๑•ㅂ•́)و✧"
            name="username"
            type="text"
            tabindex="1"
            autocomplete="on"
          />
        </el-form-item>

        <el-tooltip v-model="capsTooltip" content="Caps lock is On" placement="right" manual>
          <el-form-item prop="password">
          <span class="svg-container">
            <svg-icon icon-class="password" />
          </span>
            <el-input
              :key="passwordType"
              ref="password"
              v-model="loginForm.password"
              :type="passwordType"
              placeholder="密码: (๑•ㅂ•́)و✧"
              name="password"
              tabindex="2"
              autocomplete="on"
              @keyup.native="checkCapslock"
              @blur="capsTooltip = false"
              @keyup.enter.native="handleLogin"
            />
            <span class="show-pwd" @click="showPwd">
            <svg-icon :icon-class="passwordType === 'password' ? 'eye' : 'eye-close'" />
          </span>
          </el-form-item>
        </el-tooltip>
        <el-button :loading="loading" type="primary" style="width:100%;margin-bottom:30px;margin-top: 40px;" @click="handleLogin">登录</el-button>
      </el-form>
    </div>
    <div class="login-div">
    </div>
  </div>
</template>

<script>
import userApi from '@/api/back/user';
import JSEncrypt from 'jsencrypt/bin/jsencrypt';
import { setTokenInCookie, setRefreshToken } from '@/common/js/auth';
export default {
  name: 'Login',
  data () {
    // 密钥对生成 http://web.chacuo.net/netrsakeypair
    const publicKey = 'MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQDE9qTmEHxIyn8eq4lHenRZqMxH\n' +
      'cPfO3K9I8+dg9i/7E2UjOPq6EhaNLfAogdiEUD9Qv/dgcacDW+nti4RJ9K+tMLwj\n' +
      '86KFU4kXQzCql5VtsUYcRStGF9MjfOLdZhcS3At+AsLcx71v/pmUm0kAOK+unDak\n' +
      'Cvj3sMO3K6gWRDs32wIDAQAB';
    const validateUsername = (rule, value, callback) => {
      callback();
    };
    const validatePassword = (rule, value, callback) => {
      if (value.length < 6) {
        callback(new Error('密码长度不得小于6位'));
      } else {
        callback();
      }
    };
    return {
      publicKey: publicKey,
      loginForm: {
        username: 'admin',
        password: '123456'
      },
      loginRules: {
        username: [{ required: true, trigger: 'blur', validator: validateUsername }],
        password: [{ required: true, trigger: 'blur', validator: validatePassword }]
      },
      passwordType: 'password',
      capsTooltip: false,
      loading: false,
      showrRegisterDialog: false,
      registerLoading: false,
      redirect: undefined,
      otherQuery: {}
    };
  },
  watch: {
    $route: {
      handler: function (route) {
        const query = route.query;
        if (query) {
          this.redirect = query.redirect;
          this.otherQuery = this.getOtherQuery(query);
        }
      },
      immediate: true
    }
  },
  mounted () {
    if (this.loginForm.username === '') {
      this.$refs.username.focus();
    } else if (this.loginForm.password === '') {
      this.$refs.password.focus();
    }
  },
  methods: {
    /**
       *加密
       *@author chenguang
       *@date 2020/12/1 10:45
       */
    encrypt (txt) {
      const encryptor = new JSEncrypt();
      encryptor.setPublicKey(this.publicKey); // 设置公钥
      return encryptor.encrypt(txt); // 对需要加密的数据进行加密
    },
    checkCapslock (e) {
      const { key } = e;
      this.capsTooltip = key && key.length === 1 && (key >= 'A' && key <= 'Z');
    },
    showPwd () {
      if (this.passwordType === 'password') {
        this.passwordType = '';
      } else {
        this.passwordType = 'password';
      }
      this.$nextTick(() => {
        this.$refs.password.focus();
      });
    },
    async handleLogin () {
      this.$refs.loginForm.validate(valid => {
        if (valid) {
          this.loading = true;
          const loginData = { username: this.encrypt(this.loginForm.username), password: this.encrypt(this.loginForm.password), grant_type: 'password', client_id: 'browser', client_secret: 'browser' };
          userApi.login(loginData)
            .then(({ data }) => {
              if (data.code === this.$constant.responseCode.OK) { // 将认证令牌与刷新令牌放入cookie中
                setTokenInCookie({ access_token: data.data.access_token, expires_in: data.data.expires_in });
                setRefreshToken(data.data.refresh_token);
                this.$notify({
                  title: '登录提示',
                  type: 'success',
                  message: '登录成功，即将跳转至首页',
                  showClose: false
                });
                this.loading = false;
                window.open('/detect/', '_self');
              } else {
                const h = this.$createElement;
                if (data.code === 1005) {
                  this.$notify({
                    title: '提示',
                    message: h('i', { style: 'color: #F56C6C' }, '账号不存在')
                  });
                } else if (data.code === 1006) {
                  this.$notify({
                    title: '提示',
                    message: h('i', { style: 'color: #F56C6C' }, '用户名或密码错误')
                  });
                }
                this.loading = false;
              }
            })
            .catch(() => {
              this.loading = false;
            });
        } else {
          console.log('error submit!!');
          return false;
        }
      });
    },
    getOtherQuery (query) {
      return Object.keys(query).reduce((acc, cur) => {
        if (cur !== 'redirect') {
          acc[cur] = query[cur];
        }
        return acc;
      }, {});
    }
  }
};
</script>

<style lang="scss">

  $bg:#283443;
  $light_gray:#312d2d;
  $cursor: rgba(0,0,0,.65);

  @supports (-webkit-mask: none) and (not (cater-color: $cursor)) {
    .login-container .el-input input {
      color: $cursor;
    }
  }

  /* reset element-ui css */
  .login-container {
    .el-input {
      display: inline-block;
      height: 47px;
      width: 85%;

      input {
        background: transparent;
        border: 0px;
        -webkit-appearance: none;
        border-radius: 0px;
        padding: 12px 5px 12px 15px;
        color: $light_gray;
        height: 47px;
        caret-color: $cursor;

        &:-webkit-autofill {
          box-shadow: 0 0 0px 1000px $bg inset !important;
          -webkit-text-fill-color: $cursor !important;
        }
      }
    }

    .el-form-item {
      border: 1px solid rgba(25, 15, 15, 0.1);
      background: rgba(239, 226, 226, 0.1);
      border-radius: 5px;
      color: #454545;
      margin-bottom: 0px;
    }
    .register {
      float: right;
      margin-bottom: 26px;
      color: #169fe0;
      margin-top: 4px;
    }
    .register:hover {
      color: #3a8ee6;
      cursor: pointer;
    }
  }
  .login-div {
    .el-form-item {
      border-radius: 5px;
      color: #454545;
      margin-bottom: 20px;
    }

    .el-form-item__label {
      text-align: right;
      vertical-align: middle;
      float: left;
      font-size: 14px;
      color: #606266;
      line-height: 20px;
      padding: 0 12px 0 0;
      box-sizing: border-box;
    }
  }
</style>

<style lang="scss" scoped>
  $bg:#2d3a4b;
  $dark_gray:#889aa4;
  $light_gray:#eee;

  .login-container {
    width: 100%;
    min-height: 100%;
    background: #f0f2f5 url(./background.svg) no-repeat 50%;
    background-size: 100%;
    position: relative;

    .login-form {
      position: relative;
      width: 520px;
      max-width: 100%;
      padding: 120px 35px 0;
      margin: 0 auto;
      overflow: hidden;
    }

    .tips {
      font-size: 14px;
      color: #fff;
      margin-bottom: 10px;

      span {
        &:first-of-type {
          margin-right: 16px;
        }
      }
    }

    .svg-container {
      padding: 6px 5px 6px 15px;
      color: $dark_gray;
      vertical-align: middle;
      width: 30px;
      display: inline-block;
    }

    .title-container {
      padding-bottom: 20px;
      text-align: center;
      position: relative;
      .desc {
        font-size: 14px;
        color: rgba(0,0,0,.45);
        margin-top: 12px;
        margin-bottom: 40px;
      }
      .title {
        font-size: 26px;
        color: $light_gray;
        margin: 0px auto 40px auto;
        text-align: center;
        font-weight: bold;
      }
    }

    .show-pwd {
      position: absolute;
      right: 10px;
      top: 7px;
      font-size: 16px;
      color: $dark_gray;
      cursor: pointer;
      user-select: none;
    }

    .thirdparty-button {
      position: absolute;
      right: 0;
      bottom: 6px;
    }

    @media only screen and (max-width: 470px) {
      .thirdparty-button {
        display: none;
      }
    }
  }
</style>
