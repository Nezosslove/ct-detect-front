<template>
  <div class="t-layout">
    <div class="t-layout--basis t-mb-16">
      <el-input v-model="search" size="small" @input="onSearch" />
    </div>
    <div class="t-layout--auto">
      <ProxyTree
        ref="proxyTree"
        :setting="setting"
        :dataSource="dataSource"
        :beforeClick="beforeClick"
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
