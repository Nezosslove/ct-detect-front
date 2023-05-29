<template>
  <div class="t-layout">
    <ProxyTable
      ref="proxyTable"
      :columns="columns"
      :dataSource="fetchData"
      @selection-change="onSelectionChange"
    >
      <template v-slot:header>
        <div>
          <Authorized include="add" :canIAccess="actionButtons">
            <ProxyButton :code="$ActionTypes.ADD" @click="handleActions" />
          </Authorized>
          <Authorized include="remove" :canIAccess="actionButtons">
            <ProxyButton :code="$ActionTypes.REMOVE" :disabled="hasSelection" @click="handleActions" />
          </Authorized>
        </div>
      </template>
      <template v-slot:actions="{ row }">
        <Authorized include="edit" :canIAccess="actionButtons">
          <ProxyButton :code="$ActionTypes.EDIT" type="text" @click="action => handleActions(action, row)" />
        </Authorized>
        <Authorized include="broadcast" :canIAccess="actionButtons">
          <ProxyButton code="broadcast" text="直播" type="text" @click="action => handleActions(action, row)" />
        </Authorized>
        <Authorized include="playback" :canIAccess="actionButtons">
          <ProxyButton code="playback" text="回放" type="text" @click="action => handleActions(action, row)" />
        </Authorized>
      </template>
    </ProxyTable>
    <ct-dialog
      title="监控视频"
      :visible.sync="showDialog"
      :close-on-click-modal="false"
      :resizable="false"
      class="iPlayer-dialog"
      width="960px"
      height="650px"
      @close="onDialogClose"
    >
      <Player :url="videoURL" style="height: 100%;" />
    </ct-dialog>
  </div>
</template>

<script>
import controller from './controller';
import Player from '@/components/player';

export default {
  name: 'index',
  components: {
    Player
  },
  mixins: [controller]
};
</script>

<style lang="scss">
.iPlayer-dialog {
  .dialog-wrapper {
    padding: 0 !important;
  }

  .content-container {
    padding: 0 !important;
    border: 0 !important;
    overflow: hidden !important;
  }

  .dialog-wrapper {
    background: #000 !important;
  }
}
</style>
