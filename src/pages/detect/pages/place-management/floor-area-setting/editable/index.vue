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
            <el-form-item label="场所名称：" prop="laboratoryManagerId">
              <el-select
                v-model="formData.laboratoryManagerId"
                :disabled="disabled || laboratoryManagerIdDisabled"
                clearable
                filterable
                @change="onLaboratoryManagerIdChange"
              >
                <el-option v-for="dept in laboratoryManagerList" :key="dept.id" :label="dept.deptName" :value="dept.id"/>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="楼层区域：" prop="floorArea">
              <el-input
                v-model="formData.floorArea"
                maxlength="20"
                :disabled="disabled"
                clearable
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="平面图：" prop="sessionId">
              <ct-uploader
                v-model="formData.sessionId"
                :disabled="disabled"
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
      <ProxyButton
        :code="$ActionTypes.SAVE"
        :show-icon="false"
        type="primary"
        @click="doSave"
      />
    </div>
  </div>
</template>

<script>
import { validateRequired } from '@/common/js/shared';
import api from '@/api/place-management/floor-area-setting';

export default {
  name: 'editable',
  props: {
    params: {
      type: Object,
      default: () => ({})
    }
  },
  data () {
    return {
      disabled: false,
      formData: {},
      laboratoryManagerList: [],

      // 编辑时开启，场所名称不可修改
      laboratoryManagerIdDisabled: false
    };
  },
  computed: {
    isAddAction ({ params, $ActionTypes }) {
      return params && params.action === $ActionTypes.ADD;
    },
    rules () {
      return {
        laboratoryManagerId: [validateRequired()],
        floorArea: [validateRequired()]
      };
    }
  },
  methods: {
    init ({ action, record } = {}) {
      const { $ActionTypes } = this;

      switch (action) {
        // case $ActionTypes.SHOW:
        //   this.doShow(record);
        //   break;
        case $ActionTypes.ADD:
          this.doAdd(record);
          break;
        case $ActionTypes.EDIT:
          this.doEdit(record);
          break;
      }
    },
    fmtResult (result) {
      const { laboratoryManagerList, entity } = result;

      this.laboratoryManagerList = laboratoryManagerList || [];
      this.formData = entity;
    },
    fmtRequest (formData) {
      return {
        ...formData
      };
    },
    // async doShow ({ id }) {
    //   try {
    //     const { data } = await api.show({ id });
    //
    //     if (data.code === 200) {
    //       this.fmtResult(data.data);
    //       this.disabled = true;
    //     }
    //   } catch (e) {}
    // },
    async doAdd () {
      try {
        const { data } = await api.add();

        if (data.code === 200) {
          this.fmtResult(data.data);
          this.disabled = false;
        }
      } catch (e) {}
    },
    async doEdit ({ id }) {
      try {
        const { data } = await api.edit({ id });

        if (data.code === 200) {
          this.fmtResult(data.data);
          this.disabled = false;
          this.laboratoryManagerIdDisabled = true;
        }
      } catch (e) {}
    },
    doSave () {
      this.$refs.elForm.validate(async (valid) => {
        if (valid) {
          const { data } = await api.save(this.fmtRequest(this.formData));

          if (data.code === 200) {
            this.$message.success('保存成功!');
            this.$emit('after-save');
          } else {
            this.$message.error(data.msg);
          }
        }
      });
    },

    onLaboratoryManagerIdChange (id) {
      this.formData.laboratoryManagerName = this.laboratoryManagerList?.find(dept => dept.id === id)?.deptName ?? '';
    }
  }
};
</script>
