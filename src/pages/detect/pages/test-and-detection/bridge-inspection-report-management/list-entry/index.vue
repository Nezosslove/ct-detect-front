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
            <el-input v-model="searchForm.name" placeholder="报告名称" clearable/>
          </el-form-item>
          <el-form-item class="mb--0" prop="projectName">
            <el-input v-model="searchForm.projectName" placeholder="项目名称" clearable/>
          </el-form-item>
          <el-form-item class="mb--0" prop="status">
            <el-select
              class="w-full"
              v-model="searchForm.status"
              clearable
              placeholder="报告生成状态"
              filterable
              multiple
              size="small"
            >
              <el-option
                v-for="item in statusList"
                :key="item.id"
                :label="item.displayName"
                :value="item.displayValue"
              />
            </el-select>
          </el-form-item>
          <el-form-item class="mb--0">
            <ProxyButton :code="$ActionTypes.SEARCH" @click="handleActions" />
            <ProxyButton :code="$ActionTypes.RESET" @click="handleActions" />
          </el-form-item>
        </el-form>
      </template>
      <template v-slot:actions="{ row }">
        <Authorized include="edit" :canIAccess="row.showTableBtns">
          <ProxyButton :code="$ActionTypes.EDIT" type="text" @click="action => handleActions(action, row)" />
        </Authorized>
        <Authorized include="generate" :canIAccess="row.showTableBtns">
          <ProxyButton code="generate" text="重新生成" type="text" @click="action => handleActions(action, row)" />
        </Authorized>
        <Authorized include="downLoad" :canIAccess="row.showTableBtns">
          <ProxyButton code="downLoad" text="下载报告" type="text" @click="action => handleActions(action, row)" />
        </Authorized>
      </template>
    </ProxyTable>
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
