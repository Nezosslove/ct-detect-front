<template>
  <div class="t-layout">
    <div class="t-layout--basis t-mb-16">
      <ProxyButton type="primary" @click="openAuthDialog">设置权限</ProxyButton>
    </div>
    <div class="t-layout--auto">
      <ProxyTree
        ref="proxyTree"
        :setting="setting"
        :dataSource="staticDataSource"
        :checkable="true"
        :disabled="true"
        multiple
        @register="onRegister"
      ></ProxyTree>
    </div>
    <ct-dialog
      title="设置权限"
      :visible.sync="showAuthDialog"
      :close-on-click-modal="false"
      width="70%"
      height="70%"
    >
      <div class="t-layout">
        <div class="t-layout--auto">
          <ProxyTree
            :dataSource="dataSource"
            :checkable="true"
            :checkStrictly="true"
            multiple
            @change="onChange"
          ></ProxyTree>
        </div>
        <div class="t-layout--basis t-dialog-footer">
          <ProxyButton :code="$ActionTypes.SAVE" :show-icon="false" type="primary" @click="doSave"></ProxyButton>
        </div>
      </div>
    </ct-dialog>
  </div>
</template>

<script>
import controller from './controller';

export default {
  name: 'index',
  mixins: [controller]
};
</script>

<style scoped>

</style>
