<template>
  <div class="t-layout">
    <div class="t-layout--basis t-mb-16">
      <ProxyButton type="primary" @click="doSave">保 存</ProxyButton>
    </div>
    <div class="t-layout--basis t-mb-16">
      <el-select v-model="roleId" size="small" @change="onRoleChange">
        <el-option
          v-for="item in roleList"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        />
      </el-select>
    </div>
    <div class="t-layout--auto">
      <ProxyTree
        ref="proxyTree"
        :setting="setting"
        :dataSource="dataSource"
        :checkable="true"
        multiple
        @change="onPermissionChange"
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
