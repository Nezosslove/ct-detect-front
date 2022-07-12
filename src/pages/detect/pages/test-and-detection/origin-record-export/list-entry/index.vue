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
                <el-form-item label="" prop="projectName">
                  <el-input v-model="searchForm.projectName" placeholder="工程名称" />
                </el-form-item>
                <el-form-item label="" prop="trustDept">
                  <el-input v-model="searchForm.trustDept" placeholder="委托单位" />
                </el-form-item>
                <el-form-item label="" prop="trustDate">
                  <el-date-picker
                    v-model="searchForm.trustDate"
                    type="daterange"
                    range-separator="至"
                    start-placeholder="委托日期"
                    end-placeholder="委托日期"
                    value-format="yyyy-MM-dd"
                  />
                </el-form-item>
                <el-form-item label="" prop="tableName">
                  <div class="t-flex-end">
                    <ProxyButton :code="$ActionTypes.RESET" @click="handleActions" />
                    <ProxyButton :code="$ActionTypes.SEARCH" @click="handleActions" />
                  </div>
                </el-form-item>
              </el-form>
            </div>
            <div class="t-layout--auto"></div>
          </div>
        </template>
        <template v-slot:actions="{ row }">
          <ProxyButton :code="$ActionTypes.EDIT" type="text" text="编辑封面" @click="action => handleActions(action, row)" />
          <ProxyButton :code="$ActionTypes.EXPORT" type="text" @click="action => handleActions(action, row)" />
        </template>
      </ProxyTable>
    </div>
    <ct-dialog
      title="导出"
      :visible.sync="showDialog"
      :close-on-click-modal="false"
      width="80%"
      height="80%"
    >
      <div class="t-layout-inline t-h-100">
        <div class="t-layout--basis t-w-25">
          <ul class="t-list">
            <li v-for="(item, index) of docList" :key="item.id" :class="{ 'is-active': index === activeIndex }" @click="onViewDoc(item, index)">{{ item.description }}</li>
          </ul>
        </div>
        <div class="t-layout--auto" v-loading="reportLoading">
          <div class="t-layout">
            <div class="t-layout--auto">
              <iframe
                id="iframe"
                style="width: 100%; height: 99%; border: 0;"
                :src="previewURL"
              ></iframe>
            </div>
            <div v-if="previewURL" class="t-layout--basis">
              <div style="display: flex; justify-content: center; align-items: center; padding: 16px;">
                <ProxyButton :show-icon="false" type="primary" @click="doDownload">下 载</ProxyButton>
              </div>
            </div>
          </div>
        </div>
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
