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
          <Authorized include="add" :canIAccess="actionButtons">
            <ProxyButton :code="$ActionTypes.ADD" @click="handleActions" />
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
          <el-form-item class="mb--0" prop="name">
            <el-input v-model="searchForm.name" placeholder="外检项目名称" />
          </el-form-item>
          <el-form-item class="mb--0" prop="deptName">
            <el-input v-model="searchForm.deptName" placeholder="所属机构" />
          </el-form-item>
          <el-form-item class="mb--0" prop="channelName">
            <el-input v-model="searchForm.channelName" placeholder="使用的监控" />
          </el-form-item>
          <el-form-item class="mb--0" prop="createBy">
            <el-input v-model="searchForm.createBy" placeholder="创建人" />
          </el-form-item>
          <el-form-item class="mb--0">
            <ProxyButton :code="$ActionTypes.RESET" @click="handleActions" />
            <ProxyButton :code="$ActionTypes.SEARCH" @click="handleActions" />
          </el-form-item>
        </el-form>
      </template>
      <template v-slot:planStartDate="{ row }">
        {{ row.planStartDate }} 至 {{ row.planEndDate }}
      </template>
      <template v-slot:realStartDate="{ row }">
        {{ row.realStartDate }} 至 {{ row.realEndDate }}
      </template>
      <template v-slot:actions="{ row }">
        <Authorized include="show" :canIAccess="actionButtons">
          <ProxyButton :code="$ActionTypes.SHOW" type="text" @click="action => handleActions(action, row)" />
        </Authorized>
        <Authorized include="edit" :canIAccess="actionButtons">
          <ProxyButton :code="$ActionTypes.EDIT" type="text" @click="action => handleActions(action, row)" />
        </Authorized>
        <Authorized include="broadcast" :canIAccess="actionButtons">
          <ProxyButton :code="$ActionTypes.BROADCAST" type="text" @click="action => handleActions(action, row)" />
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
