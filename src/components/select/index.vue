<template>
  <el-select
    v-model="bindValue"
    :clearable="clearable"
    :multiple="multiple"
    :disabled="disabled"
    :size="size"
    :placeholder="placeholder"
    suffix-icon="el-icon-caret-top"
    @change="changeFn"
    @visible-change="onVisibleChange">
    <el-input v-if="filterable" ref="input" prefix-icon="el-icon-search" placeholder="请输入内容" v-model="keywords"></el-input>
    <el-option class="no-data" :disabled="true" v-if="computedOptions.length === 0">无数据</el-option>
    <el-option
      v-for="item in computedOptions"
      :key="item[valueKey]"
      :label="item[labelKey]"
      :value="item[valueKey]">
    </el-option>
  </el-select>
</template>

<script>
/**
 *select框
 *@author chenguang
 *@date 2021/3/16 16:19
 */
export default {
  name: 'index',
  data () {
    return {
      value1: '',
      bindValue: '',
      keywords: ''
    };
  },
  props: {
    value: { // 绑定值
      required: true
    },
    multiple: { // 多选
      type: Boolean,
      default: false
    },
    disabled: { // 禁用
      type: Boolean,
      default: false
    },
    size: { // 尺寸
      type: String,
      default: '',
      validator: function (t) {
        return t === 'medium' || t === 'small' || t === 'mini';
      }
    },
    filterable: { // 是否可搜索
      type: Boolean,
      default: false
    },
    clearable: { // 是否可以清空选项
      type: Boolean,
      default: false
    },
    placeholder: {
      type: String,
      default: '请选择'
    },
    labelKey: {
      type: String,
      default: 'label'
    },
    valueKey: {
      type: String,
      default: 'value'
    },
    options: {
      type: Array,
      default: () => []
    }
  },
  computed: {
    computedOptions () {
      const keywords = this.keywords;
      if (keywords) {
        return this.options.filter(item => item[this.labelKey] && item[this.labelKey].indexOf(keywords) > -1);
      }
      return this.options;
    }
  },
  watch: {
    value: {
      handler (val) {
        if (this.multiple) {
          if (val === '') {
            this.bindValue = [];
          } else {
            this.bindValue = val.split(',');
          }
        } else {
          this.bindValue = val;
        }
      },
      immediate: true
    }
  },
  methods: {
    onVisibleChange () {
      this.keywords = '';
    },
    changeFn (val) {
      if (this.multiple) {
        this.$emit('input', val.join(','));
      } else {
        this.$emit('input', val);
      }
    }
  }
};
</script>

<style scoped>
</style>
