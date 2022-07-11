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
            <div class="t-layout--auto">
              <ProxyButton :code="$ActionTypes.ADD" @click="handleActions" />
            </div>
            <div class="t-layout--basis t-layout-inline">
              <div>
                <el-input
                  v-model="search"
                  prefix-icon="el-icon-search"
                  size="small"
                  @input="doQuery"
                />
              </div>
            </div>
          </div>
        </template>
        <template v-slot:actions="{ row }">
          <ProxyButton :code="$ActionTypes.EDIT" type="text" @click="action => handleActions(action, row)" />
          <ProxyButton :code="$ActionTypes.REMOVE" type="text" @click="action => handleActions(action, row)" />
        </template>
      </ProxyTable>
    </div>
    <ct-dialog
      :title="dialogTitle"
      :visible.sync="showDialog"
      :close-on-click-modal="false"
      width="80%"
      height="80%"
    >
      <Editable
        ref="editable"
        :params="params"
        @after-save="afterSave"
      />
    </ct-dialog>
  </div>
</template>

<script>
import controller from './controller';
import Editable from '../editable';

export default {
  name: 'index',
  mixins: [controller],
  components: {
    Editable
  }
};
</script>
