<template>
  <section class="h-full w-full">
    <ListEntry
      ref="listEntry"
    />
  </section>
</template>

<script>
import ListEntry from './list-entry';

export default {
  name: 'index',
  components: {
    ListEntry
  },
  data () {
    return {
    };
  },
  methods: {
  }
};
</script>
