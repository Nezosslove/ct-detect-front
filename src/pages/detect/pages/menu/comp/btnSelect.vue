<template>
  <div ref="btnSelectContainer" class="btn-select-containner">
    <el-popover
      placement="bottom"
      :width="popoverWidth"
      trigger="click">
      <el-row class="btn-row" v-for="(item, index) in dictionaryListObj" :key="index">
        <el-col class="col-item" :span="3">{{item.name}}:</el-col>
        <el-col :span="21">
            <el-checkbox v-for="(listItem, index2) in item.list" :label="listItem.displayValue" :checked=listItem.checked :key="index2" @change="(val) => {changeFn(listItem,val)}">{{listItem.displayName}}</el-checkbox>
        </el-col>
      </el-row>
      <div slot="reference" style="float: left;width: 100%">
        <template v-if="selectedBtnTags.length !== 0">
          <el-tag v-for="(item, index) in selectedBtnTags" :key="index" class="btn-tag" size="small">{{item}}</el-tag>
        </template>
        <div v-else style="font-size: 14px;color: #c0c4cc;">点击选择相应功能按钮</div>
      </div>
    </el-popover>
  </div>
</template>

<script>
export default {
  name: 'btnSelect',
  data () {
    return {
      popoverWidth: 0,
      selectedBtnTags: [],
      selectedValues: [],
      dictionaryListObj: []
    };
  },
  props: {
    value: {
      type: Array,
      default: () => {
        return [];
      }
    },
    dictionaryList: {
      type: Object,
      default: () => {
        return {};
      }
    }
  },
  mounted () {
    this.$nextTick(() => {
      this.popoverWidth = this.$refs.btnSelectContainer.clientWidth;
    });
  },
  methods: {
    /**
     *选中触发
     *@author chenguang
     *@date 2020/11/22 15:32
     */
    changeFn (item, val) {
      item.checked = val;
      if (val) {
        this.selectedBtnTags.push(item.displayName);
        this.selectedValues.push(item.displayValue);
      } else {
        this.selectedBtnTags = this.selectedBtnTags.filter(tag => tag !== item.displayName);
        this.selectedValues = this.selectedValues.filter(value => value !== item.displayValue);
        this.$emit('input', this.selectedValues);
      }
    }
  },
  watch: {
    dictionaryList: {
      handler: function (val) {
        this.selectedValues = this.value;
        this.selectedBtnTags = [];
        this.dictionaryListObj = [];
        Object.keys(val).forEach((item, index) => {
          val[item].forEach(subItem => {
            if (this.value.includes(subItem.displayValue)) {
              this.selectedBtnTags.push(subItem.displayName);
              this.$set(subItem, 'checked', true);
            } else {
              this.$set(subItem, 'checked', false);
            }
          });
          const btnItem = {
            name: val[item][0].name,
            list: val[item]
          };
          this.dictionaryListObj.push(btnItem);
        });
      },
      immediate: true
    }
  }
};
</script>

<style lang="scss" scoped>
@import '~@/pages/detect/css/variables.scss';
  .btn-tag {
    margin-right: 4px;
  }
  ::v-deep .el-tag {
    color: $mainColor;
  }
  .btn-select-containner:hover {
    cursor: text;
  }
  .btn-row {
    margin:10px 5px;
  .el-checkbox {
    margin-right: 20px;
  }
  }
</style>
