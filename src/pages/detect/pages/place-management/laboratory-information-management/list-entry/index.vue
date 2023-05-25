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
          <el-form-item class="mb--0" prop="deptName">
            <el-input v-model="searchForm.deptName" placeholder="场所名称" clearable/>
          </el-form-item>
          <el-form-item class="mb--0" prop="type">
            <el-input v-model="searchForm.type" placeholder="场所类型" clearable/>
          </el-form-item>
          <el-form-item class="mb--0" prop="location">
            <el-input v-model="searchForm.location" placeholder="所在地" clearable/>
          </el-form-item>
          <el-form-item class="mb--0">
            <ProxyButton :code="$ActionTypes.SEARCH" @click="handleActions" />
            <ProxyButton :code="$ActionTypes.RESET" @click="handleActions" />
          </el-form-item>
        </el-form>
      </template>
      <template v-slot:actions="{ row }">
        <Authorized include="show" :canIAccess="actionButtons">
          <ProxyButton :code="$ActionTypes.SHOW" type="text" @click="action => handleActions(action, row)" />
        </Authorized>
        <Authorized include="edit" :canIAccess="actionButtons">
          <ProxyButton :code="$ActionTypes.EDIT" type="text" @click="action => handleActions(action, row)" />
        </Authorized>
        <Authorized include="mapPoint" :canIAccess="actionButtons">
          <ProxyButton code="mapPoint" text="地图描点" type="text" @click="action => handleActions(action, row)" />
        </Authorized>
      </template>
    </ProxyTable>
    <ct-dialog
      title="地图描点"
      :visible.sync="showDialog"
      :close-on-click-modal="false"
      :resizable="false"
      width="960px"
      height="700px"
      @close="onDialogClose"
    >
      <div style="position: relative;">
        <el-button size="small" style="position: absolute; top: 0; left: 0; z-index: 100;" @click="removeMapPoint">删除标记</el-button>
        <div ref="mapPointContainer" style="width: 912px; height: 620px;"></div>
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

<style lang="scss" scoped>

</style>
