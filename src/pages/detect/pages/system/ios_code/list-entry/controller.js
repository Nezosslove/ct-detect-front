import api from '@/api/back/ios_code';

export default {
  data () {
    return {
      token: ''
    };
  },
  computed: {
  },
  mounted () {
    this.init();
  },
  methods: {
    async init () {
      const { data } = await api.token();
      if (data.code === 200) {
        this.token = data.data;
      }
    },
    async downloads (app) {
      if (app === 'ios') {
        const { data } = await api.getErWeiMa({ dt: this.token }, true, { hello: '11' });
        if (data.code === 200) {
          const iosDownloadLink = data.data;
          window.location.href = iosDownloadLink;
        }
      } else {
        const { data } = await api.androidDownloadLink({ dt: this.token }, true, { hello: '11' });
        if (data.code === 200) {
          const { entity } = data.data;
          if (entity && entity.sessionId) {
            await this.getPreviewUrl(entity.sessionId);
          } else {
            this.$message.error('缺失安装包！');
          }
        }
      }
    },
    async getPreviewUrl (sessionId) {
      const { data } = await api.getPreviewUrl({ dt: this.token, sessionId }, true);
      if (data.code === 200) {
        const iosDownloadLink = data.data.url;
        window.location.href = iosDownloadLink;
      }
    }
  }
};
