<template>
  <div class="t-layout">
    <div class="t-layout--basis t-mb-16">
      <el-input v-model="search" size="small" prefix-icon="el-icon-search" />
    </div>
    <div class="t-layout--auto">
      <el-tree
        ref="elTree"
        node-key="id"
        :data="dataSource"
        :props="defaultProps"
        :draggable="true"
        :allow-drag="allowDrag"
        :allow-drop="allowDrop"
        highlight-current
        :default-expanded-keys="defaultExpandedKeys"
        :expand-on-click-node="false"
        :filter-node-method="filterNode"
        :render-content="renderNodeContent"
        @node-click="onNodeClick"
        @node-drop="onNodeDrop"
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
