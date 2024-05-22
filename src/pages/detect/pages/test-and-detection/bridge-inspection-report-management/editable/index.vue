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
            <el-form-item label="报告名称：" prop="name">
              <el-input
                v-model="formData.name"
                :disabled="disabled"
                maxlength="100"
                clearable
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="项目名称：" prop="projectId">
              <el-select
                class="w-full"
                v-model="formData.projectId"
                :disabled="disabled"
                clearable
                placeholder="请选择"
                filterable
                size="small"
                @change="handleProjectChange"
              >
                <el-option
                  v-for="item in projectRegisterList"
                  :key="item.id"
                  :label="item.projectName"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="任务名称：" prop="taskRegisterId">
              <el-select
                class="w-full"
                v-model="formData.taskRegisterId"
                :disabled="disabled"
                clearable
                placeholder="请选择"
                filterable
                multiple
                size="small"
                @change="handleTaskChange"
              >
                <el-option
                  v-for="item in taskRegisterList"
                  :key="item.id"
                  :label="item.taskRegisterName"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="桥梁基本状况：" prop="taskId">
              <el-select
                class="w-full"
                v-model="formData.taskId"
                :disabled="disabled"
                clearable
                placeholder="请选择"
                filterable
                size="small"
                @change="handleBridgeInfoChange"
              >
                <el-option
                  v-for="item in bridgeInfoList"
                  :key="item.id"
                  :label="item.taskRegisterName"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="桥梁记录匹配规则：">
              <el-table
                class="form-table"
                :data="formData.inspectionReportDetailList"
                style="width: 100%"
                border
              >
                <el-table-column
                  prop="index"
                  label="序号"
                  width="80px"
                  header-align="center"
                  align="center"
                >
                  <template v-slot="scope">
                    <span v-if="!scope.row.isRowCreate">{{ scope.$index + 1 }}</span>
                    <i v-else class="el-icon-circle-plus-outline" style="color: green; font-size: 20px; cursor: pointer;" @click="handleRowCreate"></i>
                  </template>
                </el-table-column>
                <el-table-column
                  prop="partName"
                  label="部件"
                >
                  <template v-slot:header>
                    <i style="color: red;">* </i>部件
                  </template>
                  <template v-slot="scope">
                    <el-form-item v-if="!scope.row.isRowCreate" :prop="`inspectionReportDetailList.${scope.$index}.partName`" :rules="[$validate.RequiredChange]">
                      <el-select
                        class="w-full"
                        v-model="scope.row.partName"
                        :disabled="disabled"
                        clearable
                        placeholder="请选择"
                        filterable
                        size="small"
                      >
                        <el-option
                          v-for="item in partNameList"
                          :key="item.id"
                          :label="item.displayName"
                          :value="item.displayValue"
                        />
                      </el-select>
                    </el-form-item>
                  </template>
                </el-table-column>
                <el-table-column
                  prop="componentName"
                  label="构件名称"
                >
                  <template v-slot:header>
                    <i style="color: red;">* </i>构件名称
                  </template>
                  <template v-slot="scope">
                    <el-form-item v-if="!scope.row.isRowCreate" :prop="`inspectionReportDetailList.${scope.$index}.componentName`" :rules="[$validate.Required]">
                      <el-input
                        v-model="scope.row.componentName"
                        :disabled="disabled"
                        maxlength="20"
                        clearable
                      />
                    </el-form-item>
                  </template>
                </el-table-column>
                <el-table-column
                  prop="tag"
                  label="操作"
                  width="100"
                  header-align="center"
                  align="center"
                >
                  <template v-slot="scope">
                    <i v-if="!scope.row.isRowCreate" class="el-icon-remove-outline" style="color: red; font-size: 20px; cursor: pointer;" @click="handleRowRemove(scope.$index)"></i>
                  </template>
                </el-table-column>
              </el-table>
            </el-form-item>
          </el-col>
          <el-col :span="12"></el-col>
        </el-row>
      </el-form>
    </div>
    <div class="t-layout--basis t-dialog-footer" v-if="!disabled">
      <ProxyButton type="primary" :disabled="isLoading" @click="doSave"
        >保存并生成报告</ProxyButton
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

<style lang="scss" scoped>
.form-table ::v-deep(.el-form-item) {
  margin-bottom: 20px;
}

::v-deep(.el-select .el-tag) {
  display: inline-flex;
  align-items: center;
  max-width: 100%;
  overflow: hidden;

  .el-select__tags-text {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .el-tag__close {
    flex-shrink: 0;
  }
}
</style>
