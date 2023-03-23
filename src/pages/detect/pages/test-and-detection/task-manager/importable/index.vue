<template>
  <div class="t-layout">
    <div class="t-layout--auto" v-if="importResult" style="font-size: 14px;">
      <div style="margin: 16px 0;">新增：{{ importResult.addNum }}条, 更新：{{ importResult.updateNum }}条, 失败：{{ importResult.failNum }}条</div>
      <div v-if="importResult.importResultList && importResult.importResultList.length > 0">
        <div style="line-height: 2;">导入失败的数据：</div>
        <table>
          <tr>
            <td>序号</td>
            <td>行</td>
            <td>错误信息说明</td>
          </tr>
          <tr v-for="(item, index) of importResult.importResultList" :key="index">
            <td>{{ index + 1 }}</td>
            <td>{{ item.lineNo }}</td>
            <td>{{ item.failReason }}</td>
          </tr>
        </table>
      </div>

    </div>
    <template v-else>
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
            <el-col :span="24">
              <div style="color: #999999; margin: 0 0 32px 57px">导入说明：请按【项目管理】模块【导出任务】的表格格式进行导入。</div>
            </el-col>
          </el-row>
          <el-row :gutter="24">
            <el-col :span="12">
              <el-form-item label="项目名称：" prop="projectId">
                <el-select
                  v-model="formData.projectId"
                  :disabled="disabled || type === 'edit'"
                  filterable
                >
                  <el-option
                    v-for="project in projectRegisterList"
                    :key="project.id"
                    :value="project.id"
                    :label="project.projectName"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="24">
            <el-col :span="12">
              <el-form-item label="数据文件：" prop="fileUploaded">
                <label style="color: #122a88; cursor: pointer;">
                  上传
                  <input :value="fileValue" ref="file" type="file" hidden @change="handleFileChange" accept=".xls,.xlsx" />
                </label>
              </el-form-item>
            </el-col>
          </el-row>
          <div v-if="file" style="margin: 14px;">
            <div class="t-download-card">
              <span>{{ file.name }}</span>
              <span class="button-delete" @click="onFileDelete">删 除</span>
            </div>
          </div>
        </el-form>
      </div>
      <div class="t-layout--basis t-dialog-footer">
        <ProxyButton :code="$ActionTypes.SAVE" :show-icon="false" type="primary" @click="doSave"/>
      </div>
    </template>
  </div>
</template>

<script>
import { validateRequired } from '@/common/js/shared';
import api from '@/api/test-and-detection/task-manager';

export default {
  name: 'Importable',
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
      projectRegisterList: [],

      file: null,
      fileValue: '',
      importResult: null,
      type: ''
    };
  },
  computed: {
    isAddAction ({ params, $ActionTypes }) {
      return params && params.action === $ActionTypes.ADD;
    },
    rules () {
      return {
        projectId: [validateRequired()],
        fileUploaded: [validateRequired()]
      };
    }
  },
  methods: {
    init ({ record } = {}) {
      // 通过新增接口获取项目列表
      this.doAdd(record);
    },
    fmtResult (result) {
      const {
        projectRegisterList
      } = result;
      this.projectRegisterList = projectRegisterList;
    },
    async doAdd () {
      try {
        const { data } = await api.add();

        if (data.code === 200) {
          this.fmtResult(data.data);
          this.disabled = false;
        }
      } catch (e) {}
    },
    doSave () {
      this.$refs.elForm.validate(async (valid) => {
        if (valid) {
          const { file } = this;

          if (!file) {
            return this.$message.warning('请上传文件！');
          }

          const formData = new FormData();
          formData.append('multipartFile', this.file);
          const projectId = this.formData.projectId;
          const projectName = this.projectRegisterList.find(obj => {
            return obj.id === projectId;
          }).projectName;
          formData.append('projectId', projectId);
          formData.append('projectName', projectName);

          const { data } = await api.importTask(formData);
          this.onFileDelete();
          // this.dialogTitle = '导入结果';
          const result = data.data.entity || data.data;
          if (result.failMsg) {
            this.$message.error(result.failMsg);
          } else {
            if (data.msg === 'OK') {
              this.$message.success('导入成功');
            } else {
              this.$message.error(data.msg);
            }
          }
          this.importResult = Object.freeze(result);
          // this.init();
        }
      });
    },
    handleFileChange (e) {
      const file = e.target.files[0];

      if (!/.(xls|xlsx)$/.test(file.name)) {
        return this.$message.warning('请上传.xls或.xlsx格式文件！');
      }
      this.file = e.target.files[0];
      this.$set(this.formData, 'fileUploaded', 'ok');
    },
    onFileDelete () {
      this.file = null;
      this.fileValue = '';
      this.$set(this.formData, 'fileUploaded', '');
    }
  }
};
</script>
<style lang="scss" scoped>
table {
  width: 100%;
  border-collapse: collapse;
  border: #333333 solid 1px;
  thead {
    th {
      text-align: start;
      border: #333333 solid 1px;
    }
    td {
      border: #333333 solid 1px;
    }
  }
  tbody {
    th {
      font-weight: normal;
      border: #333333 solid 1px;
    }
    td {
      border: #333333 solid 1px;
    }
  }
}
#tableA {
  th {
    width: 30%;
  }
}
#tableB {
  tbody {
    tr {
      // 序号列
      th:nth-child(3n + 1) {
        width: 5.6%;
      }
      // 表头列
      th:nth-child(3n + 2) {
        width: 11%;
      }
      // 表项列
      td:nth-child(3n) {
        width: 16.6%;
      }
    }
  }
}
#tableC {
  tbody {
    tr {
      // 序号列
      th:nth-child(3n + 1) {
        width: 5.6%;
      }
      th:nth-child(3n + 2) {
        width: 11%;
      }
      td:nth-child(3n) {
        width: 16.6%;
      }
    }
  }
}
</style>
