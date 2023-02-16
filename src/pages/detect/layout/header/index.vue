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
      <div class="item clickable">
        <svg-icon fill="#122a88" :size="24" icon-class="icon_doc" @click="openDocDialog"/>
      </div>
      <div class="item clickable" @click="openPasswordDialog">
        <svg-icon fill="#122a88" :size="24" icon-class="icon_password"/>
      </div>
      <div class="item clickable" @click="logoutFn">
        <svg-icon fill="#122a88" :size="24" icon-class="icon_logout"/>
      </div>
    </div>
    <ct-dialog
      title="修改密码"
      :visible.sync="showPasswordDialog"
      :close-on-click-modal="false"
      width="70%"
      height="70%"
    >
      <div class="t-layout">
        <div class="t-layout--auto">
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
        <div class="t-layout--basis t-dialog-footer">
          <ProxyButton :code="$ActionTypes.SAVE" :show-icon="false" type="primary" @click="doSave"></ProxyButton>
        </div>
      </div>
    </ct-dialog>
    <PreviewPDF />
    <ct-dialog
      title="帮助文档"
      :visible.sync="showDocDialog"
      :close-on-click-modal="false"
      width="70%"
      height="70%"
    >
      <div class="t-layout-inline t-h-100">
        <div class="t-layout--basis t-w-25">
          <ul class="t-list">
            <li v-for="(item, index) of docList" :key="item.id" :class="{ 'is-active': index === activeIndex }" @click="onViewDoc(item, index)">{{ item.fileName }}</li>
          </ul>
        </div>
        <div class="t-layout--auto">
          <div class="t-layout">
            <div class="t-layout--auto">
              <iframe
                v-if="helpDocURL"
                class="previewIframe"
                style="width: 100%; height: 99%; border: 0;"
                :src="helpDocURL"
              ></iframe>
              <div v-else style="line-height: 3; text-align: center;">暂无附件</div>
            </div>
            <div v-if="helpDocURL" class="t-layout--basis">
              <div style="display: flex; justify-content: center; align-items: center; padding: 16px;">
                <ProxyButton :show-icon="false" type="primary" @click="doDownload">下 载</ProxyButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ct-dialog>
  </header>
</template>

<script>
import PreviewPDF from '@/components/previewPDF';
import { mapGetters } from 'vuex';
import user from '@/api/back/user';
import JSEncrypt from 'jsencrypt/bin/jsencrypt';
import { validateRequired, validatePassword } from '@/common/js/shared';
import fileManageApi from '@/api/back/file-manage';
import uploadApi from '@/api/upload';

/** 密钥对生成 http://web.chacuo.net/netrsakeypair */
const publicKey = 'MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQDE9qTmEHxIyn8eq4lHenRZqMxH\n' +
  'cPfO3K9I8+dg9i/7E2UjOPq6EhaNLfAogdiEUD9Qv/dgcacDW+nti4RJ9K+tMLwj\n' +
  '86KFU4kXQzCql5VtsUYcRStGF9MjfOLdZhcS3At+AsLcx71v/pmUm0kAOK+unDak\n' +
  'Cvj3sMO3K6gWRDs32wIDAQAB';

export default {
  name: 'index',
  components: {
    PreviewPDF
  },
  data () {
    return {
      publicKey,
      showPasswordDialog: false,
      formData: {},
      docList: [],
      showDocDialog: false,
      helpDocURL: '',
      activeIndex: 0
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
    openDocDialog () {
      this.getHelpDoc();
      this.showDocDialog = true;
    },
    async onViewDoc (item, index = 0) {
      await this.getPreviewURL(item);

      this.activeIndex = index;
      this.helpDocURL = item._url;
      this._downloadURL = item._downloadURL;
    },
    setFullURL (url) {
      if (!url) {
        return null;
      }
      return '/static/plugin/pdfjs/web/viewer.html' + '?file=' + encodeURIComponent(url);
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
    },
    async getHelpDoc () {
      try {
        const { data } = await fileManageApi.listJsonByModular({
          modular: '帮助手册'
        });

        if (data.code === 200) {
          this.docList = data.data.tableList.map(item => {
            item._url = null;
            return item;
          });

          if (this.docList[0]) {
            this.onViewDoc(this.docList[0]);
          }
        }
      } catch (e) {}
    },
    async getPreviewURL (item) {
      if (item._url) {
        return;
      }

      try {
        const { data: d } = await uploadApi.findBySessionId({ sessionId: item.sessionId });

        if (d.code === 200) {
          item._attachmentId = d.data[0].id;

          const { data } = await uploadApi.getPreviewUrl({ attachmentId: item._attachmentId });

          if (data.code === 200) {
            item._url = this.setFullURL(data.data.url);
            item._downloadURL = data.data.url;
          }
        }
      } catch (e) {}
    },
    doDownload () {
      window.open(this._downloadURL);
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
  box-shadow: 0 1px 4px rgba(#122a88, .14);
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
    &.clickable {
      cursor: pointer;
    }
  }

  .avatar {
    display: flex;
    align-items: center;

    .userinfo {
      font-size: 12px;
      color: #000000;
      margin-left: 8px;

      span:last-child {
        color: #122a88;
        margin-top: 4px;
      }
    }

    span {
      display: block;
    }
  }
}
</style>
