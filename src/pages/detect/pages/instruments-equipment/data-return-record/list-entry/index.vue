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
          <el-form-item class="mb--0" prop="instrumentCode">
            <el-input v-model="searchForm.instrumentCode" clearable placeholder="设备编号" />
          </el-form-item>
          <el-form-item class="mb--0" prop="deptName">
            <el-input v-model="searchForm.deptName" clearable placeholder="所属机构" />
          </el-form-item>
          <el-form-item class="mb--0" prop="startDate">
            <el-date-picker
              style="width:100%"
              v-model="searchForm.startDate"
              type="date"
              placeholder="开始日期"
              value-format="yyyy-MM-dd">
            </el-date-picker>
          </el-form-item>
          <el-form-item class="mb--0" prop="endDate">
            <el-date-picker
              style="width:100%"
              v-model="searchForm.endDate"
              type="date"
              placeholder="结束日期"
              value-format="yyyy-MM-dd">
            </el-date-picker>
          </el-form-item>
          <el-form-item class="mb--0">
            <ProxyButton :code="$ActionTypes.RESET" @click="handleActions" />
            <ProxyButton :code="$ActionTypes.SEARCH" @click="handleActions" />
          </el-form-item>
        </el-form>
      </template>

      <!-- <template v-slot:fileName="{ row }">
        <ct-uploader
          ref="ctUploader"
          :listShow="true"
          v-model="row.sessionId"
          disabled
          bucket="detectpublic"
        />
      </template> -->

      <template v-slot:actions="{ row }">
        <Authorized include="download" :canIAccess="actionButtons">
          <ProxyButton :code="$ActionTypes.DOWNLOAD" type="text" @click="action => handleActions(action, row)" />
        </Authorized>
        <Authorized include="playback" :canIAccess="actionButtons">
          <ProxyButton :code="$ActionTypes.PLAYBACK" type="text" @click="action => handleActions(action, row)" />
        </Authorized>
      </template>
    </ProxyTable>
    <ct-dialog
      title="监控视频"
      :visible.sync="showDialog"
      :close-on-click-modal="false"
      :resizable="false"
      class="video-dialog"
      width="960px"
      height="650px"
      @close="onDialogClose"
    >
      <FlvPlayer :url="videoURL" style="height: 100%;" />
    </ct-dialog>
  </div>
</template>

<script>
import controller from './controller';
import FlvPlayer from '@/components/flv-player';

export default {
  name: 'index',
  components: {
    FlvPlayer
  },
  mixins: [controller]
};
</script>

<style lang="scss">
.video-dialog {
  .content-container {
    border: 0 !important;
  }

  .dialog-wrapper {
    background: #000 !important;
  }
}
</style>
