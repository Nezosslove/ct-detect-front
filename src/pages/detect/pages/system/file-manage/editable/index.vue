<template>
  <div class="t-layout">
    <div class="t-layout--auto">
      <div v-if="previewImageURL" style="text-align: center;">
        <img
          :src="previewImageURL"
          style="display: inline-block; max-width: 100%;"
        />
      </div>
      <iframe
        v-if="previewPDFURL"
        class="previewIframe"
        style="width: 100%; height: 99%; border: 0;"
        :src="previewPDFURL"
      />
      <span
        v-if="!previewImageURL && !previewPDFURL"
        style="display: block; padding: 32px; text-align: center;"
      >暂不支持该文件预览</span>
    </div>
    <div class="t-layout--basis">
      <div v-if="downloadURL" style="display: flex; justify-content: center; align-items: center; padding: 16px;">
        <ProxyButton :show-icon="false" type="primary" @click="doDownload">下 载</ProxyButton>
      </div>
    </div>
  </div>
</template>

<script>
import controller from './controller';

export default {
  name: 'index',
  mixins: [controller]
};
</script>
