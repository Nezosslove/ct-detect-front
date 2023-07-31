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
        <div>
          <div class="p-8 mb-16" style="background-color: #eee">基本信息</div>
          <el-row>
            <el-col :span="12">
              <el-form-item label="通道号：" prop="channelCode">
                <el-input v-model="formData.channelCode" :disabled="disabled" maxlength="50"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="通道名称：" prop="channelName">
                <el-input v-model="formData.channelName" :disabled="disabled" maxlength="50"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
        <div>
          <div class="p-8 mb-16" style="background-color: #eee">摄像头信息</div>
          <el-row>
            <el-col :span="12">
              <el-form-item label="IP地址：" prop="ipAddress">
                <el-input v-model="formData.ipAddress" :disabled="disabled" maxlength="50"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="前端设备号：" prop="deviceId">
                <el-input v-model="formData.deviceId" :disabled="disabled" maxlength="50"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row v-if="!disabled">
            <el-col :span="12">
              <el-form-item label="用户名：" prop="channelUserName">
                <el-input v-model="formData.channelUserName" :disabled="disabled" maxlength="50"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="密码：" prop="channelPassword">
                <el-input v-model="formData.channelPassword" show-password :disabled="disabled" maxlength="50"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
        <div>
          <div class="p-8 mb-16" style="background-color: #eee">监控对象</div>
          <el-row>
            <el-col :span="12">
              <el-form-item label="监控对象：" prop="instrumentIdList">
                <el-select v-model="formData.instrumentIdList" :disabled="disabled" multiple filterable clearable>
                  <el-option
                    v-for="type in monitoringList"
                    :label="type.code"
                    :value="type.id"
                    :key="type.id"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12"></el-col>
          </el-row>
        </div>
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
