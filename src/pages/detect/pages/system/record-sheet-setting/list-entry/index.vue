<template>
  <ProxyTable
    ref="proxyTable"
    :columns="columns"
    :dataSource="fetchData"
    @selection-change="onSelectionChange"
  >
    <template v-slot:header>
      <div class="t-layout-inline">
        <div class="t-layout--auto">
          <Authorized :include="$ActionTypes.ADD" :canIAccess="actionButtons">
            <ProxyButton :code="$ActionTypes.ADD" @click="handleActions" />
          </Authorized>
          <Authorized :include="$ActionTypes.REMOVE" :canIAccess="actionButtons">
            <ProxyButton :code="$ActionTypes.REMOVE" :disabled="hasSelection" @click="handleActions" />
          </Authorized>
          <!-- <ProxyButton v-if="actionButtons.includes($ActionTypes.ADD)" :code="$ActionTypes.ADD" @click="handleActions" /> -->
          <!-- <ProxyButton v-if="actionButtons.includes($ActionTypes.REMOVE)" :code="$ActionTypes.REMOVE" :disabled="hasSelection" @click="handleActions" /> -->
        </div>
        <div class="t-layout--basis t-layout-inline">
          <div>
            <el-input
              v-model="searchForm.search"
              size="small"
              @input="doQuery"
            />
          </div>
          <el-popover
            placement="bottom"
            title="高级搜索"
            width="800"
            trigger="click"
          >
            <el-form
              ref="search"
              :model="searchForm"
              label-position="right"
              label-width="100px"
              size="small"
            >
              <el-row :gutter="24">
                <el-col :span="12">
                  <el-form-item label="表名称：" prop="tableName">
                    <el-input v-model="searchForm.tableName" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="表编号：" prop="tableNum">
                    <el-input v-model="searchForm.tableNum" />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="24">
                <el-col :span="12">
                  <el-form-item label="所属分类：" prop="classify">
                    <ProxyTreeSelect
                      class="t-w-100"
                      v-model="searchForm.classify"
                      :data-source="classifyList"
                      :multiple="false"
                    />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="24">
                <el-col :span="24">
                  <div class="t-flex-end">
                    <ProxyButton :code="$ActionTypes.RESET" @click="handleActions" />
                    <ProxyButton :code="$ActionTypes.SEARCH" @click="handleActions" />
                  </div>
                </el-col>
              </el-row>
            </el-form>
            <ProxyButton class="t-ml-16" slot="reference" :code="$ActionTypes.ADVANCE_SEARCH" />
          </el-popover>
        </div>
      </div>
    </template>
    <template v-slot:actions="{ row }">
      <Authorized :include="$ActionTypes.SHOW" :canIAccess="actionButtons">
        <ProxyButton :code="$ActionTypes.SHOW" type="text" @click="action => handleActions(action, row)" />
      </Authorized>
      <Authorized :include="$ActionTypes.EDIT" :canIAccess="actionButtons">
        <ProxyButton :code="$ActionTypes.EDIT" type="text" @click="action => handleActions(action, row)" />
      </Authorized>
      <!-- <ProxyButton v-if="actionButtons.includes($ActionTypes.SHOW)" :code="$ActionTypes.SHOW" type="text" @click="action => handleActions(action, row)" /> -->
      <!-- <ProxyButton v-if="actionButtons.includes($ActionTypes.EDIT)" :code="$ActionTypes.EDIT" type="text" @click="action => handleActions(action, row)" /> -->
    </template>
  </ProxyTable>
</template>

<script>
import controller from './controller';

export default {
  name: 'index',
  mixins: [controller]
};
</script>
