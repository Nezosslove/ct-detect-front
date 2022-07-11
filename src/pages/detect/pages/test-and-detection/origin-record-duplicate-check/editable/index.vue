<template>
  <div class="t-layout-inline t-h-100">
    <div class="t-layout--basis t-w-25">
      <ul class="t-list">
        <li class="is-active">{{ reportName }}</li>
      </ul>
    </div>
    <div class="t-layout--auto" v-loading="loading">
      <iframe
        id="iframe"
        style="width: 100%; height: 99%; border: 0;"
        :src="previewURL"
      ></iframe>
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
