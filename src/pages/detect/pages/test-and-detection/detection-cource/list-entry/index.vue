<template>
  <div class="t-layout">
    <div class="t-layout--auto">
      <ProxyTable
        ref="proxyTable"
        :loading="loading"
        :columns="columns"
        :dataSource="dataSource"
        :keywords.sync="search"
        :pagination="false"
        @selection-change="onSelectionChange"
        @fetch="fetchData"
      >
        <template v-slot:header>
          <div class="t-layout-inline">
            <div class="t-layout--auto"></div>
            <div class="t-layout--basis t-layout-inline">
              <div>
                <el-input v-model="searchForm.search" size="small" @input="fetchData" />
              </div>
            </div>
          </div>
        </template>
        <template v-slot:actions="{ row }">
          <ProxyButton :code="$ActionTypes.SHOW" type="text" @click="action => handleActions(action, row)" />
          <ProxyButton :code="$ActionTypes.EDIT" type="text" @click="action => handleActions(action, row)" />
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

<style scoped>

</style>
