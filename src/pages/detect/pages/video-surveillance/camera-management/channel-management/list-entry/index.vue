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
        <Authorized include="show" :canIAccess="actionButtons">
          <ProxyButton :code="$ActionTypes.SHOW" type="text" @click="action => handleActions(action, row)" />
        </Authorized>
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
      :title="`${live ? '直播' : '回放'}`"
      :visible.sync="showDialog"
      :close-on-click-modal="false"
      :resizable="false"
      class="iPlayer-dialog"
      width="960px"
      height="650px"
      @close="onDialogClose"
    >
      <Player ref="iPlayer" :live="live" style="height: 100%;" />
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
