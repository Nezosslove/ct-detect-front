<template>
  <div class="t-layout">
    <div class="t-layout--auto">
      <ProxyTree
        ref="proxyTree"
        :setting="setting"
        :dataSource="dataSource"
        @click="onNodeClick"
        @register="onRegister"
      ></ProxyTree>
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
