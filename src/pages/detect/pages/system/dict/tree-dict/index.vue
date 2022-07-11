<template>
  <div class="t-layout">
    <div class="t-layout--basis t-mb-16">
      <el-input v-model="search" size="small" prefix-icon="el-icon-search" />
    </div>
    <div class="t-layout--auto">
      <el-tree
        ref="elTree"
        :data="dataSource"
        :props="defaultProps"
        node-key="id"
        highlight-current
        default-expand-all
        :filter-node-method="filterNodes"
        :expand-on-click-node="false"
        :render-content="renderNodeContent"
        @node-click="onNodeClick"
      />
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
