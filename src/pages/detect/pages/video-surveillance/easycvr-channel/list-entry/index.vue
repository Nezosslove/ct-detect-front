<template>
  <div class="t-layout">
    <ProxyTable
      ref="proxyTable"
      :columns="columns"
      :dataSource="fetchData"
      @selection-change="onSelectionChange"
    >
      <template v-slot:header>
        <div class="mb-16">
          <Authorized include="channelsconfig" :canIAccess="actionButtons">
            <ProxyButton text="获取通道/更新状态" @click="handleActions('channelsconfig')" />
          </Authorized>
          <Authorized include="remove" :canIAccess="actionButtons">
            <ProxyButton :code="$ActionTypes.REMOVE" :disabled="hasSelection" @click="handleActions" />
          </Authorized>
        </div>
        <el-form
          ref="search"
          :model="searchForm"
          size="small"
          inline
        >
          <el-form-item class="mb--0" prop="parentDeviceID">
            <el-select v-model="searchForm.parentDeviceID" multiple clearable filterable placeholder="设备名称">
              <el-option
                v-for="item in devicesList"
                :label="item.deviceName"
                :value="item.deviceID"
                :key="item.deviceID"
              />
            </el-select>
          </el-form-item>
          <el-form-item class="mb--0" prop="name">
            <el-input v-model="searchForm.name" placeholder="通道名称" clearable/>
          </el-form-item>
          <el-form-item class="mb--0" prop="online">
            <el-select v-model="searchForm.online" clearable filterable placeholder="通道状态">
              <el-option
                v-for="item in onlineList"
                :label="item.displayName"
                :value="item.displayValue"
                :key="item.displayValue"
              />
            </el-select>
          </el-form-item>
          <el-form-item class="mb--0">
            <ProxyButton :code="$ActionTypes.SEARCH" @click="handleActions" />
            <ProxyButton :code="$ActionTypes.RESET" @click="handleActions" />
          </el-form-item>
        </el-form>
      </template>
      <template v-slot:snapUrl="{ row }">
        <el-image
          v-if="row.snapUrl"
          style="width: 60px; height: 40px"
          :src="row.snapUrl"
          :preview-src-list="[row.snapUrl]"
        />
      </template>
      <template v-slot:actions="{ row }">
        <ProxyButton text="查看监控" :code="$ActionTypes.SHOW" type="text" @click="action => handleActions(action, row)" />
        <Authorized include="edit" :canIAccess="actionButtons">
          <ProxyButton :code="$ActionTypes.EDIT" type="text" @click="action => handleActions(action, row)" />
        </Authorized>
      </template>
    </ProxyTable>
    <MonitorVideoView ref="MonitorVideoView" @close="onVideoClose" />
  </div>
</template>

<script>
import controller from './controller';
import MonitorVideoView from '@/components/monitor-video-view';

export default {
  name: 'index',
  components: {
    MonitorVideoView
  },
  mixins: [controller]
};
</script>

<style lang="scss" scoped>
table {
  width: 100%;
  border-collapse: collapse;

  td {
    padding: 8px;
    font-size: 14px;
    color: #646464;
    border: 1px solid #646464;
  }
}
</style>
