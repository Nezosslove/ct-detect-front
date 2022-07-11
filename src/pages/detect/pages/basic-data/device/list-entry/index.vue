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
        <div class="t-layout--auto">
          <ProxyButton :code="$ActionTypes.ADD" @click="handleActions" />
          <ProxyButton :code="$ActionTypes.IMPORT" @click="handleActions" />
          <ProxyButton :code="$ActionTypes.EXPORT" @click="handleActions" />
          <ProxyButton :code="$ActionTypes.REMOVE" :disabled="hasSelection" @click="handleActions" />
        </div>
        <div class="t-layout--basis t-layout-inline">
          <div>
            <el-input
              v-model="searchForm.search"
              size="small"
              @input="fetchData"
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
                  <el-form-item label="姓名：" prop="username">
                    <el-input v-model="searchForm.username" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="员工号：" prop="employeeNumber">
                    <el-input v-model="searchForm.employeeNumber" />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="24">
                <el-col :span="12">
                  <el-form-item label="账号：" prop="loginname">
                    <el-input v-model="searchForm.loginname" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="手机号：" prop="phone">
                    <el-input v-model="searchForm.phone" />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="24">
                <el-col :span="12">
                  <el-form-item label="账号状态：" prop="status">
                    <el-input v-model="searchForm.status" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="所属机构：" prop="deptNames">
                    <el-input v-model="searchForm.deptName" />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="24">
                <el-col :span="12">
                  <el-form-item label="所属角色：" prop="roleNames">
                    <el-input v-model="searchForm.roleName" />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="24">
                <el-col :span="24">
                  <ProxyButton :code="$ActionTypes.SEARCH" @click="handleActions" />
                  <ProxyButton :code="$ActionTypes.RESET" @click="handleActions" />
                </el-col>
              </el-row>
            </el-form>
            <ProxyButton class="t-ml-16" slot="reference" :code="$ActionTypes.ADVANCE_SEARCH" />
          </el-popover>
        </div>
      </div>
    </template>
    <template v-slot:actions="{ row }">
      <ProxyButton :code="$ActionTypes.SHOW" type="text" @click="action => handleActions(action, row)" />
      <ProxyButton :code="$ActionTypes.EDIT" type="text" @click="action => handleActions(action, row)" />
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
