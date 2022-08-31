<template>
  <div class="t-layout">
    <div class="t-layout--auto">
      <ProxyTable
        ref="proxyTable"
        :loading="loading"
        :columns="columns"
        :dataSource="dataSource"
        :current-page.sync="pageNum"
        :page-size.sync="pageSize"
        :total="total"
        highlight-current-row
        @row-click="onRowClick"
        @fetch="fetchData"
      >
        <template v-slot:header>
          <div class="t-layout-inline">
            <div class="t-layout--basis t-layout-inline">
              <el-form
                ref="search"
                :model="searchForm"
                inline
                label-position="right"
                label-width="100px"
                size="small"
              >
                <el-form-item label="" prop="search">
                  <el-input v-model="searchForm.search" placeholder="搜索" @input="doQuery" />
                </el-form-item>
              </el-form>
            </div>
            <div class="t-layout--auto"></div>
          </div>
        </template>
      </ProxyTable>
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
