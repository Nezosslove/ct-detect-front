<template>
  <div class="login-page">
    <div class="logo">
      <img :src="logoURL">
    </div>
    <div class="login-panel">
      <div class="login-panel-content">
        <div class="login-header">
          <h2>试验检测平台</h2>
          <h4>Test and detection platform</h4>
        </div>
        <el-form
          ref="loginForm"
          :model="loginForm"
          :rules="loginRules"
          class="login-form"
          autocomplete="on"
          label-position="left"
        >
          <el-form-item prop="username">
            <el-input
              ref="username"
              v-model="loginForm.username"
              placeholder="输入手机号或账号"
              name="username"
              type="text"
              tabindex="1"
              autocomplete="on"
            />
          </el-form-item>
          <el-tooltip v-model="capsTooltip" content="Caps lock is On" placement="right" manual>
            <el-form-item prop="password">
              <el-input
                :key="passwordType"
                ref="password"
                v-model="loginForm.password"
                :type="passwordType"
                placeholder="输入密码"
                name="password"
                tabindex="2"
                autocomplete="on"
                @keyup.native="checkCapslock"
                @blur="capsTooltip = false"
                @keyup.enter.native="handleLogin"
              />
              <span class="show-pwd" @click="showPwd">
            <svg-icon :icon-class="passwordType === 'password' ? 'eye' : 'eye-close'" fill="rgba(255, 255, 255, .5)" />
          </span>
            </el-form-item>
          </el-tooltip>
          <el-checkbox v-model="remember">记住账号与密码</el-checkbox>
          <el-button :loading="loading" type="primary" @click="handleLogin">登 录</el-button>
        </el-form>
      </div>
      <div class="app-code">
        <div class="app-code-title">下载A P P</div>
        <div class="app-code-picture">
          <img :src="codeURL">
        </div>
      </div>
    </div>
    <div class="copyright">
      <p>注：推荐使用 谷歌(Chrome)浏览器</p>
      <p>版权所有: 广州诚安路桥检测有限公司</p>
    </div>
  </div>
</template>

<script>
import userApi from '@/api/back/user';
import JSEncrypt from 'jsencrypt/bin/jsencrypt';
import { setTokenInCookie, setRefreshToken } from '@/common/js/auth';
import fileManageAPI from '@/api/back/file-manage';
import uploadAPI from '@/api/upload';
import { isDef } from '@/common/js/shared';

function setStorage (key, value) {
  localStorage.setItem(`detect_dev_v0.0.1_${key}`, value);
}

function getStorage (key) {
  return localStorage.getItem(`detect_dev_v0.0.1_${key}`);
}

function removeStorage (key) {
  return localStorage.removeItem(`detect_dev_v0.0.1_${key}`);
}

const p250 = '30819f300d06092a864886f70d010101050003818d0030818902818100b317ef1b198d98234d340dae2461d03ba7b5d22f30f7de87daee8ce2c0c40b2941f80e818bc62fa4daae5a7b5d05b7c9a7cb40a2c5598bcf3f5f0cf7c39aed795714715f9461be1308e9f1724cde862000f5ea7e796d50cad8a6f6d540cf986f266cfa2b622657af11e858b108c21d3554f32dcf377604b2b022ef68aa66cb9f0203010001';
const s250 = '30820278020100300d06092a864886f70d0101010500048202623082025e02010002818100b317ef1b198d98234d340dae2461d03ba7b5d22f30f7de87daee8ce2c0c40b2941f80e818bc62fa4daae5a7b5d05b7c9a7cb40a2c5598bcf3f5f0cf7c39aed795714715f9461be1308e9f1724cde862000f5ea7e796d50cad8a6f6d540cf986f266cfa2b622657af11e858b108c21d3554f32dcf377604b2b022ef68aa66cb9f0203010001028180575f74da8ec3e2964e62f7cd9e984dc3dcd53a9ea5503833a55ebe431df246d3b10878e340b2c6a9b1ba60105158a9ca6adf214087f160e11234a819f447105551af236af426a2c17e42d00ec65df0be27aa8a497fad5c4da0380fa0d80d804794a7b91441dd9159a1eb5a8fc6007fd129c73fb848ab22d7b871b8a568191889024100e96a3d23ea0bf1c7a725762bc61e5125bf64a87d8d324a39ec85e8b659ad749ec5dec57a9be176f186cbe2b0ab91becb9398790bcf547811e2d8287c2c24af43024100c46c228579a015e0219b5f4faaabe07d50c02b76dac4daa62f23e1fcfd2216d5991cdf508cbbe16d68ddcbd533fdf3a3414a7d0a3f575ddca048579ef11a6675024100db11a7e27e36c9ac8dd69e0b457d8cc1b5d93e3ddff8542bfb2e4f145e246af0dd5b50d2db5c87eaf58d83ec368aaa9c9ca11cf2959b7cb9a4c325742d661ccb024100aad84f527f4e91986842c72cf90b14708b4b0ac30f57c7c2622038d11eaf86e2f4915b5fa97945832f823367d7181cd133da0156676fab515a0c7241e9fe077d024100ac5703575bc4ade811329758465e1c7269b8a18cfab02dd32b05fc43cc9a335923e23e86d2ca6e5cac1b9b9af8dc913a0c99d00d30889e4e294cfa8b6676b36e';

export default {
  name: 'Login',
  data () {
    // 密钥对生成 http://web.chacuo.net/netrsakeypair
    const publicKey = 'MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQDE9qTmEHxIyn8eq4lHenRZqMxH\n' +
      'cPfO3K9I8+dg9i/7E2UjOPq6EhaNLfAogdiEUD9Qv/dgcacDW+nti4RJ9K+tMLwj\n' +
      '86KFU4kXQzCql5VtsUYcRStGF9MjfOLdZhcS3At+AsLcx71v/pmUm0kAOK+unDak\n' +
      'Cvj3sMO3K6gWRDs32wIDAQAB';

    const validateUsername = (rule, value, callback) => {
      if ((value !== 0 && !value) || (typeof value === 'string' && !value.trim())) {
        callback(new Error('手机号或账号不能为空'));
      } else {
        callback();
      }
    };

    const validatePassword = (rule, value, callback) => {
      if (value.length < 6) {
        callback(new Error('密码长度不得小于6位'));
      } else {
        callback();
      }
    };

    return {
      publicKey,
      loginForm: {
        username: '',
        password: ''
      },
      loginRules: {
        username: [{ required: true, trigger: 'blur', validator: validateUsername }],
        password: [{ required: true, trigger: 'blur', validator: validatePassword }]
      },
      passwordType: 'password',
      capsTooltip: false,
      loading: false,
      redirect: undefined,
      otherQuery: {},
      remember: false,
      logoURL: '',
      codeURL: ''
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
  created () {
    this.getFileURL('PC登录页logo', (url) => {
      this.logoURL = url;
    });
    this.getFileURL('APP下载二维码', (url) => {
      this.codeURL = url;
    });
  },
  mounted () {
    const remember = getStorage('remember');

    if (remember === '1') {
      let username = getStorage('username');
      let password = getStorage('password');

      if (username && password) {
        username = this.decrypt(username, s250);
        password = this.decrypt(password, s250);

        this.loginForm = { username, password };
        this.remember = true;
      }
    }

    if (this.loginForm.username === '') {
      this.$refs.username.focus();
    } else if (this.loginForm.password === '') {
      this.$refs.password.focus();
    }
  },
  methods: {
    async getFileURL (modular, callback) {
      let result;

      try {
        const { data } = await fileManageAPI.listJsonByModular({ modular });

        if (data.code === 200 && isDef(result = data.data) && isDef(result = result.entity)) {
          result = result.sessionId;
        }

        if (!result) {
          return;
        }

        const { data: d } = await uploadAPI.findBySessionId({ sessionId: result });

        if (d.code === 200 && isDef(result = d.data) && isDef(result = result[0])) {
          result = result.id;
        }

        if (!result) {
          return;
        }

        const { data: d2 } = await uploadAPI.getPreviewUrl({ attachmentId: result });

        if (d2.code === 200) {
          callback && callback(result = d2.data.url);
        }
      } catch (e) {}

      return result;
    },
    /**
     *加密
     *@author chenguang
     *@date 2020/12/1 10:45
     */
    encrypt (txt, key) {
      const encryptor = new JSEncrypt();
      encryptor.setPublicKey(key || this.publicKey); // 设置公钥
      return encryptor.encrypt(txt); // 对需要加密的数据进行加密
    },
    decrypt (txt, key) {
      const decryptor = new JSEncrypt();
      decryptor.setPrivateKey(key);
      return decryptor.decrypt(txt);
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

          const loginData = {
            username: this.encrypt(this.loginForm.username),
            password: this.encrypt(this.loginForm.password),
            grant_type: 'password',
            client_id: 'browser',
            client_secret: 'browser'
          };

          userApi.login(loginData)
            .then(({ data }) => {
              if (data.code === this.$constant.responseCode.OK) { // 将认证令牌与刷新令牌放入cookie中
                setTokenInCookie({ access_token: data.data.access_token, expires_in: data.data.expires_in });
                setRefreshToken(data.data.refresh_token);

                if (this.remember) {
                  setStorage('username', this.encrypt(this.loginForm.username, p250));
                  setStorage('password', this.encrypt(this.loginForm.password, p250));
                  setStorage('remember', '1');
                } else {
                  removeStorage('username');
                  removeStorage('password');
                  removeStorage('remember');
                }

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

                this.$notify({
                  title: '提示',
                  message: h('span', { style: 'color: #F56C6C' }, data.msg)
                });
                this.loading = false;
              }
            })
            .catch(() => {
              this.loading = false;
            });
        } else {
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
.logo {
  position: fixed;
  top: 0;
  left: 200px;
  width: 150px;
  z-index: 999;

  img {
    display: block;
    max-width: 100%;
  }
}
  .login-panel {
    .el-input__inner {
      height: 54px;
      line-height: 54px;
      color: #000000;
      background-color: rgba(#C4C4C4, .13);
      border: 0;
      border-radius: 30px;
    }

    .el-button {
      width: 100%;
      height: 50px;
      line-height: 50px;
      background-color: #004D8C;
      border: 0;
      padding: 0;
      border-radius: 30px;
      box-shadow: 0 10px 24px rgba(44, 102, 200, 0.28);
    }

    .el-checkbox {
      margin-bottom: 20px;

      .el-checkbox__inner {
        border: 1px solid #666666;
        border-radius: 50%;
        background-color: transparent;
      }

      .el-checkbox__inner::after {
        border-color: #666666;
      }

      .el-checkbox__label {
        color: #666666;
        padding-left: 8px;
      }
    }
  }
</style>

<style lang="scss" scoped>
  .login-page {
    position: relative;
    width: 100%;
    height: 100%;
    background: url(./login_bg.png) no-repeat center;
    background-size: cover;
  }

  .login-panel {
    position: absolute;
    bottom: 180px;
    right: 200px;
  }

  .login-panel-content {
    position: relative;
    width: 415px;
    height: 500px;
    padding: 48px 45px;
    background-color: #ffffff;
    border-radius: 8px;
    box-sizing: border-box;
    z-index: 20;
  }

  .login-header {
    text-align: center;
    user-select: none;

    h2 {
      line-height: 60px;
      font-size: 42px;
      color: #004D8C;
      font-weight: normal;
      margin-top: 0;
      margin-bottom: 8px;
    }

    h4 {
      line-height: 20px;
      font-size: 16px;
      color: rgba(#222222, .67);
      font-weight: normal;
      margin-top: 0;
      margin-bottom: 46px;
    }
  }

  .show-pwd {
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    line-height: 16px;
    font-size: 16px;
    cursor: pointer;
    user-select: none;
  }

  .app-code {
    position: absolute;
    bottom: 8px;
    right: -180px;
    display: flex;

    &:hover .app-code-picture {
      transform: translateX(0);
    }

    .app-code-title {
      flex-grow: 0;
      width: 40px;
      height: 160px;
      padding: 32px 13px;
      line-height: 1.4;
      font-size: 14px;
      text-align: center;
      color: #242424;
      background-color: #e5e6e7;
      border-radius: 0 16px 16px 0;
      box-sizing: border-box;
      user-select: none;
      position: relative;
      z-index: 10;
    }

    .app-code-picture {
      display: flex;
      justify-content: center;
      align-content: center;
      width: 140px;
      height: 140px;
      background-color: #ffffff;
      border-radius: 0 16px 16px 0;
      margin-top: 10px;
      transform: translateX(-100%);
      transition: all .3s;
      overflow: hidden;

      img {
        display: block;
        max-width: 100%;
      }
    }
  }

  .copyright {
    position: absolute;
    bottom: 25px;
    left: 50%;
    transform: translateX(-50%);
    font-size: 18px;
    color: #ffffff;
    text-align: center;

    p {
      margin: 8px 0;
    }
  }
</style>
