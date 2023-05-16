<template>
  <ProxyTable
    ref="proxyTable"
    :columns="columns"
    :dataSource="fetchData"
    row-key="id"
    @selection-change="onSelectionChange"
  >
    <template v-slot:header>
      <div class="t-layout-inline">
        <div class="t-layout--auto">
          <Authorized :include="$ActionTypes.ADD" :canIAccess="actionButtons">
            <ProxyButton :code="$ActionTypes.ADD" @click="handleActions" />
          </Authorized>
          <Authorized :include="$ActionTypes.RESET_PASSWORD" :canIAccess="actionButtons">
            <ProxyButton :code="$ActionTypes.RESET_PASSWORD" :disabled="hasSelection" @click="handleActions" />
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
                    <el-select v-model="searchForm.status" clearable class="t-w-100">
                      <el-option
                        v-for="item in accountStatusList"
                        :key="item.displayValue"
                        :label="item.displayName"
                        :value="item.displayValue"
                      />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="所属机构：" prop="deptName">
                    <el-input v-model="searchForm.deptName" />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="24">
                <el-col :span="12">
                  <el-form-item label="所属角色：" prop="roleName">
                    <el-input v-model="searchForm.roleName" />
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
