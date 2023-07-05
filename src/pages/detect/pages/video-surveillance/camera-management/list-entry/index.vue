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
          <el-form-item class="mb--0" prop="laboratoryManagerName">
            <el-input v-model="searchForm.laboratoryManagerName" placeholder="场所名称" />
          </el-form-item>
          <el-form-item class="mb--0" prop="name">
            <el-input v-model="searchForm.name" placeholder="录像机名称" />
          </el-form-item>
          <el-form-item class="mb--0" prop="ip">
            <el-input v-model="searchForm.ip" placeholder="IP地址" />
          </el-form-item>
          <el-form-item class="mb--0" prop="brandModel">
            <el-select v-model="searchForm.brandModel" clearable filterable placeholder="品牌">
              <el-option
                v-for="type in brandModelList"
                :label="type.displayName"
                :value="type.displayValue"
                :key="type.displayValue"
              />
            </el-select>
          </el-form-item>
          <el-form-item class="mb--0" prop="modelNumber">
            <el-input v-model="searchForm.modelNumber" placeholder="型号" />
          </el-form-item>
          <el-form-item class="mb--0">
            <ProxyButton :code="$ActionTypes.RESET" @click="handleActions" />
            <ProxyButton :code="$ActionTypes.SEARCH" @click="handleActions" />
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
        <Authorized include="channelManager" :canIAccess="actionButtons">
          <ProxyButton code="channelManager" text="通道管理" type="text" @click="action => handleActions(action, row)" />
        </Authorized>
      </template>
    </ProxyTable>
  </div>
</template>

<script>
import controller from './controller';

export default {
  name: 'index',
  components: {},
  mixins: [controller]
};
</script>
