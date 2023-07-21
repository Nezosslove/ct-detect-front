;(function ($, WebVideoSDK) {
  function request (url, params) {
    if (!url) {
      throw new Error('url is null')
    }

    const [method, path] = url.split(/\s+/)

    return new Promise((resolve) => {
      const ip = __DEV__ ? 'http://192.1.80.36:30701/api' : ''

      $.ajax({
        url: `${ip}/${path}`,
        method,
        data: params,
        headers: {
          CTtoken: __TOKEN__
        },
        success (response) {
          if (response && response.code === 200) {
            resolve(response.data)
          }
        }
      })
    })
  }

  const println = e => {
    if (__DEV__) {
      console.log(e)
    }
  }

  const errorHandler = e => {
    console.error(e)
  }

  function noop () {}

  function isDef (val) {
    return val !== null && val !== undefined
  }

  function isFunction (val) {
    return typeof val === 'function'
  }

  function padZero (val) {
    return val < 10 ? '0' + val : val
  }

  const isFullScreen = () => (document.fullscreen || document.webkitIsFullScreen || document.mozFullScreen || false)

  function mitt (all) {
    all = all || new Map()

    return {
      all,

      on (type, handler) {
        const handlers = all.get(type)

        if (handlers) {
          handlers.push(handler)
        } else {
          all.set(type, [handler])
        }
      },

      off (type, handler) {
        const handlers = all.get(type)

        if (handlers) {
          if (handler) {
            handlers.splice(handlers.indexOf(handler) >>> 0, 1)
          } else {
            all.set(type, [])
          }
        }
      },

      emit (type, evt) {
        let handlers = all.get(type)

        if (handlers) {
          handlers.slice().map((handler) => {
            handler(evt)
          })
        }

        handlers = all.get('*')

        if (handlers) {
          handlers.slice().map((handler) => {
            handler(type, evt)
          })
        }
      }
    }
  }

  /** 日期选择 */
  function createDatePicker (options) {
    options = options || {}

    let curDate = options.date ? new Date(replaceSlash(options.date)) : new Date(),
        year = curDate.getFullYear(),
        month = curDate.getMonth(),
        currentYear = curDate.getFullYear(),
        currentMonth = curDate.getMonth(),
        currentDay = curDate.getDate(),
        today = new Date().getTime(),
        todayFmt = joinDate(currentYear, currentMonth + 1, currentDay),
        activeDate = '',
        el = typeof options.el === 'string' ? document.querySelector(options.el) : options.el,
        onSelect = options.onSelect || function () {},
        $body = null,
        $viewSelected = null

    function joinDate () {
      return [].slice.call(arguments).map(value => padZero(value)).join('-')
    }

    function setSelected (target) {
      activeDate = target.title
      $(target).parent().addClass('is-selected').siblings().removeClass('is-selected')
      onSelect(activeDate)
    }

    function prevMonth () {
      if (month - 1 < 0) {
        year -= 1
        month = 11
      } else {
        month -= 1
      }
      render()
    }

    function prevYear () {
      year -= 1
      render()
    }

    function nextMonth () {
      if (month + 1 > 11) {
        year += 1
        month = 0
      } else {
        month += 1
      }
      render()
    }

    function nextYear () {
      year += 1
      render()
    }

    function bindEvent (el) {
      el.bind('click', function (e) {
        switch (e.target.dataset.btn) {
          case 'date':
            setSelected(e.target)
            break
          case 'nextMonth':
            nextMonth()
            break
          case 'nextYear':
            nextYear()
            break
          case 'prevMonth':
            prevMonth()
            break
          case 'prevYear':
            prevYear()
            break
          default:
            break
        }
      })
    }

    function init () {
      el.html($('#iPlayerDatePickerTemplate').html())

      $body = el.find('.iPlayer-datepicker__body')
      $viewSelected = el.find('.iPlayer-datepicker__view-selected')
      bindEvent(el.find('.iPlayer-datepicker'))
      render()
    }

    function render () {
      let fullDay = new Date(year, month + 1, 0).getDate(),
          startWeek = new Date(year, month, 1).getDay(),
          total = (fullDay + startWeek) % 7 === 0 ? (fullDay + startWeek) : fullDay + startWeek + (7 - (fullDay + startWeek) % 7),
          lastMonthDay = new Date(year, month, 0).getDate(),
          str = ''

      for (let i = 0; i < total; i++) {
        const nowDate = joinDate(year, month + 1, (i + 1 - startWeek))

        if (i < startWeek) {
          str += `<div style="visibility: hidden;"><span>${lastMonthDay - startWeek + 1 + i}</span></div>`
        } else if (i < (startWeek + fullDay)) {
          const disabled = new Date(`${nowDate} 00:00:00`).getTime() > today
          let addClass = ''

          activeDate === nowDate && (addClass = 'is-selected')
          nowDate === todayFmt && (addClass = 'is-today')

          if (disabled) {
            addClass += ' is-disabled'
          }
          str += `<div class="${addClass}"><span data-btn="date" title="${nowDate}">${i + 1 - startWeek}</span></div>`
        } else {
          str += `<div style="visibility: hidden;"><span>${i + 1 - (startWeek + fullDay)}</span></div>`
        }
      }

      $body.html(str)
      $viewSelected.html(joinDate(year, month + 1))
    }

    init();

    return { prevMonth, prevYear, nextMonth, nextYear }
  }

  function parseDate (value) {
    return Date.parse(new Date(value.replace(/-/g, '/')))
  }

  function fmtDate (date, t = 'yyyy-MM-dd hh:mm:ss') {
    const n = {
      'M+': padZero(date.getMonth() + 1),
      'd+': padZero(date.getDate()),
      'h+': padZero(date.getHours()),
      'm+': padZero(date.getMinutes()),
      's+': padZero(date.getSeconds()),
      'q+': Math.floor((date.getMonth() + 3) / 3),
      S: date.getMilliseconds()
    }

    if (/(y+)/.test(t)) {
      t = t.replace(RegExp.$1, (date.getFullYear() + '').slice(4 - RegExp.$1.length))
    }

    for (const r in n) {
      new RegExp('(' + r + ')').test(t) && (t = t.replace(RegExp.$1, n[r]))
    }

    return t
  }

  function replaceSlash (time) {
    return time.replace(/-/g, '/')
  }

  function createProgressControlBar (container) {
    const emitter = mitt()
    const dpr = window.devicePixelRatio || 1,
        canvas = container.find('canvas').get(0),
        ctx = canvas.getContext('2d', { alpha: false }),
        ONE_DAY_SECONDS = 24 * 60 * 60,
        axisScaleOptions = [
          { level: 0, divider: 10, spacing: 10, timeSpan: 10, per: (10 * 10) / 10, align: true },
          { level: 1, divider: 5, spacing: 36, timeSpan: 300, per: (5 * 36) / 300 },
          { level: 2, divider: 5, spacing: 36, timeSpan: 1800, per: (5 * 36) / 1800 },
          { level: 3, divider: 5, spacing: 36, timeSpan: 3600, per: (5 * 36) / 3600 },
          { level: 4, divider: 2, spacing: 72, timeSpan: 7200, per: (2 * 72) / 7200 }
        ]

    let viewWidth,
        viewHeight,
        currLevelRange = 0,
        divider = 10,
        itemWidth = 10,
        timeSpan = 10,
        timePer = 0,
        currPosition = 0,
        dataSource = [],
        adjustPosition,
        startPlayTime,
        fromAxisTime

    ctx.font = '12px Arial'

    function resize (width, height) {
      if (!isDef(width)) {
        width = container.width()
      }

      if (!isDef(height)) {
        height = container.height()
      }

      viewWidth = width
      viewHeight = height
      canvas.width = viewWidth * dpr
      canvas.height = viewHeight * dpr
      canvas.style.width = `${viewWidth}px`
      canvas.style.height = `${viewHeight}px`

      ctx.scale(dpr, dpr)

      resetCurrPosition()
      requestAnimationFrame(draw)

      if (dataSource.length) {
        emitter.emit('play', getPlayTimeRange())
      }
    }

    resize()

    function setStartPlayTime (time) {
      startPlayTime = time ? new Date(replaceSlash(time)) : new Date()
      fromAxisTime = new Date(startPlayTime.getFullYear(), startPlayTime.getMonth(), startPlayTime.getDate(), 0, 0, 0)
    }

    function initAxisOptions (options = {}) {
      setStartPlayTime(options.startPlayTime)

      currLevelRange = 0
      setScaleInfo()

      dataSource = (options.data || []).map(item => {
        return {
          ...item,
          startTime: parseDate(item.startDate),
          endTime: parseDate(item.stopDate)
        }
      })

      requestAnimationFrame(draw)
    }

    function resetCurrPosition () {
      if (!startPlayTime) {
        return
      }
      currPosition = adjustPosition(toSeconds(startPlayTime.getTime() - fromAxisTime.getTime()) * timePer - adjustPosition(viewWidth / 2))
    }

    /** 缩放信息 */
    function setScaleInfo () {
      const levelInfo = axisScaleOptions[currLevelRange]

      divider = levelInfo.divider
      itemWidth = levelInfo.spacing
      timeSpan = levelInfo.timeSpan
      timePer = levelInfo.per

      if (levelInfo.align) {
        adjustPosition = value => alignScale(value)
      } else {
        adjustPosition = value => value
      }

      resetCurrPosition()
    }

    function setZoomLevel (type) {
      if (type === 'increase') {
        if (currLevelRange < axisScaleOptions.length - 1) {
          currLevelRange++
        } else {
          return
        }
      } else if (type === 'decrease') {
        if (currLevelRange > 0) {
          currLevelRange--
        } else {
          return
        }
      }

      setScaleInfo()
      requestAnimationFrame(draw)
      emitter.emit('play', getPlayTimeRange())
    }

    function fmtScaleValue (value) {
      if (currLevelRange > 0) {
        return `${padZero(parseInt(value / 60 / 60 % 24))}:${padZero(parseInt(value / 60 % 60))}`
      }
      return `${padZero(parseInt(value / 60 / 60 % 24))}:${padZero(parseInt(value / 60 % 60))}:${padZero(parseInt(value % 60))}`
    }

    function toSeconds (value) {
      return value / 1000
    }

    function alignScale (value) {
      return Math.floor(value / itemWidth) * itemWidth
    }

    function calcAxisTimePoint () {
      const left = Math.round(fromAxisTime.getTime() + currPosition / timePer * 1000),
          right = Math.round(left + viewWidth / timePer * 1000),
          center = Math.round(left + (right - left) / 2)

      return { left, right, center }
    }

    function calcBoundingRect (callback) {
      const { left, right } = calcAxisTimePoint()

      // console.log(fmtDate(new Date(left)), '====>', fmtDate(new Date(right)))

      dataSource.forEach(function (item) {
        if (item.startTime > right || item.endTime < left) {
          return
        }

        const x1 = Math.max(item.startTime, left)
        const x2 = Math.min(item.endTime, right)
        const l = Math.round(toSeconds(x1 - left) * timePer)
        const w = Math.round(toSeconds(x2 - x1) * timePer)

        callback(item, l, w)
      })
    }

    function drawRealRect () {
      ctx.save()
      ctx.beginPath()
      ctx.fillStyle = 'rgba(23, 136, 241, .5)'

      calcBoundingRect(function (item, left, width) {
        ctx.fillRect(left, 0, width, viewHeight)
      })

      ctx.restore()
    }

    function drawCenterSplitLine () {
      const centerX = adjustPosition(viewWidth / 2)

      ctx.save()
      ctx.beginPath()
      ctx.strokeStyle = 'rgb(23, 136, 241)'
      ctx.lineWidth = 2
      ctx.moveTo(centerX, 0)
      ctx.lineTo(centerX, viewHeight)
      ctx.stroke()
      ctx.restore()
    }

    function draw () {
      let offset = 0

      if (currPosition > 0) {
        offset = itemWidth - currPosition % itemWidth
      } else if (currPosition < 0) {
        offset = -itemWidth - currPosition % itemWidth
      }

      ctx.clearRect(0, 0, viewWidth, viewHeight)
      drawRealRect()

      ctx.beginPath()
      ctx.textAlign = 'center'
      ctx.fillStyle = 'rgb(255, 255, 255)'
      ctx.strokeStyle = 'rgb(255, 255, 255)'
      ctx.lineWidth = 1

      for (let i = offset; i < viewWidth; i += itemWidth) {
        const scaleNumber = i + currPosition

        ctx.moveTo(i, 3)

        if (scaleNumber % (divider * itemWidth) === 0) {
          let value = scaleNumber / (divider * itemWidth) * timeSpan

          if (value < 0) {
            value = Math.abs((value % ONE_DAY_SECONDS) + ONE_DAY_SECONDS)
          }

          ctx.fillText(fmtScaleValue(value), i, 35)
          ctx.lineTo(i, 20)
        } else {
          ctx.lineTo(i, 10)
        }
      }

      ctx.stroke()
      drawCenterSplitLine()
    }

    function getPlayTimeRange () {
      const { center } = calcAxisTimePoint()
      const result = dataSource.find(item => (item.startTime < center && item.endTime > center))

      if (result) {
        return {
          ...result,
          splitDate: fmtDate(new Date(center))
        }
      }

      return null
    }

    let lastPosition,
        touchStartX,
        startValue,
        evtTimer,
        doc = $(document)

    function onTouchStart (evt) {
      touchStartX = evt.clientX
      startValue = currPosition
      lastPosition = currPosition

      emitter.emit('onTouchStart', evt)
      doc.bind('mousemove', onTouchMove)
      doc.bind('mouseup', onTouchEnd)
    }

    function onTouchMove (evt) {
      setPosition(startValue + touchStartX - evt.clientX)
    }

    function onTouchEnd (evt) {
      clearTimeout(evtTimer)

      emitter.emit('onTouchEnd', evt)
      emitter.emit('play', getPlayTimeRange())
      doc.unbind('mousemove', onTouchMove)
      doc.unbind('mouseup', onTouchEnd)
    }

    function setPosition (value) {
      currPosition = adjustPosition(value)

      if (currPosition !== lastPosition) {
        lastPosition = currPosition
        requestAnimationFrame(draw)
      }
    }

    let old = 0
    function running (ts) {
      if (ts === 0) {
        old = 0
        return
      }

      const t = parseInt(ts / 1000)
      const diff = t - old

      setPosition(currPosition + diff * timePer)
      old = t
    }

    $(canvas).bind('mousedown', onTouchStart)

    return {
      emitter,
      initAxisOptions,
      setZoomLevel,
      resize,
      running
    }
  }

  function getStartToEndByDay (date) {
    const d = date ? new Date(replaceSlash(date)) : new Date()

    return [
        `${d.getFullYear()}-${padZero(d.getMonth() + 1)}-${padZero(d.getDate())} 00:00:00`,
      `${d.getFullYear()}-${padZero(d.getMonth() + 1)}-${padZero(d.getDate())} 23:59:59`
    ]
  }

  const defaultOptions = {
    id: null,
    videoURL: null,
    showTitle: false,
    showCloseButton: false
  }

  function createPlayer (options) {
    const { container, windowIndex, template, videoOptions } = options,
        $iPlayerContainer = $(template),
        $iPlayerBody = $iPlayerContainer.find('.iPlayer-body'),
        $iPlayerVideo = $iPlayerBody.find('.iPlayer-video'),
        $iPlayerControlBar = $iPlayerContainer.find('.iPlayer-control-bar'),
        $iPlayerProgressBar = $iPlayerContainer.find('.iPlayer-progress-bar')

    container.append($iPlayerContainer)

    let _options = {},
        _videoOptions = {},
        iPlayerHeader,
        iPlayerControlBar,
        iPlayerProgressBar,
        player,
        _service = {},
        _startTime = '',
        _endTime = ''

    setVideoOptions(videoOptions)

    _createPlayer()

    iPlayerHeader = initPlayerHeader()
    iPlayerControlBar = initPlayerControlBar(player)

    if (__PLAYBACK__) {
      iPlayerProgressBar = initPlayerProgressBar()
    }

    function setVideoOptions (videoOptions) {
      _videoOptions = Object.assign(_videoOptions, defaultOptions, videoOptions)

      if (_videoOptions.service) {
        _service = _videoOptions.service()

        if (__PLAYBACK__) {
          setTimeout(function () {
            const [startTime, endTime] = getStartToEndByDay(videoOptions.startDate)

            search(startTime, endTime, videoOptions.startDate)
          }, 200)
        } else {
          _service.live().then(data => {
            _videoOptions.videoURL = data.entity
            iPlayerControlBar.play()
          })
        }
      }

      iPlayerHeader && iPlayerHeader.setTitle(_videoOptions.title)
    }

    function _createPlayer () {
      player = new WebVideoSDK({
        decoder: './sdk/decoder.js',
        container: $iPlayerVideo.get(0),
        videoBuffer: 0.1,
        isResize: false,
        text: "",
        loadingText: "加载中",
        debug: false,
        forceNoOffscreen: true,
        isNotMute: false,
        isFlv: true,
        timeout: 10,
        useMSE: false,
      })

      if (__PLAYBACK__) {
        player.on('timeUpdate', function (ts) {
          iPlayerProgressBar.running(ts)
        })
      }

      player.on("error", function (error) {
        if (error === WebVideoSDK.ERROR.fetchError) {
          //
        } else if (error === WebVideoSDK.ERROR.webcodecsH265NotSupport) {
          //
        }
        console.log('error:', error)
      })
    }

    function getPlayerButton (action) {
      return $iPlayerControlBar.find(`.js-ctrl-btn[data-action="${action}"]`)
    }

    function initPlayerHeader () {
      const $iPlayerHeader = $iPlayerContainer.find('.iPlayer-header'),
          $iPlayerTitle = $iPlayerHeader.find('.iPlayer-title'),
          $iPlayerCloseButton = $iPlayerHeader.find('.iPlayer-close')

      if (_videoOptions.showTitle || _videoOptions.showCloseButton) {
        $iPlayerHeader.show()
      } else {
        $iPlayerHeader.hide()
        return null
      }

      if (_videoOptions.showCloseButton) {
        $iPlayerCloseButton.show()
        $iPlayerCloseButton.click(function () {
          destroy()
        })
      } else {
        $iPlayerCloseButton.hide()
      }

      return {
        setTitle (title) {
          $iPlayerTitle.text(title)
        }
      }
    }

    function initPlayerControlBar (player) {
      const $PTZButton = getPlayerButton('PTZ'),
          $PTZPanel = $iPlayerContainer.find('.iPlayer-PTZ-panel'),
        $EZoomPanel = $iPlayerContainer.find('.iPlayer-EZoom-panel'),
          $ptzControlButtons = $PTZPanel.find('.js-ctrl-btn'),
          $talkButton = getPlayerButton('talk'),
          $playButton = getPlayerButton('play'),
          $pauseButton = getPlayerButton('pause'),
          $EZoomButton = getPlayerButton('EZoom'),
          $captureButton = getPlayerButton('capture'),
          $fullscreenButton = getPlayerButton('fullscreen'),
          $exitFullscreenButton = getPlayerButton('exitFullscreen'),
          $startRecordButton = getPlayerButton('startRecord'),
          $recordLayer = $iPlayerControlBar.find('.iPlayer-ctrl-btn__layer__record'),
          $playSpeedButton = getPlayerButton('playSpeed'),
          $playSpeedLayer = $playSpeedButton.parent().find('.iPlayer-ctrl-btn__layer'),
          $recordTime = $iPlayerControlBar.find('.iPlayer-ctrl-btn__record__duration')
      let sound = 50,
          oldSound = sound

      function init () {
        if (__PLAYBACK__) {
          $PTZButton.parent().hide()
          $talkButton.parent().hide()
          $playSpeedButton.parent().show()
        } else {
          $playSpeedButton.parent().hide()
          $PTZButton.parent().show()
          $talkButton.parent().show()
        }

        if (__MOBILE__) {
          $captureButton.parent().hide()
          $startRecordButton.parent().hide()
          $PTZButton.parent().hide()
          $talkButton.parent().hide()
          $EZoomButton.parent().hide()
        }
      }

      init()

      /** 播放 */
      function play () {
        if (_videoOptions.videoURL) {
          $playButton.hide()
          $pauseButton.show()
          player.play(_videoOptions.videoURL).then(noop).catch(errorHandler)
        }
      }

      $playButton.click(play)

      /** 暂停 */
      function pause () {
        $pauseButton.hide()
        $playButton.show()
        closeTalk()
        closeEZoom()
        closePTZControl()
        player.pause().then(noop).catch(errorHandler)
      }

      $pauseButton.click(pause)

      function initEZoom () {
        const originEl = $EZoomPanel.get(0)
        const $outline = $EZoomPanel.find('.iPlayer-EZoom-outline')
        const $scene = $iPlayerContainer.find('.iPlayer-video')
        const $doc = $(document)
        let isMousedown = false,
          startX,
          startY,
          scale = 1,
          _ratio = 0,
          centerX,
          centerY,
          boxWidth = $EZoomPanel.width(),
          boxHeight = $EZoomPanel.height(),
          offsetX = 0,
          offsetY = 0

        const init = () => {
          boxWidth = $EZoomPanel.width()
          boxHeight = $EZoomPanel.height()
        }

        const drawOutline = (left, top, width, height) => {
          $outline.css({
            top: top + 'px',
            left: left + 'px',
            width: width + 'px',
            height: height + 'px',
          })
        }

        const onMousemove = (evt) => {
          if (!isMousedown) {
            return
          }

          const rect = originEl.getBoundingClientRect()
          let top = Math.min(startY, evt.clientY) - rect.top
          let left = Math.min(startX, evt.clientX) - rect.left
          let width = Math.abs(evt.clientX - startX)
          let height = Math.abs(evt.clientY - startY)

          if (width < 16 || height < 16) {
            return
          }

          if (left < 0) {
            left = 0
            width = startX - rect.left
          } else if (left > rect.width - width) {
            width = rect.width - left
          }

          if (top < 0) {
            top = 0
            height = startY - rect.top
          } else if (top > rect.height - height) {
            height = rect.height - top
          }

          centerX = parseInt(left + width / 2, 10)
          centerY = parseInt(top + height / 2, 10)

          drawOutline(left, top, width, height)

          _ratio = width / rect.width

          if (evt.clientX < startX) {
            _ratio = -1 * _ratio
          }
        }

        const setTransform = (offsetX, offsetY, scale) => {
          $scene.css({
            transform: `matrix(${scale}, 0, 0, ${scale}, ${Math.min(offsetX, 0)}, ${Math.min(offsetY, 0)})`
          })
        }

        const reset = () => {
          scale = 1
          offsetX = 0
          offsetY = 0

          setTransform(offsetX, offsetY, scale)
        }

        const onMouseup = () => {
          isMousedown = false

          drawOutline(-10, -10, 0, 0)

          if (_ratio !== null) {
            if (_ratio < 0) {
              reset()
            } else {
              const lastScale = scale

              scale = Math.min(scale + _ratio, 4)

              offsetX = (offsetX + centerX) / (lastScale * boxWidth) * (boxWidth * scale) - centerX
              offsetY = (offsetY + centerY) / (lastScale * boxHeight) * (boxHeight * scale) - centerY
            }

            setTransform(-offsetX, -offsetY, scale)
          }

          $doc.unbind({
            mousemove: onMousemove,
            mouseup: onMouseup
          })
        }

        $EZoomPanel.mousedown(function (evt) {
          isMousedown = true
          _ratio = null
          startX = evt.clientX
          startY = evt.clientY

          $doc.bind({
            mousemove: onMousemove,
            mouseup: onMouseup
          })
        })

        return {
          init,
          reset,
        }
      }

      const EZoom = initEZoom()

      /** 电子放大 */
      function openEZoom () {
        if (player.isPlaying()) {
          EZoom.init()
          $EZoomPanel.show()
          $EZoomButton.addClass('is-active')
        }
      }

      /** 关闭电子放大 */
      function closeEZoom () {
        EZoom.reset()
        $EZoomPanel.hide()
        $EZoomButton.removeClass('is-active')
      }

      $EZoomButton.click(function () {
        if ($EZoomButton.hasClass('is-active')) {
          closeEZoom()
        } else {
          openEZoom()
        }
      })

      /** 截图 */
      $captureButton.click(function () {
        if (player.isPlaying()) {
          player.screenshot(Date.now(), 'png', 1)
        }
      })

      function fmtTimestamp (timestamp) {
        return `${padZero(Math.floor(timestamp / 60))}:${padZero(timestamp % 60)}`
      }

      function setRecordTimeDisplay (timestamp) {
        $recordTime.html(fmtTimestamp(timestamp))
      }

      /** 开始录制 */
      function openRecord () {
        setRecordTimeDisplay(0)
        player.startRecord(Date.now(), 'mp4').then(function () {
          $startRecordButton.addClass('is-active')
          $recordLayer.show()
        }).catch(errorHandler)
      }

      player.on("recordingTimestamp", function (timestamp) {
        setRecordTimeDisplay(timestamp)
      })

      /** 结束录制 */
      function closeRecord () {
        player.stopRecordAndSave()
        $startRecordButton.removeClass('is-active')
        $recordLayer.hide()
      }

      /** 录屏 */
      $startRecordButton.click(function () {
        if (player.isPlaying()) {
          if ($startRecordButton.hasClass('is-active')) {
            closeRecord()
          } else {
            openRecord()
          }
        }
      })

      function initPlayerAudioControl () {
        const $soundButton = getPlayerButton('sound'),
            $muteButton = getPlayerButton('mute'),
            $volumeBar = $iPlayerControlBar.find('.iPlayer-ctrl__volume__bar'),
            $volumeLevel = $iPlayerControlBar.find('.iPlayer-ctrl__volume__level'),
            $volumeText = $iPlayerControlBar.find('.iPlayer-ctrl__volume__text'),
            $volumeThumb = $iPlayerControlBar.find('.iPlayer-ctrl__volume__thumb'),
            $volumeButton = $iPlayerControlBar.find('.iPlayer-ctrl-btn__volume'),
            $volumeLayer = $iPlayerControlBar.find('.iPlayer-ctrl-btn__layer__volume')
        let isMousedown,
            bottom,
            timer

        function setVolume (value) {
          const volume = Math.min(Math.max(0, parseInt(value)), 100)

          if (volume > 0) {
            $muteButton.hide()
            $soundButton.show()
          } else {
            $muteButton.show()
            $soundButton.hide()
          }

          $volumeText.text(volume)
          $volumeBar.css({ height: volume + '%' })
          $volumeThumb.css({ transform: 'translateY(-' + (volume / 100 * 70) + 'px)' })
          sound = volume
          player.setVolume(Number((volume / 100).toFixed(1)))
        }

        function closeVolumeLayer () {
          clearTimeout(timer)
          timer = setTimeout(function () {
            $volumeLayer.hide()
          }, 300)
        }

        const diff = 100 / 70

        function mousedown (evt) {
          const rect = $volumeLevel.get(0).getBoundingClientRect()

          isMousedown = true
          bottom = rect.bottom

          setVolume((bottom - evt.clientY) * diff)
          container.bind({ mousemove, mouseup })
          evt.preventDefault()
        }

        function mousemove (evt) {
          evt.preventDefault()

          requestAnimationFrame(function () {
            setVolume((bottom - evt.clientY) * diff)
          })
        }

        function mouseup (evt) {
          isMousedown = false

          container.unbind({ mousemove, mouseup })

          if (!$volumeLayer.has($(evt.target)).length) {
            closeVolumeLayer()
          }
        }

        $volumeButton.hover(function () {
          clearTimeout(timer)

          $volumeLayer.show()
        }, function () {
          if (isMousedown) {
            return
          }
          closeVolumeLayer()
        })

        $volumeLevel.bind('mousedown', mousedown)

        $soundButton.click(function () {
          oldSound = sound
          setVolume(0)
        })

        $muteButton.click(function () {
          setVolume(oldSound)
        })
      }

      initPlayerAudioControl()

      function openPTZControl () {
        $PTZPanel.fadeIn()
        $PTZButton.addClass('is-active')
      }

      function closePTZControl () {
        $PTZPanel.fadeOut()
        $PTZButton.removeClass('is-active')
      }

      function startPTZControl (value, stop) {
        _service.ptzControl(value, stop)
      }

      $.each($ptzControlButtons, function () {
        const command = $(this).data('cmd')

        $(this).bind({
          mousedown () {
            startPTZControl(command, 0)
          },
          mouseup () {
            startPTZControl(command, 1)
          }
        })
      })

      /** 开启对讲 */
      function openTalk () {
        $talkButton.addClass('is-active')
      }

      /** 关闭对讲 */
      function closeTalk () {
        $talkButton.removeClass('is-active')
      }

      $talkButton.bind('click', function () {
        if (!player.isPlaying()) {
          return;
        }

        if ($talkButton.hasClass('is-active')) {
          closeTalk(true)
        } else {
          openTalk(true)
        }
      })

      $PTZButton.click(function () {
        if (!player.isPlaying()) {
          return;
        }

        if ($PTZButton.hasClass('is-active')) {
          closePTZControl()
        } else {
          openPTZControl()
        }
      })

      let playSpeedLayerTime = null

      function openPlaySpeedLayer () {
        clearTimeout(playSpeedLayerTime)
        $playSpeedLayer.fadeIn()
      }

      function closePlaySpeedLayer () {
        playSpeedLayerTime = setTimeout(function () {
          $playSpeedLayer.fadeOut()
        }, 300)
      }

      $playSpeedButton.hover(function () {
        openPlaySpeedLayer()
      }, function () {
        closePlaySpeedLayer()
      })

      $playSpeedLayer.hover(function () {
        clearTimeout(playSpeedLayerTime)
      }, function () {
        closePlaySpeedLayer()
      })

      $playSpeedLayer.find('ul > li').each(function () {
        $(this).click(function () {
          switch ($(this).data('value')) {
            case 'fast':
              //
              break
            case 'slow':
              //
              break
            default:
              break
          }
        })
      })

      $fullscreenButton.click(function () {
        const el = $iPlayerContainer.get(0)

        if (el.requestFullScreen) {
          el.requestFullScreen()
        } else if (el.webkitRequestFullScreen) {
          el.webkitRequestFullScreen()
        } else if (el.mozRequestFullScreen) {
          el.mozRequestFullScreen()
        }

        $fullscreenButton.hide()
        $exitFullscreenButton.show()
      })

      $exitFullscreenButton.click(function () {
        if (isFullScreen()) {
          if (document.exitFullscreen) {
            document.exitFullscreen()
          } else if (document.webkitCancelFullScreen) {
            document.webkitCancelFullScreen()
          } else if (document.mozCancelFullScreen) {
            document.mozCancelFullScreen()
          }

          $exitFullscreenButton.hide()
          $fullscreenButton.show()
        }
      })

      function resize () {
        if (!isFullScreen()) {
          $exitFullscreenButton.hide()
          $fullscreenButton.show()
        }
        closeEZoom()
      }

      return {
        play,
        pause,
        resize,
      }
    }

    function initPlayerProgressBar () {
      const $dateButton = $iPlayerProgressBar.find('.iPlayer-date-btn .js-ctrl-btn'),
          $datePicker = $iPlayerProgressBar.find('.iPlayer-date-btn__datepicker'),
          $scaleButtons = $iPlayerProgressBar.find('.iPlayer-scale-btn .js-ctrl-btn')

      $iPlayerProgressBar.show()

      let timer

      const progressBar = createProgressControlBar($iPlayerProgressBar.find('.iPlayer-progress-bar__left'))

      progressBar.emitter.on('play', function (result) {
        clearTimeout(timer)

        timer = setTimeout(function () {
          if (result) {
            setPlaybackTime(result.splitDate, result.stopDate)
          } else {
            iPlayerControlBar.pause()
            player.close()
            _videoOptions.videoURL = null
          }
        }, 500)
      })

      progressBar.initAxisOptions()

      $scaleButtons.eq(0).click(function () {
        progressBar.setZoomLevel('increase')
      })

      $scaleButtons.eq(1).click(function () {
        progressBar.setZoomLevel('decrease')
      })

      function togglePicker () {
        $datePicker.toggle()
      }

      $dateButton.click(function () {
        togglePicker()
      })

      createDatePicker({
        el: $datePicker,
        onSelect (date) {
          togglePicker()
          search(`${date} 00:00:00`, `${date} 23:59:59`, `${date} 00:00:00`)
        }
      })

      return {
        resize: progressBar.resize,
        initAxisOptions: progressBar.initAxisOptions,
        running: progressBar.running
      }
    }

    function setPlaybackTime (startTime, endTime) {
      _startTime = startTime
      _endTime = endTime

      _service.playback(startTime, endTime).then(data => {
        _videoOptions.videoURL = data.entity
        iPlayerControlBar && iPlayerControlBar.play()
      })
    }

    function search (startTime, endTime, startPlayTime) {
      function init (data) {
        startPlayTime = startPlayTime || startTime

        iPlayerProgressBar.initAxisOptions({
          startPlayTime,
          data
        })

        if (data.length) {
          setPlaybackTime(startPlayTime, endTime)
        }
      }

      _service.search(startTime, endTime).then(init)
    }

    const $controls = container.find('.iPlayer-controls')
    let timer = null

    function showControls () {
      clearTimeout(timer)
      $controls.show()
    }

    function hideControls () {
      timer = setTimeout(function () {
      }, 1000 * 6)
      // $controls.hide()
    }

    container.hover(function () {
      showControls()
    }, function () {
      hideControls()
    })

    hideControls()

    function notifyParent () {
      try {
        window.top.postMessage({ windowIndex, id: _videoOptions.id }, '*')
      } catch (e) {}
    }

    function resize () {
      if (iPlayerProgressBar) {
        iPlayerProgressBar.resize()
      }
      iPlayerControlBar.resize()
    }

    function destroy () {
      notifyParent()
      player.destroy()
      $iPlayerContainer.remove()
      options.onDestroy()
    }

    return {
      resize,
      setVideoOptions
    }
  }

  const windowLayouts = []
  let template

  function createRequestService (id) {
    return function () {
      return {
        live () {
          return request(__API__.live, { id })
        },
        playback (startDate, endDate) {
          return request(__API__.playback, { id, startDate, endDate })
        },
        ptzControl (command, stop) {
          return request(__API__.ptzControl, { id, command, stop })
        },
        search (startDate, stopDate) {
          return request(__API__.search, { id, startDate, stopDate })
        }
      }
    }
  }

  function serializeVideoOptions (params) {
    if (!params || !params.id) {
      return null
    }

    return {
      id: params.id,
      title: params.title,
      startDate: null,
      endDate: null,
      showTitle: isDef(params.title),
      showCloseButton: __MULTI__ > 1,
      service: createRequestService(params.id)
    }
  }

  window.initPlayerControls = function initPlayerControls (videoList) {
    if (!videoList || !videoList.length) {
      return
    }

    if (!template) {
      template = $('#iPlayerTemplate').html()
    }

    function render (el, index) {
      const videoOptions = serializeVideoOptions(videoList[index])

      if (!videoOptions) {
        return
      }

      let player = el.player

      if (!player) {
        el.player = createPlayer({
          windowIndex: index,
          container: $(el),
          template,
          videoOptions,
          onDestroy () {
            el.player = null
          }
        })

        el.player.setVideoOptions(videoOptions)
      }
    }

    windowLayouts.forEach(render)
  }

  function createWindowLayouts (root) {
    Array.from({ length: Math.pow(__MULTI__, 2) }).forEach(function (_, index) {
      const el = $(`<div class="iPlayer-layout"></div>`)

      if (__MULTI__ > 1) {
        el.css({
          border: '1px solid #595959'
        })
      }

      el.attr('data-index', index)
      root.append(el)
      windowLayouts.push(el)
    })

    function doLayout () {
      const winWidth = window.innerWidth,
          winHeight = __MOBILE__ ? 320 : window.innerHeight,
          width = parseInt(winWidth / __MULTI__),
          height = parseInt(winHeight / __MULTI__)

      root.css({
        width: `${winWidth}px`,
        height: `${winHeight}px`
      })

      windowLayouts.forEach(function (el) {
        el.css({
          width: `${width}px`,
          height: `${height}px`
        })

        if (el.player) {
          el.player.resize(width, height)
        }
      })
    }

    doLayout()

    $(window).bind('resize', function () {
      doLayout()
    })

    if (__MULTI__ > 1) {
      windowLayouts.forEach(function (el) {
        el.mousedown(function () {
          el.addClass('is-selected').siblings().removeClass('is-selected')
        })
      })
    }

    return windowLayouts
  }

  $(function () {
    const list = []

    if (__MOBILE__) {
      $(document.body).addClass('is-mobile')

      // list.push({
      //   id: null,
      //   title: null,
      // })
    }

    createWindowLayouts($('.iPlayer-root'))
    initPlayerControls(list)
  })
})($, window.Jessibuca)
