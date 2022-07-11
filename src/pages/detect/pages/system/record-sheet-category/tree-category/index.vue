<template>
  <div class="t-layout">
    <div class="t-layout--basis t-mb-16">
      <ProxyButton v-if="enableAddButton" :code="$ActionTypes.ADD" @click="handleActions" />
      <ProxyButton v-if="enableEditButton" :code="$ActionTypes.EDIT" :disabled="disabled" @click="handleActions" />
      <ProxyButton v-if="enableRemoveButton" :code="$ActionTypes.REMOVE" :disabled="disabled" @click="handleActions" />
    </div>
    <div class="t-layout--auto">
      <ProxyTree
        ref="proxyTree"
        :setting="setting"
        :dataSource="dataSource"
        @click="onNodeClick"
        @register="onRegister"
      />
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
