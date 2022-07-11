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
    @fetch="fetchData"
  >
    <template v-slot:header>
      <div class="t-layout-inline">
        <div class="t-layout--auto">
          <el-form
            ref="search"
            :model="searchForm"
            inline
            label-position="right"
            label-width="100px"
            size="small"
          >
            <el-form-item label="" prop="recordDate">
              <el-date-picker
                v-model="searchForm.recordDate"
                type="daterange"
                range-separator="至"
                start-placeholder="记录日期"
                end-placeholder="记录日期"
                value-format="yyyy-MM-dd"
              />
            </el-form-item>
            <el-form-item label="" prop="instrumentCode">
              <el-input v-model="searchForm.instrumentCode" placeholder="主要仪器" />
            </el-form-item>
            <el-form-item label="" prop="userNames">
              <el-input v-model="searchForm.userNames" placeholder="检测人" />
            </el-form-item>
            <el-form-item label="" prop="record">
              <el-input v-model="searchForm.record" placeholder="记录人" />
            </el-form-item>
            <el-form-item label="" prop="review">
              <el-input v-model="searchForm.review" placeholder="复核人" />
            </el-form-item>
            <el-form-item label="">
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
