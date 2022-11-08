<template>
  <div class="t-layout">
    <div class="t-layout--auto">
      <el-form
        ref="elForm"
        class="t-form-editable"
        :model="formData"
        :rules="rules"
        label-position="right"
        label-width="140px"
        size="small"
      >
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="名称：" prop="name">
              <el-input v-model="formData.name" maxlength="50" :disabled="disabled" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="对应记录表：" prop="recordChartConfigIds">
              <ProxyTreeSelect
                v-model="formData.recordChartConfigIds"
                :data-source="dataSource"
                :disabled="disabled"
                :filter="filterTreeNode"
                multiple
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="内容：" prop="sessionId">
              <ct-uploader
                v-model="formData.sessionId"
                :disabled="disabled"
                bucket="detectpublic"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="封面：" prop="coverSessionId">
              <ct-uploader
                v-model="formData.coverSessionId"
                :disabled="disabled"
                :multiple="false"
                :numberLimit="1"
                accept=".png,.jpg,.jpeg,.gif,.bmp"
                bucket="detectpublic"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <div class="t-layout--basis t-dialog-footer" v-if="!disabled">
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
