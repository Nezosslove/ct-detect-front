<template>
  <ProxyTable
    ref="proxyTable"
    :loading="loading"
    :columns="columns"
    :dataSource="dataSource"
    :keywords.sync="search"
    :current-page.sync="pageNum"
    :page-size.sync="pageSize"
    :total="total"
    @selection-change="onSelectionChange"
    @fetch="fetchData"
  >
    <template v-slot:header>
      <div class="t-layout-inline">
        <div class="t-layout--auto"></div>
        <div class="t-layout--basis t-layout-inline">
          <el-form
            ref="search"
            :model="searchForm"
            inline
            label-position="right"
            label-width="100px"
            size="small"
          >
            <el-form-item label="" prop="tableName">
              <el-input v-model="searchForm.tableName" />
            </el-form-item>
            <el-form-item label="" prop="tableName">
              <el-input v-model="searchForm.tableName" />
            </el-form-item>
            <el-form-item label="" prop="tableName">
              <el-input v-model="searchForm.tableName" />
            </el-form-item>
            <el-form-item label="" prop="tableName">
              <div class="t-flex-end">
                <ProxyButton :code="$ActionTypes.RESET" @click="handleActions" />
                <ProxyButton :code="$ActionTypes.SEARCH" @click="handleActions" />
              </div>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </template>
    <template v-slot:actions="{ row }">
      <ProxyButton :code="$ActionTypes.SHOW" type="text" @click="action => handleActions(action, row)" />
      <ProxyButton :code="$ActionTypes.EXPORT" type="text" @click="action => handleActions(action, row)" />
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
