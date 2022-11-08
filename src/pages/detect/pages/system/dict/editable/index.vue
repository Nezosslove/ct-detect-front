<template>
  <div class="t-layout">
    <div class="t-layout--auto">
      <el-form
        ref="elForm"
        class="t-form-editable"
        :model="formData"
        :rules="rules"
        :validate-on-rule-change="false"
        label-position="right"
        label-width="140px"
        size="small"
      >
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="编码值：" prop="value">
              <el-input v-model="formData.value" :disabled="isListDict" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="名称：" prop="name">
              <el-input v-model="formData.name" :disabled="isListDict" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="类型：" prop="type">
              <span>{{ formData.type === '1' ? '目录结构节点' : '数据内容节点' }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="隐藏值：" prop="displayValue">
              <el-input v-model="formData.displayValue" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="显示名称：" prop="displayName">
              <el-input v-model="formData.displayName" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="有效：" prop="effectiveFlag">
              <el-radio-group v-model="formData.effectiveFlag">
                <el-radio label="1">有</el-radio>
                <el-radio label="0">无</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="颜色：" prop="color">
              <div class="t-color-picker">
                <el-input v-model="formData.color" readonly />
                <el-color-picker
                  class="picker"
                  v-model="formData.color"
                  show-alpha
                />
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="图标：" prop="icon">
              <el-input v-model="formData.icon" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="备注：" prop="memo">
              <el-input type="textarea" :rows="5" v-model="formData.memo" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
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
