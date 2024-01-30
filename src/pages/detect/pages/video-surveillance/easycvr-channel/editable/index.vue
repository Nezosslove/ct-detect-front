<template>
  <div class="t-layout">
    <div class="t-layout--auto" style="overflow: auto">
      <el-form
        ref="elForm"
        class="t-form-editable"
        :model="formData"
        :rules="rules"
        label-position="right"
        label-width="140px"
        size="small"
      >
        <el-row>
          <el-col :span="12">
            <el-form-item label="是否外业监控：" prop="isField">
              <el-select v-model="formData.isField" clearable filterable>
                <el-option
                  v-for="item in isFieldList"
                  :label="item.displayName"
                  :value="item.displayValue"
                  :key="item.displayValue"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="监控对象：" prop="monitorObject">
              <el-select v-model="formData.monitorObjectId" :disabled="disabled" multiple filterable clearable>
                <el-option
                  v-for="type in monitoringList"
                  :label="type.code"
                  :value="type.id"
                  :key="type.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <div class="t-layout--basis t-dialog-footer" v-if="!disabled">
      <ProxyButton type="primary" :disabled="isLoading" @click="doSave"
        >保 存</ProxyButton
      >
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
