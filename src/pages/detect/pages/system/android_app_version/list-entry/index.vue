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
                  <el-form-item label="版本号：" prop="versionNum">
                    <el-input v-model="searchForm.versionNum" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="平台：" prop="platform">
                    <el-input v-model="searchForm.platform" />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="24">
                <el-col :span="12">
                  <el-form-item label="创建人：" prop="createBy">
                    <el-input v-model="searchForm.createBy" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="创建时间" prop="createDate">
                    <el-date-picker
                      style="width: 100%;"
                      v-model="searchForm.createDate"
                      type="daterange"
                      range-separator="至"
                      start-placeholder="开始日期"
                      end-placeholder="结束日期"
                      value-format="yyyy-MM-dd"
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
