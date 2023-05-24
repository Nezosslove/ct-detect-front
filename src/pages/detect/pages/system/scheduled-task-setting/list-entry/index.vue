<template>
  <div class="t-layout">
    <div class="t-layout--auto">
      <ProxyTable
        ref="proxyTable"
        :columns="columns"
        pagination
        :dataSource="fetchData"
        @selection-change="onSelectionChange"
      >
        <template v-slot:header>
          <div class="t-layout-inline">
            <div class="t-layout--auto">
              <Authorized include="add" :canIAccess="actionButtons">
                <ProxyButton :code="$ActionTypes.ADD" @click="(action) => execute(action, {})" />
              </Authorized>
              <Authorized include="remove" :canIAccess="actionButtons">
                <ProxyButton :code="$ActionTypes.REMOVE" :disabled="disabledRemoveButton" @click="(action) => execute(action, null)" />
              </Authorized>
            </div>
          </div>
        </template>
        <template v-slot:actions="{ row }">
          <Authorized
            v-for="btn of row.showTableBtns"
            :key="btn"
            :include="btn"
            :canIAccess="true"
          >
            <el-button
              type="text"
              @click="() => execute(btn, { jobId: row.jobId })"
            >
              {{ buttonNames[btn] }}
            </el-button>
          </Authorized>
        </template>
      </ProxyTable>
    </div>
  </div>
</template>

<script>
import ScheduledTaskSettingAPI from '@/api/back/scheduled-task-setting';
import { transformArrayToMap } from '@/common/js/shared';

export default {
  name: 'index',
  data () {
    return {
      buttonNames: {
        show: '查看',
        edit: '编辑',
        pause: '暂停',
        resume: '重启'
      },
      columns: Object.freeze([
        {
          type: 'selection'
        },
        {
          type: 'index',
          label: '序号'
        },
        {
          prop: '_beanName',
          label: 'bean名称'
        },
        {
          prop: 'params',
          label: '参数'
        },
        {
          prop: 'cronExpression',
          label: 'cron表达式'
        },
        {
          prop: '_status',
          label: '任务状态'
        },
        {
          prop: 'createTime',
          label: '创建时间'
        },
        {
          prop: 'remark',
          label: '备注'
        },
        {
          prop: 'actions',
          label: '操作',
          width: 200,
          align: 'right',
          useSlot: true
        }
      ]),
      selection: [],
      disabledRemoveButton: true,
      actionButtons: []
    };
  },
  mounted () {
    this.init();
  },
  methods: {
    init (params) {
      if (this.isUpdate && !params) {
        params = { currentPage: 1 };
      }
      this.isUpdate = false;
      this.$refs.proxyTable.fetch(params);
    },

    async fetchData (query = {}, resolve) {
      const {
        currentPage: pageNum,
        pageSize,
        sortColumn,
        sortOrder
      } = query;

      try {
        const { data } = await ScheduledTaskSettingAPI.list({
          pageNum,
          pageSize,
          sort: sortColumn || 'createTime',
          direction: sortOrder || 'DESC',
          listGridColumnInfo: 'beanName,params,cronExpression,status,createTime,remark'
        });

        if (data.code === 200) {
          const { operateBtn, statusList, beanNameList, tableList } = data.data;
          const statusMap = transformArrayToMap(statusList, v => v.displayValue, v => v.displayName);
          const beanNameMap = transformArrayToMap(beanNameList, v => v.displayValue, v => v.displayName);

          this.actionButtons = Object.freeze(operateBtn);

          tableList.forEach(row => {
            row._status = statusMap[row.status];
            row._beanName = beanNameMap[row.beanName];
          });
          console.log(tableList);
          resolve({ data: Object.freeze(tableList), total: data.total });
        }
      } catch (e) {}
    },

    execute (action, record) {
      this.isUpdate = action === 'add';

      switch (action) {
        case 'remove':
          this.remove();
          break;
        case 'pause':
          this.pause(record);
          break;
        case 'resume':
          this.resume(record);
          break;
        default:
          this.$emit('dispatch', { action, record });
      }
    },

    async pause (row) {
      if (row.status === 1) {
        return this.$message.warning('该任务已暂停，请勿重复操作!');
      }

      try {
        const { data } = await ScheduledTaskSettingAPI.pause({
          jobId: row.jobId
        });

        if (data.code === 201) {
          this.$message.success('操作成功!');
          this.init();
        }
      } catch (e) {}
    },

    async resume (row) {
      if (row.status === 1) {
        return this.$message.warning('该任务已在运行，请勿重复操作!');
      }

      try {
        const { data } = await ScheduledTaskSettingAPI.resume({
          jobId: row.jobId
        });

        if (data.code === 201) {
          this.$message.success('操作成功!');
          this.init();
        }
      } catch (e) {}
    },

    onSelectionChange (data) {
      this.selection = data;
      this.disabledRemoveButton = data.length === 0;
    },

    remove () {
      this.$confirm('此操作将永久删除该数据, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        const ids = this.selection.map(v => v.jobId).join(',');
        const { data } = await ScheduledTaskSettingAPI.remove({ ids });

        if (data.code === 201) {
          this.$message.success('删除成功!');
          this.isUpdate = true;
          this.init();
          this.selection = [];
        }
      }).catch((e) => {
        console.error(e);
      });
    }
  }
};
</script>

<style scoped></style>
