import api from '@/api/back/ios_code';

export default {
  data () {
    return {
    };
  },
  computed: {
  },
  mounted () {
    this.init();
  },
  methods: {
    init () {
    },
    async downloads (app) {
      console.log(app);
      if (app === 'ios') {
        const { data } = await api.ioserweima.getErWeiMa();
        const iosDownloadLink = data.data;
        window.location.href = iosDownloadLink;
      } else {
        const { data } = await api.ioserweima.androidDownloadLink();
        const androidDownloadLink = data.data;
        window.location.href = androidDownloadLink;
      }
    }
  }
};
