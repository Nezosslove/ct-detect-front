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
                <el-button type="primary" @click="() => execute('add', {})">新增</el-button>
              </Authorized>
              <Authorized include="remove" :canIAccess="actionButtons">
                <el-button class="ml--16" :disabled="disabledRemoveButton" @click="() => execute('remove', null)">删除</el-button>
              </Authorized>
            </div>
          </div>
        </template>
        <template v-slot:actions="{ row }">
          <Authorized
            v-for="item of row.showTableBtns"
            :key="item"
            :include="item"
            :canIAccess="true"
          >
            <el-button
              type="text"
              @click="() => execute(item, { jobId: row.jobId })"
            >
              {{ buttonNames[item] }}
            </el-button>
          </Authorized>
        </template>
      </ProxyTable>
    </div>
  </div>
</template>

<script>
import ScheduledTaskSettingAPI from '@/api/back/scheduledTaskSetting';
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
          prop: 'action',
          label: '操作',
          width: 200,
          align: 'right',
          useSlot: true
        }
      ]),
      disabledRemoveButton: true,
      permissionList: []
    };
  },
  computed: {
    hasSelection ({ selection }) {
      return selection.length === 0;
    }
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

    async fetchList (query = {}, resolve) {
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

          this.permissionList = Object.freeze(operateBtn);

          tableList.forEach(row => {
            row._status = statusMap[row.status];
            row._beanName = beanNameMap[row.beanName];
          });

          resolve({ data: Object.freeze(tableList), total: data.total });
        }
      } catch (e) {}
    },

    execute (command, data) {
      this.isUpdate = command === 'add';

      switch (command) {
        case 'remove':
          this.remove();
          break;
        case 'pause':
          this.pause(data);
          break;
        case 'resume':
          this.resume(data);
          break;
        default:
          this.$emit('execute', command, data);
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
