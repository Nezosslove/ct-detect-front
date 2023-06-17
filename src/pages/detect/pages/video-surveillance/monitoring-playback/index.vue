<template>
  <div class="flex" style="height: 100%; min-width: 1200px; min-height: 800px;">
    <div class="shrink-0" style="width: 240px;">
      <el-tree
        ref="elTree"
        node-key="id"
        :data="dataSource"
        :props="defaultProps"
        highlight-current
        :expand-on-click-node="false"
        @node-click="onNodeClick"
      >
        <template v-slot="{ data }">
          <span class="custom-tree-node" :title="data.text">{{ data.text }}</span>
        </template>
      </el-tree>
    </div>
    <div class="grow" style="overflow: hidden; margin-left: 16px;">
      <Player ref="iPlayer" :live="false" :iWndowType="2" style="height: 100%;" />
    </div>
  </div>
</template>

<script>
import Player from '@/components/player';
import { CameraManagementService } from '@/api/video-surveillance/camera-management';

export default {
  name: 'index',
  components: {
    Player
  },

  data () {
    this.playList = [];

    return {
      defaultProps: {
        children: 'channelManagerList',
        label: 'text'
      },
      dataSource: []
    };
  },

  mounted () {
    this.getChannelTree();
  },

  methods: {
    async getChannelTree () {
      this.cacheChannels = {};

      try {
        const { data } = await CameraManagementService.getChannelTree();

        if (data.code === 200) {
          const { tableList } = data.data;
          const run = (data, parent) => {
            if (!data) {
              return;
            }

            data.forEach(item => {
              if (parent) {
                item.text = item.channelName;
                item.isChannel = true;
                this.cacheChannels[item.id] = this.serialize({
                  ...parent,
                  id: item.id,
                  ipAddress: item.ipAddress,
                  channelCode: item.channelCode,
                  channelName: item.channelName
                });
              } else {
                item.text = item.name;
              }

              run(item.channelManagerList, item);
            });
          };

          run(tableList);

          this.dataSource = tableList;
        }
      } catch (e) {}
    },

    onNodeClick (data) {
      if (data.isChannel) {
        if (this.playList.some(item => item.id === data.id)) {
          return;
        }
        const config = this.cacheChannels[data.id];

        if (config && this.playList.length < 4) {
          this.playList.push(config);
          this.play(this.playList);
        }
      }
    },

    serialize (record) {
      return {
        id: record.id,
        szIP: record.ipAddress,
        iPort: record.port,
        szUserName: record.userName,
        szPassword: record.password,
        iStreamType: record.codeStream,
        iChannelID: record.channelCode,
        iChannelName: record.channelName,
        bZeroChannel: record.zeroChannel,
        iRtspPort: record.rtspPort,
        iDevicePort: record.devicePort
      };
    },

    play (playList) {
      this.$nextTick(() => {
        this.$refs.iPlayer.play(playList);
      });
    }
  }
};
</script>

<style lang="scss">
.custom-tree-node {
  flex: 1;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
</style>
