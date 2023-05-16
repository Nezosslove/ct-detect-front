<template>
  <div class="t-layout">
    <ProxyTable
      ref="proxyTable"
      :columns="columns"
      :pagination="false"
      :dataSource="fetchData"
      @selection-change="onSelectionChange"
    >
      <template v-slot:header>
        <div class="t-layout-inline">
          <div class="t-layout--auto">
            <Authorized :include="$ActionTypes.ADD" :canIAccess="actionButtons">
              <ProxyButton :code="$ActionTypes.ADD" text="上传" @click="handleActions" />
            </Authorized>
            <Authorized :include="$ActionTypes.REMOVE" :canIAccess="actionButtons">
              <ProxyButton :code="$ActionTypes.REMOVE" :disabled="hasSelection" @click="handleActions" />
            </Authorized>
            <!-- <ProxyButton v-if="actionButtons.includes($ActionTypes.ADD)" :code="$ActionTypes.ADD" text="上传" @click="handleActions" /> -->
            <!-- <ProxyButton v-if="actionButtons.includes($ActionTypes.REMOVE)" :code="$ActionTypes.REMOVE" :disabled="hasSelection" @click="handleActions" /> -->
          </div>
          <div class="t-layout--basis"></div>
        </div>
      </template>
      <template v-slot:actions="{ row }">
        <Authorized :include="$ActionTypes.SHOW" :canIAccess="actionButtons">
          <ProxyButton :code="$ActionTypes.SHOW" type="text" @click="action => handleActions(action, row)" />
        </Authorized>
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
