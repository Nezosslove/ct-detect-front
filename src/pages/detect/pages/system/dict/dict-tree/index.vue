<template>
  <el-tree
    ref="elTree"
    :data="dataSource"
    :props="defaultProps"
    :render-content="renderNodeContent"
    default-expand-all
    :filter-node-method="filterNodes"
    :expand-on-click-node="false"
  />
</template>

<script>
import controller from './controller';

export default {
  name: 'index',
  mixins: [controller]
};
</script>
