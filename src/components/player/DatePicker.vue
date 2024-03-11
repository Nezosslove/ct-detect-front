<template>
  <div v-show="visible" class="iPlayer-datepicker">
    <div class="iPlayer-datepicker__header">
      <div>
        <span @click="prevYear">
          <svg class="iPlayer-svg-icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M11 7l-5 5l5 5" /><path d="M17 7l-5 5l5 5" /></svg>
        </span>
        <span @click="prevMonth">
          <svg class="iPlayer-svg-icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M15 6l-6 6l6 6" /></svg>
        </span>
      </div>
      <div class="iPlayer-datepicker__view-selected">{{ dateDisplay }}</div>
      <div>
        <span @click="nextMonth">
          <svg class="iPlayer-svg-icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M9 6l6 6l-6 6" /></svg>
        </span>
        <span @click="nextYear">
          <svg class="iPlayer-svg-icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M7 7l5 5l-5 5" /><path d="M13 7l5 5l-5 5" /></svg>
        </span>
      </div>
    </div>
    <div class="iPlayer-datepicker__week">
      <span>日</span>
      <span>一</span>
      <span>二</span>
      <span>三</span>
      <span>四</span>
      <span>五</span>
      <span>六</span>
    </div>
    <div class="iPlayer-datepicker__body">
      <div
        v-for="item in list"
        :key="item.date"
        :class="{
          'is-selected': item.date === selected,
          'is-today': item.date === todayDate,
          'is-disabled': item.disabled,
          'is-hidden': item.hidden,
        }"
        @click="onSelectDate(item)"
      >
        <span>{{ item.value }}</span>
      </div>
    </div>
  </div>
</template>

<script>
function padZero (val) {
  return val < 10 ? '0' + val : val;
}

function joinDate () {
  return [].slice.call(arguments).map(value => padZero(value)).join('-');
}

function replaceSlash (time) {
  return time.replace(/-/g, '/');
}

export default {
  name: 'DatePicker',

  props: {
    value: String,
    visible: {
      type: Boolean,
      default: false
    }
  },

  data () {
    const date = new Date();
    const todayDate = joinDate(date.getFullYear(), date.getMonth() + 1, date.getDate());

    return {
      year: date.getFullYear(),
      month: date.getMonth(),
      todayDate: todayDate,
      selected: todayDate
    };
  },

  computed: {
    dateDisplay ({ year, month }) {
      return joinDate(year, month + 1);
    },

    list ({ year, month }) {
      const today = new Date().getTime();
      const fullDay = new Date(year, month + 1, 0).getDate();
      const startWeek = new Date(year, month, 1).getDay();
      const total = (fullDay + startWeek) % 7 === 0 ? (fullDay + startWeek) : fullDay + startWeek + (7 - (fullDay + startWeek) % 7);
      const lastMonthDay = new Date(year, month, 0).getDate();
      const array = [];

      for (let i = 0; i < total; i++) {
        const nowDate = joinDate(year, month + 1, (i + 1 - startWeek));

        if (i < startWeek) {
          array.push({
            value: lastMonthDay - startWeek + 1 + i,
            date: nowDate,
            hidden: true,
            disabled: true
          });
        } else if (i < (startWeek + fullDay)) {
          array.push({
            value: i + 1 - startWeek,
            date: nowDate,
            hidden: false,
            disabled: new Date(`${nowDate} 00:00:00`).getTime() > today
          });
        } else {
          array.push({
            value: i + 1 - (startWeek + fullDay),
            date: nowDate,
            hidden: true,
            disabled: true
          });
        }
      }

      return array;
    }
  },

  watch: {
    value (val) {
      if (val && val !== this.selected) {
        const date = new Date(replaceSlash(val));

        this.year = date.getFullYear();
        this.month = date.getMonth();
        this.selected = joinDate(date.getFullYear(), date.getMonth() + 1, date.getDate());
      }
    }
  },

  mounted () {
    document.addEventListener('click', this.clickOutside, false);
  },

  beforeDestroy () {
    document.removeEventListener('click', this.clickOutside, false);
  },

  methods: {
    prevMonth () {
      if (this.month - 1 < 0) {
        this.year -= 1;
        this.month = 11;
      } else {
        this.month -= 1;
      }
    },

    nextMonth () {
      if (this.month + 1 > 11) {
        this.year += 1;
        this.month = 0;
      } else {
        this.month += 1;
      }
    },

    prevYear () {
      this.year -= 1;
    },

    nextYear () {
      this.year += 1;
    },

    onSelectDate (item) {
      if (item.disabled) {
        return;
      }
      this.selected = item.date;
      this.$emit('update:visible', false);
      this.$emit('change', item.date);
    },

    clickOutside (evt) {
      if (!this.$el.contains(evt.target)) {
        this.$emit('update:visible', false);
      }
    }
  }
};
</script>

<style scoped>

</style>
