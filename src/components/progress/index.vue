<template>
  <div
    class="content"
    :style="{
      width: bSize + 'px',
      height: bSize + 'px',
      borderColor: waveColor,
      fontSize:fontSize
    }"
  >
    <canvas :id="canvasId"></canvas>
    <p class="value" v-show="showRate" :style="{ color: fontColor }">{{ rate }}%</p>
  </div>
</template>

<script>
export default {
  name: 'index',
  data () {
    return {
      canvasId: 'canvas',
      showRate: true
    };
  },
  props: {
    rate: {
      type: Number, // 进度 比例 min=0 max=100
      default: 0,
      required: true,
      validator: val => val >= 0 && val <= 100
    },
    bSize: {
      type: Number, // 球的宽高
      default: 80
    },
    waveColor: {
      type: String, // 波浪颜色 只能是16进制
      default: '#42b983'
    },
    fontColor: {
      type: String, // 字体颜色
      default: '#E6A23C'
    },
    speed: {
      type: Number, // 波浪速度 min=1 max=12
      default: 8
    },
    flat: {
      type: Number, // 波浪平滑度 min=200 max=600
      default: 300
    },
    distance: {
      type: Number, // 波浪偏移量 min=0 max=200
      default: 150
    },
    wave: {
      type: Number, // 波浪起伏度 min=5 max=60
      default: 5
    },
    opacity: {
      type: Number, // 波浪起伏透明度 min=5 max=60
      default: 0.5
    },
    fontSize: {
      type: Number, // 字体大小
      default: 26
    },
    status: {
      type: String,
      require: true
    }
  },
  created () {
    this.canvasId = this.generateUUID();
  },
  watch: {
    status: {
      handler: function (val) {
        if (val === '暂停') {
          this.showRate = false;
        } else {
          this.showRate = true;
        }
      },
      immediate: true
    }
  },
  methods: {
    floatRate () {
      return this.rate / 100;
    },
    // 曲线函数
    drawSin (ctx, mW, color1, color2, wav, dY) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, mW);
      ctx.lineTo(0, dY);
      ctx.quadraticCurveTo(mW / 4, dY - wav, mW / 2, dY);
      ctx.lineTo(mW / 2, dY);
      ctx.quadraticCurveTo((mW * 3) / 4, dY + wav, mW, dY);
      ctx.lineTo(mW, mW);
      ctx.lineTo(0, mW);
      ctx.fillStyle = color1;
      ctx.fill();
      ctx.restore();
    },
    init () {
      const that = this;
      const canvas1 = document.getElementById(this.canvasId);
      const mW = canvas1.clientWidth;
      // 设置Canvas元素的高
      canvas1.style.height = mW;
      // 设置Canvas画布的宽高
      canvas1.width = canvas1.height = mW;

      const canvas2 = document.createElement('canvas');
      const ctx2 = canvas2.getContext('2d');
      canvas2.width = mW;
      canvas2.height = mW;

      const canvas3 = document.createElement('canvas');
      const ctx3 = canvas3.getContext('2d');
      canvas3.width = mW;
      canvas3.height = mW;

      const { flat, speed, distance, wave, waveColor, opacity } = this;
      let x = 0;
      const ctx1 = canvas1.getContext('2d');
      this.drawSin(ctx2, mW, waveColor, waveColor, wave, mW - mW * this.floatRate());
      this.drawSin(ctx3, mW, `${this.sixteenToRgba(waveColor, opacity)}`, null, wave, mW - mW * this.floatRate());

      let rate1 = this.floatRate();
      let wave1 = wave;

      function animation () {
        if (that.floatRate() !== rate1 || wave1 !== wave) {
          ctx2.clearRect(0, 0, mW, mW);
          ctx3.clearRect(0, 0, mW, mW);
          rate1 = that.floatRate();
          wave1 = wave;
          that.drawSin(ctx2, mW, waveColor, waveColor, wave, mW - mW * that.floatRate());
          that.drawSin(ctx3, mW, `${that.sixteenToRgba(waveColor, opacity)}`, null, wave, mW - mW * that.floatRate());
        }
        ctx1.clearRect(0, 0, mW, mW);
        ctx1.drawImage(canvas2, x, 0, mW + flat, mW);
        ctx1.drawImage(canvas2, x - mW - flat, 0, mW + flat, mW);
        ctx1.drawImage(canvas3, x + distance, 0, mW + flat, mW);
        ctx1.drawImage(canvas3, x - mW + distance - flat, 0, mW + flat, mW);
        x >= mW - speed + flat ? (x = 0) : (x += speed);
        requestAnimationFrame(animation);
      }
      animation();
    },
    // 十六进制颜色转成 rgba 透明度
    sixteenToRgba (sixteen, opacity) {
      let i;
      const reg = /^#([0-9a-fA-f]{3}|[0-9a-fA-f]{6})$/;
      let sColor = sixteen;
      if (sColor && reg.test(sColor)) {
        if (sColor.length === 4) {
          let sColorNew = '#';
          for (i = 1; i < 4; i += 1) {
            sColorNew += sColor.slice(i, i + 1).concat(sColor.slice(i, i + 1));
          }
          sColor = sColorNew;
        }
        // 处理六位的颜色值
        const sColorChange = [];
        for (i = 1; i < 7; i += 2) {
          sColorChange.push(parseInt('0x' + sColor.slice(i, i + 2)));
        }
        return 'rgba(' + sColorChange.join(',') + `,${opacity})`;
      } else {
        return sColor;
      }
    },
    generateUUID () {
      let d = new Date().getTime();
      const uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = (d + Math.random() * 16) % 16 | 0;
        d = Math.floor(d / 16);
        return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
      });
      return uuid;
    }
  },
  mounted () {
    this.init();
  }
};
</script>

<style lang="scss" scoped>
  .content {
    position: relative;
    border-radius: 50%;
    border: 1px solid #1c86d1;
    overflow: hidden;
    padding: 3px;
    top: 3px;
    box-sizing: border-box;
    display: inline-block;
  .value {
    position: absolute;
    left: 50%;
    top: 26%;
    transform: translate(-50%, -50%);
    font-size: 24px;
  // font-weight: bold;
  }

  canvas {
    width: 100%;
    height: 100%;
    border-radius: 50%;
  }
  }
</style>
