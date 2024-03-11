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
            <el-form-item label="外检项目名称：" prop="name">
              <el-input v-model="formData.name" :disabled="disabled" maxlength="50"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属机构：" prop="deptId">
              <ProxyTreeSelect
                  v-model="formData.deptId"
                  :data-source="deptTree"
                  :disabled="disabled"
                  :filter="filterTreeNode"
                  :checkStrictly="true"
                  @change="dpetSelect"
                  multiple
                />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="现场负责人：" prop="principal">
              <el-input v-model="formData.principal" :disabled="disabled" maxlength="50"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="作业地点：" prop="place">
              <el-input v-model="formData.place" :disabled="disabled" maxlength="50"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="作业地点定位：" prop="longitude">
              <ProxyButton v-if="!disabled" @click="doPlace">选 择</ProxyButton>
              <div>
                <span class="mr-16">经度：{{ formData.longitude }}</span>
                <span>纬度：{{ formData.latitude }}</span>
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="计划时间：" prop="planDate">
              <el-date-picker
                style="width:100%"
                v-model="formData.planDate"
                type="datetimerange"
                value-format="yyyy-MM-dd HH:mm"
                format="yyyy-MM-dd HH:mm"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="实际时间：" prop="realDate">
              <el-date-picker
                style="width:100%"
                v-model="formData.realDate"
                type="datetimerange"
                value-format="yyyy-MM-dd HH:mm"
                format="yyyy-MM-dd HH:mm"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="使用的监控：" prop="jiankon">
              <el-select
                v-model="formData.jiankon"
                :disabled="disabled"
                multiple
                filterable
                placeholder="使用的监控"
                @change="onChannelChange"
              >
                <el-option
                  v-for="type in videoRecorderManagerList"
                  :label="type.name"
                  :value="type.channelID"
                  :key="type.channelID"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="附件：" prop="sessionId">
              <ct-uploader
                ref="ctUploader"
                v-model="formData.sessionId"
                :disabled="disabled"
                bucket="detectpublic"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <div class="t-layout--basis t-dialog-footer" v-if="!disabled">
      <ProxyButton type="primary" :disabled="isLoading" @click="doSave">保 存</ProxyButton>
    </div>
    <ct-dialog
      :title="dialogTitle"
      :visible.sync="showDialog"
      :close-on-click-modal="false"
      width="80%"
      height="80%"
    >
      <mapSearch ref="mapSearch"/>
      <span slot="footer">
        <ProxyButton type="primary" @click="doSaveMap">保 存</ProxyButton>
      </span>
    </ct-dialog>
  </div>
</template>

<script>
import controller from './controller';
import mapSearch from '../mapSearch/index.vue';
export default {
  name: 'index',
  components: {
    mapSearch
  },
  mixins: [controller]
};
</script>
