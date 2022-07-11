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
          <el-col :span="24">
            <el-form-item label="名称" prop="name">
              <el-input v-model="formData.name" maxlength="50" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="编码" prop="code">
              <el-input v-model="formData.code" maxlength="50" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="平台" prop="appSystemType">
              <el-select v-model="formData.appSystemType">
                <el-option
                  v-for="item of appSystemTypeList"
                  :key="item.displayValue"
                  :label="item.displayName"
                  :value="item.displayValue"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="图标" prop="icon">
              <ct-uploader
                ref="uploader"
                v-model="formData.icon"
                :multiple="false"
                :numberLimit="1"
                bucket="detectpublic"
                @item-upload-success="handleItemUploadSuccess"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="是否默认" prop="isShow">
              <el-radio-group v-model="formData.isShow">
                <el-radio label="0">是</el-radio>
                <el-radio label="1">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="权限用户" prop="scopeType">
              <el-radio-group v-model="formData.scopeType">
                <el-radio label="0">全部人员</el-radio>
                <el-radio label="1">部分人员</el-radio>
              </el-radio-group>
              <div v-if="formData.scopeType === '1'">
                <el-radio-group v-model="treeType" @change="handleTypeChange">
                  <el-radio label="role">角色</el-radio>
                  <el-radio label="user">人员</el-radio>
                </el-radio-group>
                <el-tree
                  ref="elTree"
                  node-key="id"
                  :data="treeData"
                  :props="defaultProps"
                  show-checkbox
                  default-expand-all
                ></el-tree>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <div class="t-layout--basis t-dialog-footer">
      <ProxyButton :code="$ActionTypes.SAVE" :show-icon="false" type="primary" @click="doSave" />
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
