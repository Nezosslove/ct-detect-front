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
            <el-form-item label="表名称：" prop="tableName">
              <el-input v-model="formData.tableName" maxlength="50" :disabled="disabled"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属分类：" prop="classifyIds">
              <ProxyTreeSelect
                v-model="formData.classifyIds"
                :data-source="dataSource"
                :disabled="disabled"
                :filter="filterTreeNode"
                multiple
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="是否离线表：" prop="isOffline">
              <el-select class="t-w-100" v-model="formData.isOffline" :disabled="disabled" clearable>
                <el-option
                  v-for="item in isOfflineList"
                  :key="item.displayValue"
                  :label="item.displayName"
                  :value="item.displayValue"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否支持导入导出数据：" prop="isExport">
              <el-select class="t-w-100" v-model="formData.isExport" :disabled="disabled" clearable>
                <el-option
                  label="是"
                  value="1"
                />
                <el-option
                  label="否"
                  value="0"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="排序号：" prop="sortOrder">
              <el-input v-model="formData.sortOrder" maxlength="10" :disabled="disabled"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="表模板：" prop="template">
              <el-input v-model="formData.template" maxlength="100" :disabled="disabled"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="表编号：" prop="tableCodeList">
              <el-table
                :data="tableCodeList"
                border
                size="small"
                style="width: 500px;"
              >
                <el-table-column prop="action" label="操作" width="120" align="center">
                  <template v-slot="{ row, $index }">
                    <el-button v-if="row.isAddAction" type="text" @click="insertRow">新 增</el-button>
                    <el-button v-else type="text" style="color: #f56c6c;" @click="removeRow($index)">删 除</el-button>
                  </template>
                </el-table-column>
                <el-table-column prop="code" label="编号">
                  <template v-slot="{ row }">
                    <el-input v-if="!row.isAddAction" v-model="row.code" maxlength="10" :disabled="disabled"></el-input>
                  </template>
                </el-table-column>
              </el-table>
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
