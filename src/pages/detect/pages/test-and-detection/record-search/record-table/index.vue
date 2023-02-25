<template>
  <div class="t-layout">
    <div class="t-layout--auto" v-loading="reportLoading">
      <template  v-for="(doc, index) in docList">
        <iframe
          :key="doc.object.id"
          :id="`iframe${index}`"
          style="width: 100%; height: 99%; border: 0"
          :src="previewURLs[index]"
        />
      </template>
    </div>
  </div>
</template>

<script>
import api from '@/api/test-and-detection/record-search';
import { baseURL } from '@/common/js/ip';

export default {
  name: 'RecordTable',
  props: {
    params: {
      type: Object,
      default: () => ({})
    }
  },
  data () {
    return {
      reportLoading: true,
      previewURLs: [],
      docList: []
    };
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
    async doShow ({ recordReviewId }) {
      try {
        const { data } = await api.show({ recordReviewId });

        if (data.code === 200) {
          this.docList = data.data || [];
          this.docList.forEach((doc, index) => {
            this.onViewDoc(doc, index);
          });
        }
      } catch (e) {}
    },
    onViewDoc (item, index) {
      this.previewURLs[
        index
      ] = `${baseURL}/report/reportJsp/showReport.jsp?rpx=${item.description}.rpx&id=${item.object.id}`;
      this.$nextTick(() => {
        this.reportLoading = true;
        document.querySelector(`#iframe${index}`).onload = () => {
          this.reportLoading = false;
        };
      });
    }
  }
};
</script>
