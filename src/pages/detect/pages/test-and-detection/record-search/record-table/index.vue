<template>
  <div class="t-layout-inline t-h-100">
    <div class="t-layout--basis t-w-25">
      <ul class="t-list">
        <li
          v-for="(item, index) of docList"
          :key="item.id"
          :class="{ 'is-active': index === activeIndex }"
          @click="onViewDoc(item, index)"
          style="white-space: normal"
        >
          {{ item.name }}
        </li>
      </ul>
    </div>
    <div class="t-layout--auto" v-loading="reportLoading">
      <div class="t-layout">
        <div class="t-layout--auto">
          <iframe
            id="iframe"
            style="width: 100%; height: 99%; border: 0"
            :src="previewURL"
          />
        </div>
      </div>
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
      activeIndex: null,
      previewURL: '',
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
          this.docList = Object.freeze(data.data);
          if (this.docList[0]) {
            this.onViewDoc(this.docList[0], 0);
          }
        }
      } catch (e) {}
    },
    onViewDoc (item, index) {
      if (this.activeIndex === index) {
        return;
      }
      this.activeIndex = index;
      this.previewURL = `${baseURL}/report/reportJsp/showReport.jsp?rpx=${
        item.description
      }.rpx&id=${item.object.id}&pageNo=${item.pageNo || ''}&employeeNumber=${
        item.employeeNumber
      }`;
      this.reportLoading = true;
      document.querySelector('#iframe').onload = () => {
        this.reportLoading = false;
      };
    }
  }
};
</script>
