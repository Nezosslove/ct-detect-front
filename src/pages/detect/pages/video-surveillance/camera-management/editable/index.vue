<template>
  <div class="t-layout">
    <div class="t-layout--auto" style="overflow: auto;">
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
            <el-form-item label="场所名称：" prop="laboratoryManagerId">
              <el-select v-model="formData.laboratoryManagerId" :disabled="disabled" filterable clearable @change="onTreeNodeChange">
                <el-option
                  v-for="type in deptTree"
                  :label="type.deptName"
                  :value="type.id"
                  :key="type.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="录像机名称：" prop="name">
              <el-input v-model="formData.name" :disabled="disabled" maxlength="50"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="IP地址：" prop="ip">
              <el-input v-model="formData.ip" :disabled="disabled" maxlength="50"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="HTTP端口：" prop="port">
              <el-input v-model="formData.port" :disabled="disabled" maxlength="50"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="TCP端口：" prop="devicePort">
              <el-input v-model="formData.devicePort" :disabled="disabled" maxlength="50"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="RTSP端口：" prop="rtspPort">
              <el-input v-model="formData.rtspPort" :disabled="disabled" maxlength="50"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="码流：" prop="codeStream">
              <el-select v-model="formData.codeStream" :disabled="disabled" clearable>
                <el-option
                  v-for="type in codeStreamList"
                  :label="type.displayName"
                  :value="type.displayValue"
                  :key="type.displayValue"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col v-if="!disabled" :span="12">
            <el-form-item label="用户名：" prop="userName">
              <el-input v-model="formData.userName" :disabled="disabled" maxlength="50"></el-input>
            </el-form-item>
          </el-col>
          <el-col v-if="!disabled" :span="12">
            <el-form-item label="密码：" prop="password">
              <el-input v-model="formData.password" show-password :disabled="disabled" maxlength="50"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="品牌：" prop="brandModel">
              <el-select v-model="formData.brandModel" :disabled="disabled" filterable clearable>
                <el-option
                  v-for="type in brandModelList"
                  :label="type.displayName"
                  :value="type.displayValue"
                  :key="type.displayValue"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="型号：" prop="modelNumber">
              <el-input v-model="formData.modelNumber" :disabled="disabled" maxlength="50"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设备序列号：" prop="equipmentSerialNumber">
              <el-input v-model="formData.equipmentSerialNumber" :disabled="disabled" maxlength="50"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="购买日期：" prop="buyDate">
              <el-date-picker
                v-model="formData.buyDate"
                :disabled="disabled"
                type="date"
                placeholder="购买日期"
                value-format="yyyy-MM-dd"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="用于外业监控：" prop="isOutMonitor">
              <el-switch
                v-model="formData.isOutMonitor"
                :disabled="disabled"
                active-color="#2849BB"
                active-value="1"
                inactive-value="0"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12"></el-col>
        </el-row>
      </el-form>
    </div>
    <div class="t-layout--basis t-dialog-footer" v-if="!disabled">
      <ProxyButton type="primary" :disabled="isLoading" @click="doSave">保 存</ProxyButton>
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
