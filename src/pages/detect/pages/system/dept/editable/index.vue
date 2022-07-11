<template>
  <div class="t-layout">
    <div v-if="isAdjust" class="t-layout--auto">
      <ProxyTree
        ref="proxyTree"
        :setting="setting"
        :dataSource="dataSource"
        :draggable="true"
        @drop="onNodeDrop"
      />
    </div>
    <el-form
      v-else
      ref="elForm"
      class="t-form-editable t-layout--auto"
      :model="formData"
      :rules="rules"
      label-width="100px"
      size="small"
    >
      <el-row :gutter="24">
        <el-col :span="12">
          <el-form-item label="节点名称：" prop="name">
            <el-input class="form-input" maxlength="50" v-model="formData.name" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="上级节点：" prop="code">
            <el-input v-model="formData.parentName" disabled />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <div class="t-layout--basis t-dialog-footer">
      <ProxyButton :code="$ActionTypes.SAVE" :show-icon="false" type="primary" @click="doSave"></ProxyButton>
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
