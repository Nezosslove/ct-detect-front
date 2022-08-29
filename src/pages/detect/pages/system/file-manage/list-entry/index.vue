<template>
  <div class="t-layout">
    <ProxyTable
      ref="proxyTable"
      :loading="loading"
      :columns="columns"
      :dataSource="dataSource"
      :pagination="false"
      @selection-change="onSelectionChange"
      @fetch="fetchData"
    >
      <template v-slot:header>
        <div class="t-layout-inline">
          <div class="t-layout--auto">
            <ProxyButton :code="$ActionTypes.ADD" text="上传" @click="handleActions" />
            <ProxyButton :code="$ActionTypes.REMOVE" :disabled="hasSelection" @click="handleActions" />
          </div>
          <div class="t-layout--basis"></div>
        </div>
      </template>
      <template v-slot:actions="{ row }">
        <ProxyButton :code="$ActionTypes.SHOW" type="text" @click="action => handleActions(action, row)" />
      </template>
    </ProxyTable>
    <div style="position: absolute; top: 0; left: -9999px; visibility: hidden;">
      <ct-uploader
        ref="uploader"
        v-model="sessionId"
        :multiple="multiple"
        @item-upload-success="onUploadSuccess"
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
