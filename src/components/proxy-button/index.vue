<template>
  <el-button
    class="t-icon-button"
    :type="type"
    v-bind="{ size: 'small', ...$attrs }"
    @click="handleClick"
  >
    <slot>
      <svg-icon v-if="iconName" :size="12" :icon-class="iconName" :title="iconText" />{{ iconText }}
    </slot>
  </el-button>
</template>

<script>
import { ActionIndexes } from '@/constant/ActionTypes';

export default {
  name: 'ProxyButton',
  props: {
    type: {
      type: String,
      default: 'default'
    },
    code: String,
    text: String,
    showIcon: {
      type: Boolean,
      default: true
    }
  },
  computed: {
    iconName ({ type, showIcon, code }) {
      if (code && showIcon && type !== 'text') {
        return ActionIndexes[code] ? ActionIndexes[code].icon : '';
      }

      return '';
    },
    iconText ({ text, code }) {
      if (text) {
        return text;
      }

      if (code) {
        return ActionIndexes[code] ? ActionIndexes[code].chinese : '';
      }

      return '';
    }
  },
  methods: {
    handleClick (e) {
      this.$emit('click', this.code, e);
    }
  }
};
</script>
