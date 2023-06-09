;(function ($, WebVideoCtrl) {
  const topWindow = window.top
  const noop = function () {}

  const isDef = function (val) {
    return val !== null && val !== undefined
  }

  const isFunction = function (val) {
    return typeof val === 'function'
  }

  const toEven = function (val) {
    return val < 10 ? '0' + val : val
  }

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
  function useDatePicker (options) {
    options = options || {}

    let curDate = options.date ? new Date(options.date) : new Date(),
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
      return [].slice.call(arguments).map(value => toEven(value)).join('-')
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
      el.html(`
                <div class="iPlayer-datepicker">
                    <div class="iPlayer-datepicker__header">
                        <div>
                            <span>
                                <svg class="iPlayer-svg-icon" data-btn="prevYear"><use href="#iPlayer-svg-icon__arrow_left_double"></use></svg>
                            </span>
                            <span>
                                <svg class="iPlayer-svg-icon" data-btn="prevMonth"><use href="#iPlayer-svg-icon__arrow_left"></use></svg>
                            </span>
                        </div>
                        <div class="iPlayer-datepicker__view-selected"></div>
                        <div>
                            <span>
                                <svg class="iPlayer-svg-icon" data-btn="nextMonth"><use href="#iPlayer-svg-icon__arrow_right"></use></svg>
                            </span>
                            <span>
                                <svg class="iPlayer-svg-icon" data-btn="nextYear"><use href="#iPlayer-svg-icon__arrow_right_double"></use></svg>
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
                    <div class="iPlayer-datepicker__body"></div>
                </div>
            `)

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

  function usePlayerUtils (options) {
    options = options || {}

    const isDev = !options.isProd
    const isLive = options.live
    const _$szDeviceIdentifyList = new Set()
    let _$windowInfoList = []
    let _$iWndIndex = 0

    function print (message) {
      if (isDev) {
        if (isFunction(message)) {
          message = message()
        }
        console.log(message)
      }
    }

    function getWindowStatus (iWndIndex) {
      if (!isDef(iWndIndex)) {
        iWndIndex = 0
      }
      return WebVideoCtrl.I_GetWindowStatus(iWndIndex)
    }

    function getWindowInfo (iWndIndex) {
      return _$windowInfoList.find(item => item.iWndIndex === iWndIndex)
    }

    return {
      mitt: mitt(),

      /** 检查浏览器是否支持无插件 */
      supportNoPlugin () {
        return WebVideoCtrl.I_SupportNoPlugin()
      },

      /** 窗口分割数 */
      changeWndNum (type) {
        WebVideoCtrl.I_ChangeWndNum(parseInt(Math.ceil(Math.sqrt(type)), 10))
      },

      canHandle () {
        return _$windowInfoList.some(function (item) {
          return item.iWndIndex === _$iWndIndex
        })
      },

      /** 初始化插件参数及插入插件 */
      initPlugin (options = {}) {
        if (!this.supportNoPlugin()) {
          if (+window.WebVideoCtrl.I_CheckPluginInstall() === -1) {
            options.cbUnSupportedNoPlugin('您暂未安装播放插件')
            return
          }
        }

        const that = this

        _$windowInfoList = []
        _$iWndIndex = 0

        WebVideoCtrl.I_InitPlugin(options.szWidth, options.szHeight, {
          iPackageType: 2,
          iWndowType: 1,
          bNoPlugin: true,
          bDebugMode: isDev,
          cbSelWnd (xmlDoc) {
            _$iWndIndex = parseInt($(xmlDoc).find("SelectWnd").eq(0).text(), 10)
            that.mitt.emit('window-selected', { iWndIndex: _$iWndIndex, iWndInfo: getWindowStatus(_$iWndIndex) })
          },
          cbInitPluginComplete () {
            WebVideoCtrl.I_InsertOBJECTPlugin(options.szContainerID)

            setTimeout(function () {
              options.cbInitPluginComplete()
            }, 200)
          }
        })
      },

      initWindowInfo (options, callback) {
        if (!options) {
          return
        }

        _$windowInfoList.push({
          ...options,
          szDeviceIdentify: `${options.szIP}_${options.iPort}`,
          iWndIndex: _$windowInfoList.length,
          iAudioChannels: []
        })

        this.login(_$windowInfoList[_$windowInfoList.length - 1], function () {
          callback && callback()
        })
      },

      /** 登录设备 */
      login ({ szIP, iProtocol, iPort, szUserName, szPassword, szDeviceIdentify }, callback) {
        const iRet = WebVideoCtrl.I_Login(szIP, iProtocol || 1, iPort, szUserName, szPassword, {
          success () {
            _$szDeviceIdentifyList.add(szDeviceIdentify)

            setTimeout(function () {
              callback && callback()
            }, 10);

            print(function () {
              return szDeviceIdentify + ' 登录成功'
            })
          },
          error () {
            print(function () {
              return szDeviceIdentify + ' 登录失败'
            })
          }
        })

        if (-1 === +iRet) {
          callback && callback()
        }

        print(function () {
          if (-1 === +iRet) {
            return szDeviceIdentify + ' 已登录过'
          }
        })
      },

      /** 退出 */
      logout (szDeviceIdentify) {
        const logout = function (szDeviceIdentify) {
          if (!szDeviceIdentify) {
            return
          }

          if (0 === +WebVideoCtrl.I_Logout(szDeviceIdentify)) {
            _$szDeviceIdentifyList.delete(szDeviceIdentify)
          } else {
            print(function () {
              return szDeviceIdentify + ' 退出失败'
            })
          }
        }

        if (szDeviceIdentify) {
          logout(szDeviceIdentify)
        } else {
          Array.from(_$szDeviceIdentifyList).forEach(logout)
        }
      },

      /** 获取通道 */
      getChannelInfo (szDeviceIdentify) {
        function addChannel (type, id, name, bZero) {
          console.log(type, id, name, bZero)
        }

        /** 模拟通道 */
        WebVideoCtrl.I_GetAnalogChannelInfo(szDeviceIdentify, {
          async: false,
          success (xmlDoc) {
            const oChannels = $(xmlDoc).find('VideoInputChannel')

            $.each(oChannels, function (i) {
              let id = $(this).find('id').eq(0).text(),
                name = $(this).find('name').eq(0).text()
              if ('' === name) {
                name = 'Camera ' + (i < 9 ? '0' + (i + 1) : (i + 1))
              }
              addChannel('AnalogChannel', id, name, false)
            })
          },
          error () {
            print(function () {
              return szDeviceIdentify + ' 获取模拟通道失败'
            })
          }
        })

        /** 数字通道 */
        WebVideoCtrl.I_GetDigitalChannelInfo(szDeviceIdentify, {
          async: false,
          success (xmlDoc) {
            const oChannels = $(xmlDoc).find("InputProxyChannelStatus")

            $.each(oChannels, function (i) {
              let id = $(this).find("id").eq(0).text(),
                name = $(this).find("name").eq(0).text(),
                online = $(this).find("online").eq(0).text()
              if ('false' === online) {// 过滤禁用的数字通道
                return true
              }
              if ('' === name) {
                name = "IPCamera " + (i < 9 ? "0" + (i + 1) : (i + 1))
              }
              addChannel('DigitalChannel', id, name, false)
            })
          },
          error () {
            print(function () {
              return szDeviceIdentify + ' 获取数字通道失败'
            })
          }
        })

        /** 零通道 */
        WebVideoCtrl.I_GetZeroChannelInfo(szDeviceIdentify, {
          async: false,
          success (xmlDoc) {
            const oChannels = $(xmlDoc).find("ZeroVideoChannel")

            $.each(oChannels, function (i) {
              let id = $(this).find("id").eq(0).text(),
                name = $(this).find("name").eq(0).text()
              if ('' === name) {
                name = "Zero Channel " + (i < 9 ? "0" + (i + 1) : (i + 1))
              }
              if ('true' === $(this).find("enabled").eq(0).text()) {// 过滤禁用的零通道
                addChannel('ZeroChannel', id, name, true)
              }
            })
          },
          error () {
            print(function () {
              return '获取零通道失败'
            })
          }
        })
      },

      /** 获取端口 */
      getDevicePort (szDeviceIdentify) {
        const deviceInfo = {}
        const oPort = WebVideoCtrl.I_GetDevicePort(szDeviceIdentify)

        if (isDef(oPort)) {
          deviceInfo.devicePort = parseInt(oPort.iDevicePort, 10)
          deviceInfo.rtspPort = parseInt(oPort.iRtspPort, 10)

          print(function () {
            return szDeviceIdentify + ' 获取端口成功！'
          })
        } else {
          print(function () {
            return szDeviceIdentify + ' 获取端口失败！'
          })
        }
      },

      /** 开始预览 */
      _startRealPlay ({ iRtspPort, iStreamType, iChannelID, bZeroChannel, szDeviceIdentify, iWndIndex }, callback) {
        const that = this
        const oWndInfo = getWindowStatus(iWndIndex)
        const startRealPlay = function () {
          WebVideoCtrl.I_StartRealPlay(szDeviceIdentify, {
            iWndIndex,
            iRtspPort,
            iStreamType,
            iChannelID,
            bZeroChannel,
            success () {
              callback && callback()
              that.mitt.emit('startRealPlay', { iWndIndex, status: true })

              print(function () {
                return szDeviceIdentify + ' 开始预览成功'
              })
            },
            error (status) {
              that.mitt.emit('startRealPlay', { iWndIndex, status: false })

              print(function () {
                if (403 === status) {
                  return szDeviceIdentify + ' 设备不支持Websocket取流！'
                }
                return szDeviceIdentify + ' 开始预览失败！'
              })
            }
          })
        }

        /** 已经在播放了，先停止 */
        if (isDef(oWndInfo)) {
          WebVideoCtrl.I_Stop({
            success () {
              startRealPlay()
            }
          })
        } else {
          startRealPlay()
        }
      },

      startRealPlay (callback) {
        const result = _$windowInfoList.find(item => item.iWndIndex === _$iWndIndex)

        if (result) {
          this._startRealPlay(result, callback)
        }
      },

      /** 停止预览 */
      stopRealPlay () {
        this.stop()
      },

      /** 停止 */
      stop (callback) {
        const oWndInfo = getWindowStatus(_$iWndIndex),
          that = this

        if (isDef(oWndInfo)) {
          WebVideoCtrl.I_Stop({
            success () {
              callback && callback()
              that.mitt.emit('stop', { iWndIndex: _$iWndIndex, status: true })

              print(function () {
                return oWndInfo.szDeviceIdentify + ' 停止成功！'
              })
            },
            error () {
              that.mitt.emit('stop', { iWndIndex: _$iWndIndex, status: false })

              print(function () {
                return oWndInfo.szDeviceIdentify + ' 停止失败！'
              })
            }
          });
        }
      },

      /** 暂停 */
      pause () {
        const oWndInfo = getWindowStatus(_$iWndIndex)

        if (isDef(oWndInfo)) {
          WebVideoCtrl.I_Pause({
            iWndIndex: _$iWndIndex,
            success () {
              print(function () {
                return oWndInfo.szDeviceIdentify + ' 暂停成功！'
              })
            },
            error () {
              print(function () {
                return oWndInfo.szDeviceIdentify + ' 暂停失败！'
              })
            }
          });
        }
      },

      /** 恢复 */
      resume () {
        const oWndInfo = getWindowStatus(_$iWndIndex)

        if (isDef(oWndInfo)) {
          WebVideoCtrl.I_Resume({
            iWndIndex: _$iWndIndex,
            success () {
              print(function () {
                return oWndInfo.szDeviceIdentify + ' 恢复成功！'
              })
            },
            error () {
              print(function () {
                return oWndInfo.szDeviceIdentify + ' 恢复失败！'
              })
            }
          });
        }
      },

      /** 开始回放 */
      startPlayback (szStartTime, szEndTime, callback) {
        const result = _$windowInfoList.find(item => item.iWndIndex === _$iWndIndex),
          that = this,
          oWndInfo = getWindowStatus(_$iWndIndex),
          bChecked = false

        if (!result) {
          return
        }

        const { iRtspPort, iStreamType, iChannelID, bZeroChannel, szDeviceIdentify } = result

        if (null == szDeviceIdentify) {
          return
        }

        if (bZeroChannel) {// 零通道不支持回放
          return
        }

        const startPlayback = function () {
          if (bChecked) {// 启用转码回放
            WebVideoCtrl.I_StartPlayback(szDeviceIdentify, {
              iRtspPort: iRtspPort,
              iStreamType: iStreamType,
              iChannelID: iChannelID,
              szStartTime: szStartTime,
              szEndTime: szEndTime,
              oTransCodeParam: {
                TransFrameRate: "14",// 0：全帧率，5：1，6：2，7：4，8：6，9：8，10：10，11：12，12：16，14：15，15：18，13：20，16：22
                TransResolution: "1",// 255：Auto，3：4CIF，2：QCIF，1：CIF
                TransBitrate: "19"// 2：32K，3：48K，4：64K，5：80K，6：96K，7：128K，8：160K，9：192K，10：224K，11：256K，12：320K，13：384K，14：448K，15：512K，16：640K，17：768K，18：896K，19：1024K，20：1280K，21：1536K，22：1792K，23：2048K，24：3072K，25：4096K，26：8192K
              },
              success () {
                callback && callback()
                that.mitt.emit('startPlayback', { iWndIndex: _$iWndIndex, status: true })

                print(function () {
                  return szDeviceIdentify + ' 开始回放成功！'
                })
              },
              error (status, xmlDoc) {
                that.mitt.emit('startPlayback', { iWndIndex: _$iWndIndex, status: false })

                print(function () {
                  if (403 === status) {
                    return szDeviceIdentify + ' 设备不支持Websocket取流！'
                  } else {
                    return szDeviceIdentify + ' 开始回放失败！'
                  }
                })
              }
            })
          } else {
            WebVideoCtrl.I_StartPlayback(szDeviceIdentify, {
              iRtspPort: iRtspPort,
              iStreamType: iStreamType,
              iChannelID: iChannelID,
              szStartTime: szStartTime,
              szEndTime: szEndTime,
              success () {
                callback && callback()
                that.mitt.emit('startPlayback', { iWndIndex: _$iWndIndex, status: true })

                print(function () {
                  return szDeviceIdentify + ' 开始回放成功！'
                })
              },
              error (status, xmlDoc) {
                that.mitt.emit('startPlayback', { iWndIndex: _$iWndIndex, status: false })

                print(function () {
                  if (403 === status) {
                    return szDeviceIdentify + ' 设备不支持Websocket取流！'
                  } else {
                    return szDeviceIdentify + ' 开始回放失败！'
                  }
                })
              }
            });
          }
        }

        if (isDef(oWndInfo)) {
          WebVideoCtrl.I_Stop({
            success () {
              startPlayback()
            }
          })
        } else {
          startPlayback()
        }
      },

      /** 停止回放 */
      stopPlayback (callback) {
        this.stop(callback)
      },

      /** 打开声音 */
      openSound () {
        const oWndInfo = getWindowStatus(_$iWndIndex)

        if (isDef(oWndInfo)) {
          const allWndInfo = WebVideoCtrl.I_GetWindowStatus()

          for (let i = 0, iLen = allWndInfo.length; i < iLen; i++) {
            const oWndInfo = allWndInfo[i]

            if (oWndInfo.bSound) {
              WebVideoCtrl.I_CloseSound(oWndInfo.iIndex)
              break
            }
          }

          const iRet = WebVideoCtrl.I_OpenSound(_$iWndIndex)

          print(function () {
            if (0 === +iRet) {
              return oWndInfo.szDeviceIdentify + ' 打开声音成功！'
            } else {
              return oWndInfo.szDeviceIdentify + ' 打开声音失败！'
            }
          })
        }
      },

      /** 关闭声音 */
      closeSound () {
        const oWndInfo = getWindowStatus(_$iWndIndex)

        if (isDef(oWndInfo)) {
          const iRet = WebVideoCtrl.I_CloseSound(_$iWndIndex)

          print(function () {
            if (0 === +iRet) {
              return oWndInfo.szDeviceIdentify + ' 关闭声音成功！'
            } else {
              return oWndInfo.szDeviceIdentify + ' 关闭声音失败！'
            }
          })
        }
      },

      /** 设置音量 */
      setVolume (iVolume) {
        const oWndInfo = getWindowStatus(_$iWndIndex)

        if (isDef(oWndInfo)) {
          if (iVolume > 0) {
            if (!oWndInfo.bSound) {
              this.openSound()
            }
          } else {
            if (oWndInfo.bSound) {
              this.closeSound()
            }
          }

          const iRet = WebVideoCtrl.I_SetVolume(iVolume, _$iWndIndex)

          print(function () {
            if (0 === +iRet) {
              return oWndInfo.szDeviceIdentify + '音量设置成功！'
            } else {
              return oWndInfo.szDeviceIdentify + '音量设置失败！'
            }
          })
        }
      },

      /** 抓图 */
      capturePic () {
        const oWndInfo = getWindowStatus(_$iWndIndex)

        if (isDef(oWndInfo)) {
          const xmlDoc = WebVideoCtrl.I_GetLocalCfg()
          let szCaptureFileFormat = '0'

          if (xmlDoc != null) {
            szCaptureFileFormat = $(xmlDoc).find('CaptureFileFormat').eq(0).text()
          }

          const szPicName = oWndInfo.szDeviceIdentify + '_' + oWndInfo.iChannelID + '_' + Date.now()

          WebVideoCtrl.I2_CapturePic(szPicName + ('0' === szCaptureFileFormat ? '.jpg': '.bmp'), {
            iWndIndex: _$iWndIndex,
            bDateDir: true
          }).then(function (){
            print(function () {
              return oWndInfo.szDeviceIdentify + ' 抓图成功！'
            })
          }, function (){
            print(function () {
              return oWndInfo.szDeviceIdentify + ' 抓图失败！'
            })
          })
        }
      },

      /** 抓图上传 */
      capturePicData () {
        const oWndInfo = getWindowStatus(_$iWndIndex)

        if (isDef(oWndInfo)) {
          WebVideoCtrl.I2_CapturePicData().then(function (){
            print(function () {
              return oWndInfo.szDeviceIdentify + ' 抓图上传成功！'
            })
          }, function (){
            print(function () {
              return oWndInfo.szDeviceIdentify + ' 抓图失败！'
            })
          })
        }
      },

      /** 开始录像 */
      startRecord (callback) {
        const that = this
        const oWndInfo = getWindowStatus(_$iWndIndex)

        if (isDef(oWndInfo)) {
          const szChannelID = oWndInfo.iChannelID,
            szFileName = oWndInfo.szDeviceIdentify + '_' + szChannelID + '_' + Date.now()

          if (oWndInfo.bRecord) {
            return
          }

          WebVideoCtrl.I_StartRecord(szFileName, {
            iWndIndex: _$iWndIndex,
            bDateDir: false,
            success () {
              callback && callback()

              that.mitt.emit('startRecord', { iWndIndex: _$iWndIndex, status: true })

              print(function () {
                return oWndInfo.szDeviceIdentify + ' 开始录像成功！'
              })
            },
            error () {
              that.mitt.emit('startRecord', { iWndIndex: _$iWndIndex, status: false })

              print(function () {
                return oWndInfo.szDeviceIdentify + ' 开始录像失败！'
              })
            }
          })
        }
      },

      /** 停止录像 */
      stopRecord (callback) {
        const that = this
        const oWndInfo = getWindowStatus(_$iWndIndex)

        if (isDef(oWndInfo) && oWndInfo.bRecord) {
          WebVideoCtrl.I_StopRecord({
            iWndIndex: _$iWndIndex,
            success () {
              callback && callback()

              that.mitt.emit('stopRecord', { iWndIndex: _$iWndIndex, status: true })

              print(function () {
                return oWndInfo.szDeviceIdentify + ' 停止录像成功！'
              })
            },
            error () {
              that.mitt.emit('stopRecord', { iWndIndex: _$iWndIndex, status: false })

              print(function () {
                return oWndInfo.szDeviceIdentify + ' 停止录像失败！'
              })
            }
          })
        }
      },

      /** 获取对讲通道 */
      getAudioInfo (callback) {
        const windowInfo = getWindowInfo(_$iWndIndex)

        if (!isDef(windowInfo)) {
          return
        }

        WebVideoCtrl.I_GetAudioInfo(windowInfo.szDeviceIdentify, {
          success (xmlDoc) {
            var oAudioChannels = $(xmlDoc).find("TwoWayAudioChannel")

            windowInfo.iAudioChannels = []

            $.each(oAudioChannels, function () {
              windowInfo.iAudioChannels.push(+$(this).find('id').eq(0).text())
            })

            callback && callback(windowInfo.iAudioChannels)

            print(function () {
              return windowInfo.szDeviceIdentify + ' 获取对讲通道成功！'
            })
          },
          error (status, xmlDoc) {
            print(function () {
              return windowInfo.szDeviceIdentify + ' 获取对讲通道失败！' + ' status: ' + status + ' xmlDoc: ' + xmlDoc
            })
          }
        })
      },

      /** 开始对讲 */
      startVoiceTalk (callback) {
        const windowInfo = getWindowInfo(_$iWndIndex)
        const oWndInfo = getWindowStatus(_$iWndIndex)

        if (isDef(oWndInfo)) {
          if (windowInfo.iAudioChannels.length) {
            startVoiceTalk(windowInfo.iAudioChannels[0])
          } else {
            this.getAudioInfo(function (iAudioChannels) {
              startVoiceTalk(iAudioChannels[0])
            })
          }

          function startVoiceTalk (iAudioChannel) {
            windowInfo.iAudioChannel = iAudioChannel

            if (isNaN(iAudioChannel)) {
              alert('请选择对讲通道！')
              return
            }

            const iRet = WebVideoCtrl.I_StartVoiceTalk(oWndInfo.szDeviceIdentify, iAudioChannel)

            if (0 === +iRet) {
              callback && callback()
            }

            print(function () {
              if (0 === +iRet) {
                return oWndInfo.szDeviceIdentify + ` 开始对讲成功！（对讲通道：${iAudioChannel}）`
              } else {
                return oWndInfo.szDeviceIdentify + ` 开始对讲失败！（对讲通道：${iAudioChannel}）`
              }
            })
          }
        }
      },

      /** 停止对讲 */
      stopVoiceTalk (callback) {
        const iRet = WebVideoCtrl.I_StopVoiceTalk()

        if (0 === +iRet) {
          callback && callback()
        }

        print(function () {
          const oWndInfo = getWindowStatus(_$iWndIndex)
          const windowInfo = getWindowInfo(_$iWndIndex)

          if (isDef(oWndInfo)) {
            if (0 === +iRet) {
              return oWndInfo.szDeviceIdentify + ` 停止对讲成功！（对讲通道：${windowInfo.iAudioChannel}）`
            }
            return oWndInfo.szDeviceIdentify + ` 停止对讲失败！（对讲通道：${windowInfo.iAudioChannel}）`
          }
        })
      },

      /** 全屏 */
      fullScreen () {
        if (topWindow && topWindow.iPlayerCtrl && window.URL_PARAMS) {
          topWindow.iPlayerCtrl.fullScreen(window.URL_PARAMS.iframeId).then(function () {
            WebVideoCtrl.I_FullScreen()
          })
        } else {
          WebVideoCtrl.I_FullScreen()
        }
      },

      /** 录像搜索 */
      recordSearch (szStartTime, szEndTime, callback) {
        const oWndInfo = getWindowStatus(_$iWndIndex),
          windowInfo = getWindowInfo(_$iWndIndex),
          szDeviceIdentify = windowInfo.szDeviceIdentify,
          iChannelID = windowInfo.iChannelID,
          bZeroChannel = windowInfo.bZeroChannel,
          iStreamType = windowInfo.iStreamType
        let iSearchTimes = 0

        if (null == szDeviceIdentify) {
          return
        }

        if (bZeroChannel) {
          return
        }

        const recordItems = []
        const putItem = (i, szFileName, szStartTime, szEndTime) => {
          recordItems.push({
            no: iSearchTimes * 40 + (i + 1),
            szFileName,
            szStartTime: (szStartTime.replace("T", " ")).replace("Z", ""),
            szEndTime: (szEndTime.replace("T", " ")).replace("Z", "")
          })
        }
        const serializeItems = xmlDoc => {
          const iLength = $(xmlDoc).find("searchMatchItem").length

          for (let i = 0; i < iLength; i++) {
            const szPlaybackURI = $(xmlDoc).find("playbackURI").eq(i).text()

            if (szPlaybackURI.indexOf("name=") < 0) {
              break
            }

            putItem(i, szPlaybackURI.substring(szPlaybackURI.indexOf("name=") + 5, szPlaybackURI.indexOf("&size=")), $(xmlDoc).find("startTime").eq(i).text(), $(xmlDoc).find("endTime").eq(i).text())
          }
        }

        recordSearch()

        function recordSearch () {
          WebVideoCtrl.I_RecordSearch(szDeviceIdentify, iChannelID, szStartTime, szEndTime, {
            iStreamType: iStreamType,
            iSearchPos: iSearchTimes * 40,
            success (xmlDoc) {
              if ('MORE' === $(xmlDoc).find('responseStatusStrg').eq(0).text()) {
                serializeItems(xmlDoc)

                iSearchTimes++

                /** 继续搜索 */
                recordSearch()
              } else if ("OK" === $(xmlDoc).find("responseStatusStrg").eq(0).text()) {
                serializeItems(xmlDoc)

                callback && callback(recordItems)

                print(function () {
                  return szDeviceIdentify + ' 搜索录像文件成功！'
                })
              } else if("NO MATCHES" === $(xmlDoc).find("responseStatusStrg").eq(0).text()) {
                callback && callback(recordItems)

                setTimeout(function () {
                  print(function () {
                    return szDeviceIdentify + ' 没有录像文件！'
                  })
                }, 50)
              }
            },
            error () {
              print(function () {
                return szDeviceIdentify + ' 搜索录像文件失败！'
              })
            }
          })
        }
      },

      /** 慢放 */
      playSlow () {
        const oWndInfo = getWindowStatus(_$iWndIndex)

        if (isDef(oWndInfo)) {
          WebVideoCtrl.I_PlaySlow({
            iWndIndex: _$iWndIndex,
            success () {
              print(function () {
                return oWndInfo.szDeviceIdentify + ' 慢放成功！'
              })
            },
            error () {
              print(function () {
                return oWndInfo.szDeviceIdentify + ' 慢放失败！'
              })
            }
          })
        }
      },

      /** 快放 */
      playFast () {
        const oWndInfo = getWindowStatus(_$iWndIndex)

        if (isDef(oWndInfo)) {
          WebVideoCtrl.I_PlayFast({
            iWndIndex: _$iWndIndex,
            success () {
              print(function () {
                return oWndInfo.szDeviceIdentify + ' 快放成功！'
              })
            },
            error () {
              print(function () {
                return oWndInfo.szDeviceIdentify + ' 快放失败！'
              })
            }
          })
        }
      },

      /** 启用电子放大 */
      enableEZoom (callback) {
        const oWndInfo = getWindowStatus(_$iWndIndex)

        if (isDef(oWndInfo) && !oWndInfo.bEZoom) {
          const iRet = WebVideoCtrl.I_EnableEZoom(_$iWndIndex)

          if (0 === +iRet) {
            callback && callback()
          }

          print(function () {
            if (0 === +iRet) {
              return oWndInfo.szDeviceIdentify + ' ' + '启用电子放大成功！'
            }
            return oWndInfo.szDeviceIdentify + ' ' + '启用电子放大失败！'
          })
        }
      },

      /** 禁用电子放大 */
      disableEZoom (callback) {
        const oWndInfo = getWindowStatus(_$iWndIndex)

        if (isDef(oWndInfo) && oWndInfo.bEZoom) {
          const iRet = WebVideoCtrl.I_DisableEZoom(_$iWndIndex)

          if (0 === +iRet) {
            callback && callback()
          }

          print(function () {
            if (0 === +iRet) {
              return oWndInfo.szDeviceIdentify + ' ' + '禁用电子放大成功！'
            }
            return oWndInfo.szDeviceIdentify + ' ' + '禁用电子放大失败！'
          })
        }
      },

      /** PTZ控制 */
      startPTZControl (iPTZIndex) {
        let oWndInfo = getWindowStatus(_$iWndIndex),
          windowInfo = getWindowInfo(_$iWndIndex),
          iPTZSpeed = 4

        if (windowInfo.bZeroChannel) {
          return
        }

        if (isDef(oWndInfo)) {
          if (9 === iPTZIndex && windowInfo.bPTZAuto) {
            iPTZSpeed = 0
          } else {
            /** 点击其他方向，自动肯定会被关闭 */
            windowInfo.bPTZAuto = false
          }

          WebVideoCtrl.I_PTZControl(iPTZIndex, false, {
            iWndIndex: _$iWndIndex,
            iPTZSpeed,
            success () {
              if (9 === iPTZIndex) {
                windowInfo.bPTZAuto = !windowInfo.bPTZAuto
              }

              print(function () {
                if (9 === iPTZIndex && windowInfo.bPTZAuto) {
                  return oWndInfo.szDeviceIdentify + ' 停止云台成功！'
                } else {
                  return oWndInfo.szDeviceIdentify + ' 开启云台成功！'
                }
              })
            },
            error () {
              print(function () {
                return oWndInfo.szDeviceIdentify + ' 开启云台失败！'
              })
            }
          });
        }
      },

      stopPTZControl () {
        const oWndInfo = getWindowStatus(_$iWndIndex)

        if (isDef(oWndInfo)) {
          WebVideoCtrl.I_PTZControl(1, true, {
            iWndIndex: _$iWndIndex,
            success () {
              print(function () {
                return oWndInfo.szDeviceIdentify + ' 停止云台成功！'
              })
            },
            error () {
              print(function () {
                return oWndInfo.szDeviceIdentify + ' 停止云台失败！'
              })
            }
          })
        }
      },

      /** 获取 OSD 时间 */
      getOSDTime (success, error) {
        const oWndInfo = WebVideoCtrl.I_GetWindowStatus(_$iWndIndex)

        if (isDef(oWndInfo)) {
          WebVideoCtrl.I_GetOSDTime({
            iWndIndex: _$iWndIndex,
            success (szOSDTime) {
              success && success(szOSDTime)

              print(function () {
                return oWndInfo.szDeviceIdentify + ' 获取OSD时间成功！'
              })
            },
            error () {
              error && error()

              print(function () {
                return oWndInfo.szDeviceIdentify + ' 获取OSD时间失败！'
              })
            }
          })
        }
      }
    }
  }

  function parseDate (value) {
    return Date.parse(new Date(value.replace(/-/g, '/')))
  }

  function usePlayerControl (iPlayerUtils, { container, template, isLive, videoOptions }) {
    const $iPlayerControl = $(template),
      $ptzButton = getPlayerButton('PTZ'),
      $PTZBox = $iPlayerControl.find('.iPlayer-ctrl-ptz-wrapper'),
      $ptzControlButtons = $iPlayerControl.find('.iPlayer-ctrl-ptz-wrapper .js-ctrl-btn'),
      $talkButton = getPlayerButton('talk'),
      $playButton = getPlayerButton('play'),
      $pauseButton = getPlayerButton('pause'),
      $soundButton = getPlayerButton('sound'),
      $muteButton = getPlayerButton('mute'),
      $EZoomButton = getPlayerButton('EZoom'),
      $captureButton = getPlayerButton('capture'),
      $fullscreenButton = getPlayerButton('fullscreen'),
      $exitFullscreenButton = getPlayerButton('exitFullscreen'),
      $startRecordButton = getPlayerButton('startRecord'),
      $recordLayer = $iPlayerControl.find('.iPlayer-ctrl-btn__layer__record'),
      $playSpeedButton = getPlayerButton('playSpeed'),
      $playSpeedLayer = $playSpeedButton.parent().find('.iPlayer-ctrl-btn__layer'),
      $recordTime = $iPlayerControl.find('.iPlayer-ctrl-btn__record__duration'),
      $volumeBar = $iPlayerControl.find('.iPlayer-ctrl__volume__bar'),
      $volumeLevel = $iPlayerControl.find('.iPlayer-ctrl__volume__level'),
      $volumeText = $iPlayerControl.find('.iPlayer-ctrl__volume__text'),
      $volumeThumb = $iPlayerControl.find('.iPlayer-ctrl__volume__thumb'),
      $volumeButton = $iPlayerControl.find('.iPlayer-ctrl-btn__volume'),
      $volumeLayer = $iPlayerControl.find('.iPlayer-ctrl-btn__layer__volume')

    container.append($iPlayerControl)

    let szStartTime,
      szEndTime,
      getPlayBackRealTime = noop,
      recordTime = '00:00',
      recordOSDTime = null,
      oldSound = 35,
      sound = 35

    if (isLive) {
      $playSpeedButton.parent().hide()
    } else {
      $ptzButton.parent().hide()
      $talkButton.parent().hide()
    }

    function setPlayBackTime (startTime, endTime, play) {
      szStartTime = startTime
      szEndTime = endTime

      if (play) {
        playVideo(true)
      }
    }

    function getPlayerButton (action) {
      return $iPlayerControl.find(`.js-ctrl-btn[data-action="${action}"]`)
    }

    function doPlayerMethod () {
      const args = [].slice.call(arguments)
      const fn = args.shift()

      isFunction(iPlayerUtils[fn]) && iPlayerUtils[fn].apply(iPlayerUtils, args)
    }

    function updateRecordTime (time) {
      $recordTime.html(time)
    }

    /** 播放 */
    function playVideo (isExec) {
      function fn () {
        $playButton.hide()
        $pauseButton.show()
      }

      if (isExec) {
        if (isLive) {
          doPlayerMethod('startRealPlay', fn)
        } else {
          doPlayerMethod('startPlayback', szStartTime, szEndTime, fn)
        }
      } else {
        fn()
      }
    }

    /** 暂停 */
    function stopVideo (isExec) {
      function fn () {
        $pauseButton.hide()
        $playButton.show()
      }

      if (isExec) {
        doPlayerMethod('stop', fn)
      } else {
        fn()
      }
    }

    /** 电子放大 */
    function openEZoom (isExec) {
      function fn () {
        $EZoomButton.addClass('is-active')
      }

      if (isExec) {
        doPlayerMethod('enableEZoom', fn)
      } else {
        fn()
      }
    }

    /** 关闭电子放大 */
    function closeEZoom (isExec) {
      function fn () {
        $EZoomButton.removeClass('is-active')
      }

      if (isExec) {
        doPlayerMethod('disableEZoom', fn)
      } else {
        fn()
      }
    }

    /** 开始录制 */
    function openRecord () {
      $startRecordButton.addClass('is-active')
      $recordLayer.show()
    }

    /** 结束录制 */
    function closeRecord () {
      $startRecordButton.removeClass('is-active')
      $recordLayer.hide()
    }

    $playButton.click(function () {
      if (iPlayerUtils.canHandle()) {
        playVideo(true)
      }
    })

    $pauseButton.click(function () {
      if (iPlayerUtils.canHandle()) {
        stopVideo(true)
      }
    })

    function getOSDTime () {
      let shouldStop = false, timer, startTime
      const run = function (callback) {
        if (shouldStop) {
          clear()
          return
        }

        timer = setTimeout(function () {
          doPlayerMethod('getOSDTime', function (value) {
            let seconds = 0

            if (startTime) {
              seconds = (parseDate(value) - startTime) / 1000
            } else {
              startTime = parseDate(value)
            }

            callback(seconds, startTime, value)
            getPlayBackRealTime(value)
            run(callback)
          })
        }, 950)
      }

      function clear () {
        clearTimeout(timer)
      }

      return {
        run (callback = noop) {
          shouldStop = false
          clear()
          run(callback)
        },
        stop () {
          shouldStop = true
          clear()
        }
      }
    }

    function setVolume (value) {
      const val = Math.max(Math.min(parseInt(value / 70 * 100), 100), 0)

      if (val > 0) {
        $muteButton.hide()
        $soundButton.show()
      } else {
        $muteButton.show()
        $soundButton.hide()
      }

      $volumeText.text(val)
      $volumeBar.css({ height: val + '%' })
      $volumeThumb.css({ transform: 'translateY(-' + (val / 100 * 70) + 'px)' })
      doPlayerMethod('setVolume', val)
      sound = val
    }

    function openPTZControl () {
      $PTZBox.css({
        transform: `translate(${(container.width() - 132) - $PTZBox.width()}px, ${-(container.height() - $PTZBox.height()) / 2}px)`
      })

      $PTZBox.fadeIn()
      $ptzButton.addClass('is-active')
    }

    function closePTZControl () {
      $PTZBox.fadeOut()
      $ptzButton.removeClass('is-active')
    }

    /** 开启对讲 */
    function openTalk (isExec) {
      function fn () {
        $talkButton.addClass('is-active')
      }

      if (isExec) {
        doPlayerMethod('startVoiceTalk', fn)
      } else {
        fn()
      }
    }

    /** 关闭对讲 */
    function closeTalk (isExec) {
      function fn () {
        $talkButton.removeClass('is-active')
      }

      if (isExec) {
        doPlayerMethod('stopVoiceTalk', fn)
      } else {
        fn()
      }
    }

    iPlayerUtils.mitt.on('startRealPlay', function ({ status }) {
      status && playVideo()
    })

    let OSDTime = null

    iPlayerUtils.mitt.on('startPlayback', function ({ status }) {
      if (status) {
        playVideo()
        OSDTime = getOSDTime()
        OSDTime.run()
      }
    })

    iPlayerUtils.mitt.on('stop', function ({ status }) {
      if (status) {
        stopVideo()
        if (OSDTime) {
          OSDTime.stop()
          OSDTime = null
        }
      }
    })

    function dragVolume () {
      let isMousedown,
        bottom,
        timer

      function closeVolumeLayer () {
        clearTimeout(timer)
        timer = setTimeout(function () {
          $volumeLayer.hide()
        }, 300)
      }

      function mousedown (evt) {
        const rect = $volumeLevel.get(0).getBoundingClientRect()

        isMousedown = true
        bottom = rect.bottom

        setVolume(bottom - evt.clientY)
        container.bind({ mousemove, mouseup })
        evt.preventDefault()
      }

      function mousemove (evt) {
        evt.preventDefault()
        setVolume(bottom - evt.clientY)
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

    dragVolume()

    $talkButton.bind('click', function () {
      if (!iPlayerUtils.canHandle()) {
        return
      }

      if ($talkButton.hasClass('is-active')) {
        closeTalk(true)
      } else {
        openTalk(true)
      }
    })

    $ptzButton.click(function () {
      if (!iPlayerUtils.canHandle()) {
        return
      }

      if ($ptzButton.hasClass('is-active')) {
        closePTZControl()
      } else {
        openPTZControl()
      }
    })

    $EZoomButton.click(function () {
      if (!iPlayerUtils.canHandle()) {
        return
      }

      if ($(this).hasClass('is-active')) {
        closeEZoom(true)
      } else {
        openEZoom(true)
      }
    })

    $captureButton.click(function () {
      if (!iPlayerUtils.canHandle()) {
        return
      }

      doPlayerMethod('capturePic')
    })

    $startRecordButton.click(function () {
      if (!iPlayerUtils.canHandle()) {
        return
      }

      if ($startRecordButton.hasClass('is-active')) {
        doPlayerMethod('stopRecord', function () {
          closeRecord()

          if (recordOSDTime) {
            recordOSDTime.stop()
            recordOSDTime = null
          }
        })
      } else {
        doPlayerMethod('startRecord', function () {
          openRecord()
          updateRecordTime('00:00')
          recordTime = '00:00'
          recordOSDTime = getOSDTime()
          recordOSDTime.run(function (seconds) {
            recordTime = `${toEven(Math.floor(seconds / 60))}:${toEven(seconds % 60)}`
            updateRecordTime(recordTime)
          })
        })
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
        if (!iPlayerUtils.canHandle()) {
          return
        }

        switch ($(this).data('value')) {
          case 'fast':
            doPlayerMethod('playFast')
            break
          case 'slow':
            doPlayerMethod('playSlow')
            break
          default:
            break
        }
      })
    })

    $.each($ptzControlButtons, function () {
      const that = $(this)
      const value = +that.data('value')

      if (that.data('direction') === 'auto') {
        that.bind('click', function () {
          doPlayerMethod('startPTZControl', value)
        })
      } else {
        that.bind({
          mousedown () {
            doPlayerMethod('startPTZControl', value)
          },
          mouseup () {
            doPlayerMethod('stopPTZControl', value)
          }
        })
      }
    })

    function requestFullScreen (isExec) {
      $fullscreenButton.hide()
      $exitFullscreenButton.show()
      isExec && doPlayerMethod('fullScreen', true)
    }

    function exitFullscreen (isExec) {
      $exitFullscreenButton.hide()
      $fullscreenButton.show()
      isExec && doPlayerMethod('fullScreen', false)
    }

    $fullscreenButton.click(function () {
      requestFullScreen(true)
    })

    $exitFullscreenButton.click(function () {
      exitFullscreen(true)
    })

    function bookPlayBackRealTime (fn) {
      getPlayBackRealTime = fn || noop
    }

    function renderTimelineControl () {
      const $iPlayerScheduler = $iPlayerControl.find('.iPlayer-scheduler'),
        $dateButton = $iPlayerScheduler.find('.iPlayer-date-btn .js-ctrl-btn'),
        $datePicker = $iPlayerScheduler.find('.iPlayer-date-btn__datepicker'),
        $iPlayerTimeline = $iPlayerScheduler.find('.iPlayer-timeline'),
        $splitLine = $iPlayerTimeline.find('.iPlayer-timeline__split-line'),
        $svg = $iPlayerTimeline.find('svg'),
        $iPlayerStaticTick = $svg.eq(0),
        $iPlayerRealTick = $svg.eq(1),
        $iPlayerTimeTick = $svg.eq(2),
        $tickBox = $iPlayerTimeTick.parent()

      $iPlayerScheduler.parent().show()

      let interval = 15,
        playBackList = [],
        perMinuteWidth,
        axisTimeStart,
        axisTimeMiddle,
        axisTimeEnd,
        width = $iPlayerTimeline.width()

      const setAxisTime = date => {
        const day = 24 * 60 * 60 * 1000
        let milliseconds

        if (date) {
          milliseconds = new Date(`${date.replace('-', '/')} 00:00:00`).getTime()
        } else {
          const _d = new Date()
          milliseconds = new Date(_d.getFullYear(), _d.getMonth(), _d.getDate(), 0, 0, 0).getTime()
        }

        axisTimeMiddle = milliseconds
        axisTimeStart = new Date(milliseconds - day).getTime()
        axisTimeEnd = new Date(milliseconds + day).getTime()

        return { axisTimeMiddle, axisTimeStart, axisTimeEnd }
      }

      function calcDistanceFromAxisStart (value) {
        return (new Date(value).getTime() - axisTimeStart) / (1000 * 60) * perMinuteWidth
      }

      function alignSplitInterval (value) {
        return Math.floor(value / interval) * interval
      }

      setAxisTime()

      function togglePicker () {
        $datePicker.toggle()
      }

      $dateButton.click(function () {
        togglePicker()
      })

      function serializePlayBackList (data) {
        playBackList = data.slice().map(function (item) {
          item.left = calcDistanceFromAxisStart(item.szStartTime)
          item.right = calcDistanceFromAxisStart(item.szEndTime)

          return item
        })

        renderPlayBackRealTick(playBackList)

        if (playBackList.length) {
          setPlayBackTime(playBackList[0].szStartTime, playBackList[0].szEndTime, true)
        }
      }

      useDatePicker({
        el: $datePicker,
        onSelect (date) {
          setAxisTime(date)
          togglePicker()
          iPlayerUtils.recordSearch(`${date} 00:00:00`, `${date} 23:59:59`, function (data) {
            serializePlayBackList(data)
          })
        }
      })

      function renderFixedAxisLine () {
        const length = Math.floor(width / interval)
        let path = ''

        for (let i = 0; i < length; i++) {
          path += `M${i * interval}, 3 L${i * interval}, 10`
        }

        $iPlayerStaticTick.attr({
          width,
          height: 50
        }).html(`<path d="${path}" stroke-width="1" stroke="#e1e6eb" fill="none"></path>`)

        const splitLinePos = alignSplitInterval(width / 2) - 1
        $splitLine.css({ left: `${splitLinePos}px` })
      }

      function renderTimeAxisLine () {
        const timeTick = 10
        const length = 24 * (60 / timeTick) * 3
        const gutter = interval * 10
        const totalWidth = length * gutter
        let path = ''
        let text = ''

        perMinuteWidth = totalWidth / (24 * 60 * 3)

        for (let i = 0; i < length; i++) {
          const hours = toEven(Math.floor(i * timeTick / 60) % 24)
          const minutes = toEven(i * timeTick % 60)

          path += `M${i * gutter}, 3 L${i * gutter}, 20`
          text += `<text x="${i * gutter}" y="35">${hours}:${minutes}</text>`
        }

        $iPlayerRealTick.attr({
          width: totalWidth,
          height: 50
        })

        $iPlayerTimeTick.attr({
          width: totalWidth,
          height: 50
        }).html(`<path d="${path}" stroke-width="1" stroke="#e1e6eb" fill="none"></path><g font-size="12" fill="rgb(255, 255, 255)" style="text-anchor: middle">${text}</g>`)

        let translateX = 0,
          oldTranslateX = 0,
          startX

        const translate = function (value) {
          if (value > 0) {
            value = 0
          } else if (value < width - totalWidth) {
            value = width - totalWidth
          }

          translateX = value
          $tickBox.css({ transform: `translateX(${alignSplitInterval(translateX)}px)` })
        }

        translate(-totalWidth / 3)

        bookPlayBackRealTime(function (value) {
          $tickBox.css({ transform: `translateX(${translateX += (-1)}px)` })
        })

        const mousemove = function (evt) {
          translate(evt.clientX - startX)
          evt.preventDefault()
        }

        const mouseup = function () {
          const splitLinePos = alignSplitInterval(width / 2) - 1
          const distance = Math.abs(translateX) + splitLinePos

          startX = 0
          $iPlayerTimeline.unbind({ mousemove, mouseup })

          if (oldTranslateX === translateX) {
            return
          }

          playBackList.forEach(item => {
            if (item.left < distance && item.right > distance) {
              setPlayBackTime(item.szStartTime, item.szEndTime, true)
              console.log(item)
            }
          })
        }

        $iPlayerTimeline.mousedown(function (evt) {
          oldTranslateX = translateX
          startX = evt.clientX - translateX
          $iPlayerTimeline.bind({ mousemove, mouseup })
          evt.preventDefault()
        })

        return { perMinuteWidth }
      }

      playBackList = [
        {
          "no": 1,
          "szFileName": "04000007440000000",
          "szStartTime": "2023-06-02 23:37:56",
          "szEndTime": "2023-06-03 00:23:29"
        },
        {
          "no": 2,
          "szFileName": "04000007442000000",
          "szStartTime": "2023-06-03 00:23:19",
          "szEndTime": "2023-06-03 01:08:48"
        },
        {
          "no": 3,
          "szFileName": "04000007444000000",
          "szStartTime": "2023-06-03 01:08:48",
          "szEndTime": "2023-06-03 01:55:32"
        },
        {
          "no": 4,
          "szFileName": "04000007449000000",
          "szStartTime": "2023-06-03 01:55:32",
          "szEndTime": "2023-06-03 02:44:26"
        },
        {
          "no": 5,
          "szFileName": "04000000030000000",
          "szStartTime": "2023-06-03 02:44:26",
          "szEndTime": "2023-06-03 04:16:11"
        },
        {
          "no": 6,
          "szFileName": "04000000035000000",
          "szStartTime": "2023-06-03 04:16:11",
          "szEndTime": "2023-06-03 05:46:52"
        },
        {
          "no": 7,
          "szFileName": "04000000039000000",
          "szStartTime": "2023-06-03 05:46:52",
          "szEndTime": "2023-06-03 07:04:04"
        },
        {
          "no": 8,
          "szFileName": "04000000044000000",
          "szStartTime": "2023-06-03 07:04:04",
          "szEndTime": "2023-06-03 08:00:03"
        },
        {
          "no": 9,
          "szFileName": "04000000048000000",
          "szStartTime": "2023-06-03 08:00:03",
          "szEndTime": "2023-06-03 08:50:39"
        },
        {
          "no": 10,
          "szFileName": "04000000050000000",
          "szStartTime": "2023-06-03 08:50:39",
          "szEndTime": "2023-06-03 09:41:04"
        },
        {
          "no": 11,
          "szFileName": "04000000056000000",
          "szStartTime": "2023-06-03 09:41:04",
          "szEndTime": "2023-06-03 10:25:18"
        }
      ]

      function renderPlayBackRealTick (data) {
        let str = ''

        for (let i = 0; i < data.length; i++) {
          str += `<rect x="${data[i].left}" y="0" width="${Math.abs(data[i].right - data[i].left)}" height="60" fill="rgba(23, 136, 241, .5)"></rect>`
        }

        $iPlayerRealTick.html(str)
      }

      $(window).bind('resize', function () {
        width = $iPlayerTimeline.width()
        renderFixedAxisLine()
      })

      setTimeout(function () {
        width = $iPlayerTimeline.width()
        renderFixedAxisLine()
        renderTimeAxisLine()
      })
    }

    if (!isLive) {
      renderTimelineControl()
    }

    // $iPlayerControl.hide()

    doPlayerMethod('initWindowInfo', videoOptions, function () {
      setTimeout(() => {
        if (isLive) {
          playVideo(true)
        } else {
          const date = new Date()
          const start = `${date.getFullYear()}-${toEven(date.getMonth() + 1)}-${toEven(date.getDate())} 00:00:00`
          const end = `${date.getFullYear()}-${toEven(date.getMonth() + 1)}-${toEven(date.getDate())} ${toEven(date.getHours())}:${toEven(date.getMinutes())}:00`

          setPlayBackTime(start, end, true)
        }
      }, 200)
    })

    return {
      requestFullScreen,
      exitFullscreen,
      play () {
        playVideo(true)
      },
      stop () {
        stopVideo(true)
      }
    }
  }

  const URL_PARAMS =  window.URL_PARAMS = getURLParams()
  const LIVE = URL_PARAMS.live !== '0'
  let iPlayerUtils = null

  function getURLParams () {
    const obj = {}
    let url = window.location.search

    if (url.indexOf('?') === -1) {
      return obj
    }

    url = url.slice(1).split('&')

    for (let i = 0; i < url.length; i++) {
      const array = url[i].split('=')

      obj[array[0]] = decodeURI(array[1])
    }

    return obj
  }

  $(function () {
    iPlayerUtils = usePlayerUtils({ live: LIVE })

    function resize () {
      $('#iPlayer').css({
        width: `${window.innerWidth}px`,
        height: `${window.innerHeight}px`
      })
    }

    resize()

    $(window).bind('resize', resize)

    iPlayerUtils.initPlugin({
      szWidth: window.innerWidth,
      szHeight: window.innerHeight,
      szContainerID: 'iPlayer',
      cbUnSupportedNoPlugin (msg) {
        $('#iPlayer_unsupported').html(`<span>${msg}</span>`).show()
      },
      cbInitPluginComplete: function () {
        initControls(__LOCAL_CACHE__.playList)
      }
    })

    window.initControls = function initControls (playList) {
      const template = $('#iPlayer_template').html()
      const $videoWindows = $('.parent-wnd').children()
      const controls = []

      iPlayerUtils.changeWndNum(playList.length)

      playList.forEach(function (item, index) {
        const container = $videoWindows.eq(index)
        let timer = null

        controls.push(usePlayerControl(iPlayerUtils, {
          iWndIndex: index,
          container,
          template,
          isLive: LIVE,
          videoOptions: item
        }))

        container.hover(function () {
          clearTimeout(timer)
          container.find('.iPlayer-controls').show()
        }, function () {
          timer = setTimeout(function () {
            container.find('.iPlayer-controls').hide()
          }, 1000 * 5)
        })
      })

      if (window.top && window.top.iPlayerCtrl) {
        window.top.iPlayerCtrl.setCallback(function (status) {
          if (!status) {
            controls.forEach(function (item) {
              item.exitFullscreen()
            })
          }
        })
      }
    }
  })
})($, window.WebVideoCtrl)
