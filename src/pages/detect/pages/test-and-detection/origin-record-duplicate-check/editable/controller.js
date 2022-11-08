import api from '@/api/test-and-detection/origin-record-duplicate-check';
import { baseURL } from '@/common/js/ip';

export default {
  props: {
    params: {
      type: Object,
      default: () => ({})
    }
  },
  data () {
    return {
      previewURL: '',
      reportName: '',
      loading: true
    };
  },
  async created () {
    this.init(this.params);
  },
  methods: {
    init ({ action, record } = {}) {
      const { $ActionTypes } = this;

      switch (action) {
        case $ActionTypes.SHOW:
          this.doShow(record);
          break;
      }
    },
    async doShow ({ objId }) {
      try {
        const { data } = await api.showTable({ id: objId });

        if (data.code === 200) {
          const { object, description } = data.data;

          this.reportName = description;
          this.previewURL = `${baseURL}/report/reportJsp/showReport.jsp?rpx=${description}.rpx&id=${object.id}`;

          document.querySelector('#iframe').onload = () => {
            this.loading = false;
          };
        }
      } catch (e) {}
    }
  }
};
