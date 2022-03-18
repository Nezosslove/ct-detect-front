<template>
  <div>
    <div class="operation">
      <el-button v-if="operateBtns.includes('save')" type="primary" @click="addFn">新增</el-button>
      <div class="search">
        <el-input v-model="search" placeholder=""></el-input>
        <el-button type="primary" icon="el-icon-search"></el-button>
      </div>
    </div>
    <el-form ref="tableForm" :model="tableForm" :rules="rules" label-width="0px">
      <el-table
        show-overflow-tooltip
        :data="tableForm.tableData"
        border
        :header-cell-style="headerCellStyle"
        :cell-style="cellStyle"
        row-key="id"
      >
<!--        <el-table-column-->
<!--          label="序号"-->
<!--          type="index"-->
<!--          align="center"-->
<!--          width="70px"-->
<!--          header-align="center"-->
<!--        >-->
<!--        </el-table-column>-->
        <el-table-column
          label="名称"
          align="center"
          header-align="center"
        >
          <template slot-scope="scope">
            <el-form-item
              v-if="isFirstAdd"
              :prop="'tableData.' + scope.$index + '.name'"
              :rules="rules.name">
              <el-input
                size="mini"
                placeholder="请输入名称"
                v-model="scope.row.name">
              </el-input>
            </el-form-item>
            <template v-else>
              {{scope.row.name}}
            </template>
          </template>
        </el-table-column>
        <el-table-column
          label="编码值"
          align="center"
          header-align="center"
        >
          <template slot-scope="scope">
            <el-form-item
              v-if="isFirstAdd"
              :prop="'tableData.' + scope.$index + '.value'"
              :rules="rules.value">
              <el-input
                size="mini"
                placeholder="请输入编码值"
                v-model="scope.row.value">
              </el-input>
            </el-form-item>
            <template v-else>
              {{scope.row.value}}
            </template>
          </template>
        </el-table-column>
        <el-table-column
          label="显示值"
          align="center"
          header-align="center"
        >
          <template slot-scope="scope">
            <el-form-item
              v-if="scope.row.edit"
              :prop="'tableData.' + scope.$index + '.displayName'"
              :rules="rules.displayName">
              <el-input
                size="mini"
                placeholder="请输入显示值"
                v-model="scope.row.displayName">
              </el-input>
            </el-form-item>
            <template v-else>
              {{scope.row.displayName}}
            </template>
          </template>
        </el-table-column>
        <el-table-column
          label="隐藏值"
          align="center"
          header-align="center"
        >
          <template slot-scope="scope">
            <el-form-item
              v-if="scope.row.edit"
              :prop="'tableData.' + scope.$index + '.displayValue'"
              :rules="rules.displayValue">
              <el-input
                size="mini"
                placeholder="请输入隐藏值"
                v-model="scope.row.displayValue">
              </el-input>
            </el-form-item>
            <template v-else>
              {{scope.row.displayValue}}
            </template>
          </template>
        </el-table-column>
        <el-table-column
          prop="effectiveFlag"
          label="有效"
          align="center"
          header-align="center"
        >
        </el-table-column>
        <el-table-column label="操作" width="150" align="center" header-align="center">
          <template slot-scope="scope">
            <el-button
              v-if="scope.row.edit && operateBtns.includes('save')"
              class="el-btn-delete"
              size="mini"
              type="text"
              @click="saveFn(scope.row, scope.$index)">
              保存
            </el-button>
            <el-button
              v-if="!scope.row.edit && operateBtns.includes('edit')"
              class="el-btn-edit"
              size="mini"
              type="text"
              @click="editFn(scope.row)"
            >
              编辑
            </el-button>
            <el-button
              v-if="operateBtns.includes('remove')"
              class="el-btn-delete"
              size="mini"
              type="text"
              @click="handleRemove(scope.row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-form>
  </div>
</template>

<script>
/**
 *列表模块
 *@author chenguang
 *@date 2021-06-15
 */
import dictionaryApi from '@/api/back/dictionary';
import Sortable from 'sortablejs';
export default {
  name: 'list',
  components: {
  },
  data () {
    return {
      search: '',
      type: '',
      parentId: '',
      parentIds: '',
      name: '',
      value: '',
      isFirstAdd: false, // 第一次新增的标记位
      tableForm: {
        tableData: []
      },
      formData: {
        value: '',
        name: '',
        displayValue: '',
        displayName: '',
        effectiveFlag: '1',
        type: '1'
      },
      rules: {
        displayName: [
          { required: true, message: '请输入显示名称', trigger: 'blur' },
          { validator: this.dictionaryDisplayNameValidator, trigger: 'blur', transform: this.dictionaryDisplayNameValidateTransform }
        ],
        displayValue: [
          { required: true, message: '请输入隐藏值', trigger: 'blur' },
          { validator: this.dictionaryDisplayValueValidator, trigger: 'blur', transform: this.dictionaryDisplayValueValidateTransform }
        ]
      }
    };
  },
  mounted () {
    this.rowDrop();
  },
  methods: {
    dictionaryDisplayNameValidateTransform (val) {
      return { displayName: val, id: '' };
    },
    dictionaryDisplayValueValidateTransform (val) {
      return { displayName: val, id: '' };
    },
    dictionaryValueValidateTransform (val) {
      return { value: val };
    },
    dictionaryNameValidateTransform (val) {
      return { name: val };
    },
    /**
     *表格行拖拽
     *@author chenguang
     *@date 2021-08-03
     */
    rowDrop () {
      const tbody = document.querySelector('.el-table__body-wrapper tbody');
      const _this = this;
      Sortable.create(tbody, {
        animation: 150, // 拖拽延时，效果更好看
        onEnd ({ newIndex, oldIndex }) {
          const sourceId = _this.tableForm.tableData[oldIndex].id;
          const targetId = _this.tableForm.tableData[newIndex].id;
          const currRow = _this.tableForm.tableData.splice(oldIndex, 1)[0];
          _this.tableForm.tableData.splice(newIndex, 0, currRow);
          _this.dragEndTableData = _this.tableForm.tableData;
          _this.dragDrop({ sourceId: sourceId, targetId: targetId, oldIndex: oldIndex, newIndex: newIndex });
        }
      });
    },
    /**
     *拖拽
     *@author chenguang
     *@date 2021-08-03
     */
    dragDrop (item) {
      dictionaryApi.dragDrop(Object.assign({}, item, { moveType: item.oldIndex > item.newIndex ? 'prev' : 'next' })).then(({ data }) => {
        if (data.code === this.$constant.responseCode.OK) {
          this.$message({
            message: '更新成功',
            type: 'success'
          });
        }
      });
    },
    /**
     *数据字典显示值唯一性校验
     *@author chenguang
     *@date 2021-07-01
     */
    dictionaryDisplayNameValidator (rule, value, callback) {
      // 新增的情况下value中的id为undefind
      if (this.isFirstAdd) { // 第一次新增，无需校验
        // eslint-disable-next-line standard/no-callback-literal
        callback();
      } else {
        const obj = (value.id === undefined || value.id === '') ? { value: value.value } : { value: value.value, id: value.id };
        dictionaryApi.validateDictionaryValue(obj).then(({ data }) => {
          if (data.code === 200) {
            if (data.data) {
              // eslint-disable-next-line standard/no-callback-literal
              callback();
            } else {
              // eslint-disable-next-line standard/no-callback-literal
              callback('该显示值已存在');
            }
          }
        });
      }
    },
    /**
     *数据字典隐藏值唯一性校验
     *@author chenguang
     *@date 2020/12/12 13:05
     */
    dictionaryDisplayValueValidator (rule, value, callback) {
      if (this.isFirstAdd) { // 第一次新增，无需校验
        // eslint-disable-next-line standard/no-callback-literal
        callback();
      } else {
        // 新增的情况下value中的id为undefind
        const obj = value.id === undefined ? { name: value.name } : { name: value.name, id: value.id };
        dictionaryApi.validateDictionaryName(obj).then(({ data }) => {
          if (data.code === 200) {
            if (data.data) {
              // eslint-disable-next-line standard/no-callback-literal
              callback();
            } else {
              // eslint-disable-next-line standard/no-callback-literal
              callback('该隐藏值已存在');
            }
          }
        });
      }
    },
    /**
     *数据字典编码唯一性校验
     *@author chenguang
     *@date 2021-07-01
     */
    dictionaryValueValidator (rule, value, callback) {
      // 新增的情况下value中的id为undefind
      const obj = (value.id === undefined || value.id === '') ? { value: value.value } : { value: value.value, id: value.id };
      dictionaryApi.validateDictionaryValue(obj).then(({ data }) => {
        if (data.code === 200) {
          if (data.data) {
            // eslint-disable-next-line standard/no-callback-literal
            callback();
          } else {
            // eslint-disable-next-line standard/no-callback-literal
            callback('该目录编码已存在');
          }
        }
      });
    },
    /**
     *数据字典名称唯一性校验
     *@author chenguang
     *@date 2020/12/12 13:05
     */
    dictionaryNameValidator (rule, value, callback) {
      // 新增的情况下value中的id为undefind
      const obj = value.id === undefined ? { name: value.name } : { name: value.name, id: value.id };
      dictionaryApi.validateDictionaryName(obj).then(({ data }) => {
        if (data.code === 200) {
          if (data.data) {
            // eslint-disable-next-line standard/no-callback-literal
            callback();
          } else {
            // eslint-disable-next-line standard/no-callback-literal
            callback('该目录名称已存在');
          }
        }
      });
    },
    /**
     *获取列表数据
     *@author chenguang
     *@date 2021-07-02
     */
    getList (params) {
      this.$set(this.tableForm, 'tableData', []);
      if (params) {
        this.parentId = params.params.parentId;
        this.parentIds = params.params.parentIds;
      }
      if (params.type === 'add') {
        this.name = '';
        this.value = '';
        this.isFirstAdd = true;
        this.firstAdd();
        this.$set(this.rules, 'value', [
          { required: true, message: '请输入编码值', trigger: 'blur' },
          { validator: this.dictionaryValueValidator, trigger: 'blur', transform: this.dictionaryValueValidateTransform }
        ]);
        this.$set(this.rules, 'name', [
          { required: true, message: '请输入名称', trigger: 'blur' },
          { validator: this.dictionaryNameValidator, trigger: 'blur', transform: this.dictionaryNameValidateTransform }
        ]);
      } else {
        this.isFirstAdd = false;
        if (params) {
          this.name = params.params.name;
          this.value = params.params.value;
        }
        dictionaryApi.list({ value: this.value }, true).then(({ data }) => {
          if (data.code === this.$constant.responseCode.OK) {
            this.setBtns(data);
            this.$set(this.tableForm, 'tableData', data.data.list);
          }
        });
      }
    },
    firstAdd () {
      dictionaryApi.list({ value: '' }, true).then(({ data }) => {
        if (data.code === this.$constant.responseCode.OK) {
          this.setBtns(data);
          this.addFn();
        }
      });
    },
    /**
     *新增
     *@author chenguang
     *@date 2020-09-10
     */
    addFn () {
      const newRowData = {
        id: '',
        name: this.name,
        value: this.value,
        displayValue: '',
        displayName: '',
        type: '0',
        effectiveFlag: '1',
        parentId: this.parentId,
        parentIds: this.parentIds,
        edit: true
      };
      this.tableForm.tableData.unshift(newRowData);
    },
    editFn (row) {
      if (this.operateBtns.includes('edit')) {
        this.$set(row, 'edit', true);
      }
    },
    saveFn (row, index) {
      let validResult = true;
      this.$refs.tableForm.validateField(Object.keys(this.rules).map(item => `tableData.${index}.${item}`), async (valid) => {
        if (valid !== '') { // async-validator的表格校验机制有所不同，校验一个字段就会触发一次当前回调
          validResult = false;
        }
      });
      if (validResult) {
        dictionaryApi.save(row).then(({ data }) => {
          if (this.$constant.responseCode.OK) {
            this.$message({
              message: '保存成功',
              type: 'success'
            });
            if (this.isFirstAdd) {
              this.name = data.data.entity.name;
              this.value = data.data.entity.value;
              this.$emit('refreshTree');
            }
            this.isFirstAdd = false;
            this.$set(row, 'edit', false);
          }
        });
      }
    },
    /**
     *删除字典内容数据
     *@author chenguang
     *@date 2021-07-20
     */
    async handleRemove (item) {
      this.$confirm('确认删除?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消'
      }).then(async () => {
        const { data } = await dictionaryApi.remove({ type: 'list', list: [item.id] });
        if (data.code === this.$constant.responseCode.OK) {
          this.getList();
        }
      });
    }
  },
  computed: {
    /**
     * @description 头部样式
     * @author lvzhiyuan
     * @date 2019/11/5
     */
    headerCellStyle () {
      return {
        background: '#3592CB',
        color: 'white',
        height: '48px'
      };
    },
    /**
     * @description 列表单元格属性
     * @author lvzhiyuan
     * @date 2019/11/5
     */
    cellStyle () {
      return {
        color: '#909399'
      };
    }
  }
};
</script>

<style lang="scss" scoped>
.page{
  text-align: center;
  margin-top: 20px;
}
.operation{
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}
.operation .search{
  display: flex;
}
.operation .search button{
  margin-left: 20px;
}
</style>
