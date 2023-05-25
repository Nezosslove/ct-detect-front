;(function () {
    const noop = function () {}

    const isDef = function (val) {
        return val !== null && val !== undefined
    }

    const isFunction = function (val) {
        return typeof val === 'function'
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

    window.usePlayerUtils = function (options) {
        options = options || {}

        const isDev = !options.isProd
        var errorHandler = options.errorHandler || noop
        var warnHandler = options.errorHandler || noop
        var _$signedList = []
        var _$currWindowIndex = 0
        var _$windowInfoList = []
        const _$szDeviceIdentifyList = new Set()

        var print = function (message) {
            if (isDev) {
                if (isFunction(message)) {
                    message = message()
                }
                console.log(message)
            }
        }

        var _$getDeviceInfo = function (identify) {
            var result = _$signedList.filter(item => item.identify === identify)

            if (result.length) {
                return result[0]
            }

            return null
        }

        var _$errorHandler = function (type) {
            return function () {
                var args = [].slice.call(arguments)

                args.unshift(type)
                errorHandler.apply(null, args)
            }
        }

        var _$warnHandler = function (type) {
            return function () {
                var args = [].slice.call(arguments)

                args.unshift(type)
                warnHandler.apply(null, args)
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
                WebVideoCtrl.I_ChangeWndNum(parseInt(type, 10))
            },

            /** 初始化插件参数及插入插件 */
            initPlugin (options) {
                if (!this.supportNoPlugin()) {
                    if (+window.WebVideoCtrl.I_CheckPluginInstall() === -1) {
                        options.cbUnSupportedNoPlugin('您暂未安装播放插件')
                        return
                    }
                }

                WebVideoCtrl.I_InitPlugin(options.szWidth, options.szHeight, {
                    iPackageType: 2,
                    iWndowType: 1,
                    bNoPlugin: true,
                    bDebugMode: isDev,
                    cbSelWnd (xmlDoc) {
                        _$currWindowIndex = parseInt($(xmlDoc).find("SelectWnd").eq(0).text(), 10)
                    },
                    cbInitPluginComplete () {
                        WebVideoCtrl.I_InsertOBJECTPlugin(options.szContainerID)
                        options.cbInitPluginComplete()
                    }
                })
            },

            initImmediatePlay (playList) {
                const obj = {}

                _$windowInfoList = (playList || []).filter(item => (item.szIP && item.iPort)).map(item => ({ ...item }))

                _$windowInfoList.forEach((item, index) => {
                    const szDeviceIdentify = item.szDeviceIdentify = `${item.szIP}_${item.iPort}`

                    item.iWndIndex = index
                    item.iAudioChannels = []

                    if (obj[szDeviceIdentify]) {
                        obj[szDeviceIdentify].push(item)
                    } else {
                        obj[szDeviceIdentify] = [item]
                    }
                })

                this.changeWndNum(Math.ceil(Math.sqrt(_$windowInfoList.length)))

                for (const value of Object.values(obj)) {
                    this.login(value[0], () => {
                        for (let i = 0; i < value.length; i++) {
                            this._startRealPlay(value[i])
                        }
                    })
                }
            },

            /** 登录设备 */
            login ({ szIP, iProtocol, iPort, szUserName, szPassword, szDeviceIdentify }, callback) {
                const iRet = WebVideoCtrl.I_Login(szIP, iProtocol, iPort, szUserName, szPassword, {
                    success () {
                        _$szDeviceIdentifyList.add(szDeviceIdentify)

                        setTimeout(function () {
                            callback && callback()
                        }, 10);
                    },
                    error: _$errorHandler('登录失败')
                })

                print(function () {
                    if (-1 === +iRet) {
                        return '已登录过'
                    }
                })
            },

            /** 退出 */
            logout (szDeviceIdentify) {
                szDeviceIdentify = szDeviceIdentify || Array.from(_$szDeviceIdentifyList)[0]

                if (!szDeviceIdentify) {
                    return
                }

                if (0 === +WebVideoCtrl.I_Logout(szDeviceIdentify)) {
                    _$szDeviceIdentifyList.delete(szDeviceIdentify)
                } else {
                    _$warnHandler('退出失败')()
                }
            },

            /** 获取通道 */
            getChannelInfo (identify) {
                // var deviceInfo = _$getDeviceInfo(identify)
                //
                // if (!deviceInfo) {
                //     return
                // }
                //
                // deviceInfo.channels = []

                var addChannel = function (type, id, name, bZero) {
                    //
                }

                // console.log(deviceInfo)

                /** 模拟通道 */
                WebVideoCtrl.I_GetAnalogChannelInfo(identify, {
                    async: false,
                    success (xmlDoc) {
                        var oChannels = $(xmlDoc).find('VideoInputChannel')

                        $.each(oChannels, function (i) {
                            var id = $(this).find('id').eq(0).text(),
                                name = $(this).find('name').eq(0).text()
                            if ('' === name) {
                                name = 'Camera ' + (i < 9 ? '0' + (i + 1) : (i + 1))
                            }
                            // addChannel('AnalogChannel', id, name, false)
                        })
                    },
                    error: _$errorHandler('获取模拟通道失败')
                })

                /** 数字通道 */
                WebVideoCtrl.I_GetDigitalChannelInfo(identify, {
                    async: false,
                    success (xmlDoc) {
                        var oChannels = $(xmlDoc).find("InputProxyChannelStatus")

                        $.each(oChannels, function (i) {
                            var id = $(this).find("id").eq(0).text(),
                                name = $(this).find("name").eq(0).text(),
                                online = $(this).find("online").eq(0).text()
                            if ("false" == online) {// 过滤禁用的数字通道
                                return true
                            }
                            if ("" == name) {
                                name = "IPCamera " + (i < 9 ? "0" + (i + 1) : (i + 1))
                            }
                            // addChannel('DigitalChannel', id, name, false)
                        })
                    },
                    error: _$errorHandler('获取数字通道失败')
                })

                /** 零通道 */
                WebVideoCtrl.I_GetZeroChannelInfo(identify, {
                    async: false,
                    success (xmlDoc) {
                        var oChannels = $(xmlDoc).find("ZeroVideoChannel")

                        $.each(oChannels, function (i) {
                            var id = $(this).find("id").eq(0).text(),
                                name = $(this).find("name").eq(0).text()
                            if ("" == name) {
                                name = "Zero Channel " + (i < 9 ? "0" + (i + 1) : (i + 1))
                            }
                            if ("true" == $(this).find("enabled").eq(0).text()) {// 过滤禁用的零通道
                                // addChannel('ZeroChannel', id, name, true)
                            }
                        })
                    },
                    error: _$errorHandler('获取零通道失败')
                })
            },

            /** 获取端口 */
            getDevicePort (szDeviceIdentify) {
                var deviceInfo = _$getDeviceInfo(szDeviceIdentify)

                if (!deviceInfo) {
                    return
                }

                var oPort = WebVideoCtrl.I_GetDevicePort(szDeviceIdentify)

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
            _startRealPlay ({ iWndIndex, iRtspPort, iStreamType, iChannelID, bZeroChannel, szDeviceIdentify }) {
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

            startRealPlay (iWndIndex) {
                const result = _$windowInfoList.find(item => item.iWndIndex === iWndIndex)

                if (result) {
                    this._startRealPlay(result)
                }
            },

            /** 停止预览 */
            stopRealPlay (iWndIndex) {
                const that = this
                const oWndInfo = getWindowStatus(iWndIndex)

                if (isDef(oWndInfo)) {
                    WebVideoCtrl.I_Stop({
                        iWndIndex,
                        success () {
                            that.mitt.emit('stopRealPlay', { iWndIndex, status: true })

                            print(function () {
                                return oWndInfo.szDeviceIdentify + ' 停止预览成功！'
                            })
                        },
                        error () {
                            that.mitt.emit('stopRealPlay', { iWndIndex, status: false })

                            print(function () {
                                return oWndInfo.szDeviceIdentify + ' 停止预览失败！'
                            })
                        }
                    })
                }
            },

            /** 打开声音 */
            openSound (iWndIndex) {
                const oWndInfo = getWindowStatus(iWndIndex)

                if (isDef(oWndInfo)) {
                    const allWndInfo = WebVideoCtrl.I_GetWindowStatus()

                    for (let i = 0, iLen = allWndInfo.length; i < iLen; i++) {
                        const oWndInfo = allWndInfo[i]

                        if (oWndInfo.bSound) {
                            WebVideoCtrl.I_CloseSound(oWndInfo.iIndex)
                            break
                        }
                    }

                    const iRet = WebVideoCtrl.I_OpenSound(iWndIndex)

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
            closeSound (iWndIndex) {
                const oWndInfo = getWindowStatus(iWndIndex)

                if (isDef(oWndInfo)) {
                    const iRet = WebVideoCtrl.I_CloseSound(iWndIndex)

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
            setVolume (iWndIndex, iVolume) {
                const oWndInfo = getWindowStatus(iWndIndex)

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

                    const iRet = WebVideoCtrl.I_SetVolume(iVolume, iWndIndex)

                    print(function () {
                        if (0 === +iRet) {
                            return oWndInfo.szDeviceIdentify + '音量设置成功！'
                        } else {
                            return oWndInfo.szDeviceIdentify + '音量设置失败！'
                        }
                    })
                }
            },

            /** 暂停 */
            pause (iWndIndex) {
                const oWndInfo = getWindowStatus(iWndIndex)

                if (isDef(oWndInfo)) {
                    WebVideoCtrl.I_Pause({
                        iWndIndex,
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
            resume (iWndIndex) {
                const oWndInfo = getWindowStatus(iWndIndex)

                if (isDef(oWndInfo)) {
                    WebVideoCtrl.I_Resume({
                        iWndIndex,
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

            /** 抓图 */
            capturePic (iWndIndex) {
                const oWndInfo = getWindowStatus(iWndIndex)

                if (isDef(oWndInfo)) {
                    const xmlDoc = WebVideoCtrl.I_GetLocalCfg()
                    let szCaptureFileFormat = '0'

                    if (xmlDoc != null) {
                        szCaptureFileFormat = $(xmlDoc).find('CaptureFileFormat').eq(0).text()
                    }

                    const szPicName = oWndInfo.szDeviceIdentify + '_' + oWndInfo.iChannelID + '_' + Date.now()

                    WebVideoCtrl.I2_CapturePic(szPicName + ('0' === szCaptureFileFormat ? '.jpg': '.bmp'), {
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
            capturePicData (iWndIndex) {
                const oWndInfo = getWindowStatus(iWndIndex)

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
            startRecord (iWndIndex, callback, szType = 'realplay') {
                const that = this
                const oWndInfo = getWindowStatus(iWndIndex)

                if (isDef(oWndInfo)) {
                    const szChannelID = oWndInfo.iChannelID,
                        szFileName = oWndInfo.szDeviceIdentify + '_' + szChannelID + '_' + Date.now()

                    if (oWndInfo.bRecord) {
                        return
                    }

                    WebVideoCtrl.I_StartRecord(szFileName, {
                        iWndIndex,
                        bDateDir: true,
                        success () {
                            callback && callback()

                            that.mitt.emit('startRecord', { iWndIndex, status: true })

                            print(function () {
                                if ('playback' === szType) {
                                    return oWndInfo.szDeviceIdentify + ' 开始剪辑成功！'
                                }
                                return oWndInfo.szDeviceIdentify + ' 开始录像成功！'
                            })
                        },
                        error () {
                            that.mitt.emit('startRecord', { iWndIndex, status: false })

                            print(function () {
                                if ('playback' === szType) {
                                    return oWndInfo.szDeviceIdentify + ' 开始剪辑失败！'
                                }
                                return oWndInfo.szDeviceIdentify + ' 开始录像失败！'
                            })
                        }
                    })
                }
            },

            /** 停止录像 */
            stopRecord (iWndIndex, szType) {
                const that = this
                const oWndInfo = getWindowStatus(iWndIndex)

                if (isDef(oWndInfo) && oWndInfo.bRecord) {
                    WebVideoCtrl.I_StopRecord({
                        iWndIndex,
                        success () {
                            that.mitt.emit('stopRecord', { iWndIndex, status: true })

                            print(function () {
                                if ('playback' === szType) {
                                    return oWndInfo.szDeviceIdentify + ' 停止剪辑成功！'
                                }
                                return oWndInfo.szDeviceIdentify + ' 停止录像成功！'
                            })
                        },
                        error () {
                            that.mitt.emit('stopRecord', { iWndIndex, status: false })

                            print(function () {
                                if ('playback' === szType) {
                                    return oWndInfo.szDeviceIdentify + ' 停止剪辑失败！'
                                }
                                return oWndInfo.szDeviceIdentify + ' 停止录像失败！'
                            })
                        }
                    })
                }
            },

            /** 获取对讲通道 */
            getAudioInfo (iWndIndex, callback) {
                const windowInfo = getWindowInfo(iWndIndex)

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
            startVoiceTalk (iWndIndex) {
                const windowInfo = getWindowInfo(iWndIndex)
                const oWndInfo = getWindowStatus(iWndIndex)

                if (isDef(oWndInfo)) {
                    if (windowInfo.iAudioChannels.length) {
                        startVoiceTalk(windowInfo.iAudioChannels[0])
                    } else {
                        this.getAudioInfo(iWndIndex, function (iAudioChannels) {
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
            stopVoiceTalk (iWndIndex) {
                const iRet = WebVideoCtrl.I_StopVoiceTalk()

                print(function () {
                    const oWndInfo = getWindowStatus(iWndIndex)
                    const windowInfo = getWindowInfo(iWndIndex)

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
                WebVideoCtrl.I_FullScreen(true)
            },

            /** 开始回放 */
            startPlayback () {
                var oWndInfo = getWindowStatus(g_iWndIndex),
                    szDeviceIdentify = $("#ip").val(),
                    iRtspPort = parseInt($("#rtspport").val(), 10),
                    iStreamType = parseInt($("#record_streamtype").val(), 10),
                    bZeroChannel = $("#channels option").eq($("#channels").get(0).selectedIndex).attr("bZero") == "true" ? true : false,
                    iChannelID = parseInt($("#channels").val(), 10),
                    szStartTime = $("#starttime").val(),
                    szEndTime = $("#endtime").val(),
                    szInfo = "",
                    bChecked = $("#transstream").prop("checked"),
                    iRet = -1;

                if (null == szDeviceIdentify) {
                    return;
                }

                if (bZeroChannel) {// 零通道不支持回放
                    return;
                }

                var startPlayback = function () {
                    if (bChecked) {// 启用转码回放
                        var oTransCodeParam = {
                            TransFrameRate: "14",// 0：全帧率，5：1，6：2，7：4，8：6，9：8，10：10，11：12，12：16，14：15，15：18，13：20，16：22
                            TransResolution: "1",// 255：Auto，3：4CIF，2：QCIF，1：CIF
                            TransBitrate: "19"// 2：32K，3：48K，4：64K，5：80K，6：96K，7：128K，8：160K，9：192K，10：224K，11：256K，12：320K，13：384K，14：448K，15：512K，16：640K，17：768K，18：896K，19：1024K，20：1280K，21：1536K，22：1792K，23：2048K，24：3072K，25：4096K，26：8192K
                        };
                        WebVideoCtrl.I_StartPlayback(szDeviceIdentify, {
                            iRtspPort: iRtspPort,
                            iStreamType: iStreamType,
                            iChannelID: iChannelID,
                            szStartTime: szStartTime,
                            szEndTime: szEndTime,
                            oTransCodeParam: oTransCodeParam,
                            success () {
                                szInfo = "开始回放成功！";
                                showOPInfo(szDeviceIdentify + " " + szInfo);
                            },
                            error (status, xmlDoc) {
                                if (403 === status) {
                                    szInfo = "设备不支持Websocket取流！";
                                } else {
                                    szInfo = "开始回放失败！";
                                }
                                showOPInfo(szDeviceIdentify + " " + szInfo);
                            }
                        });
                    } else {
                        WebVideoCtrl.I_StartPlayback(szDeviceIdentify, {
                            iRtspPort: iRtspPort,
                            iStreamType: iStreamType,
                            iChannelID: iChannelID,
                            szStartTime: szStartTime,
                            szEndTime: szEndTime,
                            success () {
                                szInfo = "开始回放成功！";
                                showOPInfo(szDeviceIdentify + " " + szInfo);
                            },
                            error (status, xmlDoc) {
                                if (403 === status) {
                                    szInfo = "设备不支持Websocket取流！";
                                } else {
                                    szInfo = "开始回放失败！";
                                }
                                showOPInfo(szDeviceIdentify + " " + szInfo);
                            }
                        });
                    }
                };

                if (oWndInfo != null) {
                    WebVideoCtrl.I_Stop({
                        success () {
                            startPlayback();
                        }
                    });
                } else {
                    startPlayback();
                }
            },

            /** 停止回放 */
            stopPlayback () {
                var oWndInfo = getWindowStatus(g_iWndIndex),
                    szInfo = "";

                if (oWndInfo != null) {
                    WebVideoCtrl.I_Stop({
                        success () {
                            szInfo = "停止回放成功！";
                            showOPInfo(oWndInfo.szDeviceIdentify + " " + szInfo);
                        },
                        error () {
                            szInfo = "停止回放失败！";
                            showOPInfo(oWndInfo.szDeviceIdentify + " " + szInfo);
                        }
                    });
                }
            },

            /** 开始倒放 */
            reversePlayback () {
                var oWndInfo = getWindowStatus(g_iWndIndex),
                    szDeviceIdentify = $("#ip").val(),
                    iRtspPort = parseInt($("#rtspport").val(), 10),
                    iStreamType = parseInt($("#record_streamtype").val(), 10),
                    bZeroChannel = $("#channels option").eq($("#channels").get(0).selectedIndex).attr("bZero") == "true" ? true : false,
                    iChannelID = parseInt($("#channels").val(), 10),
                    szStartTime = $("#starttime").val(),
                    szEndTime = $("#endtime").val(),
                    szInfo = "";

                if (null == szDeviceIdentify) {
                    return;
                }

                if (bZeroChannel) {// 零通道不支持倒放
                    return;
                }

                var reversePlayback = function () {
                    var iRet = WebVideoCtrl.I_ReversePlayback(szDeviceIdentify, {
                        iRtspPort: iRtspPort,
                        iStreamType: iStreamType,
                        iChannelID: iChannelID,
                        szStartTime: szStartTime,
                        szEndTime: szEndTime
                    });

                    if (0 == iRet) {
                        szInfo = "开始倒放成功！";
                    } else {
                        szInfo = "开始倒放失败！";
                    }
                    showOPInfo(szDeviceIdentify + " " + szInfo);
                };

                if (oWndInfo != null) {
                    WebVideoCtrl.I_Stop({
                        success () {
                            reversePlayback();
                        }
                    });
                } else {
                    reversePlayback();
                }
            },

            /** 录像搜索 */
            recordSearch (iWndIndex, szStartTime, szEndTime) {
                const oWndInfo = getWindowStatus(iWndIndex),
                    windowInfo = getWindowInfo(iWndIndex),
                    szDeviceIdentify = windowInfo.szDeviceIdentify,
                    iChannelID = windowInfo.iChannelID,
                    bZeroChannel = windowInfo.bZeroChannel,
                    iStreamType = windowInfo.iStreamType
                let iSearchTimes = 0

                if (Date.parse(szEndTime.replace(/-/g, '/')) - Date.parse(szStartTime.replace(/-/g, '/')) < 0) {
                    alert("开始时间大于结束时间")
                    return
                }

                if (null == szDeviceIdentify) {
                    return
                }

                if (bZeroChannel) {
                    return
                }

                recordSearch()

                function recordSearch () {
                    WebVideoCtrl.I_RecordSearch(szDeviceIdentify, iChannelID, szStartTime, szEndTime, {
                        iStreamType: iStreamType,
                        iSearchPos: iSearchTimes * 40,
                        success (xmlDoc) {
                            if ('MORE' === $(xmlDoc).find('responseStatusStrg').eq(0).text()) {

                                for(let i = 0, nLen = $(xmlDoc).find('searchMatchItem').length; i < nLen; i++) {
                                    const szPlaybackURI = $(xmlDoc).find('playbackURI').eq(i).text()

                                    if (szPlaybackURI.indexOf('name=') < 0) {
                                        break
                                    }

                                    const szStartTime = $(xmlDoc).find("startTime").eq(i).text(),
                                        szEndTime = $(xmlDoc).find("endTime").eq(i).text(),
                                        szFileName = szPlaybackURI.substring(szPlaybackURI.indexOf("name=") + 5, szPlaybackURI.indexOf("&size="));
                                    const objTr = $("#searchlist").get(0).insertRow(-1);
                                    let objTd = objTr.insertCell(0);

                                    objTd.id = "downloadTd" + i;
                                    objTd.innerHTML = iSearchTimes * 40 + (i + 1);
                                    objTd = objTr.insertCell(1);
                                    objTd.width = "30%";
                                    objTd.innerHTML = szFileName;
                                    objTd = objTr.insertCell(2);
                                    objTd.width = "30%";
                                    objTd.innerHTML = (szStartTime.replace("T", " ")).replace("Z", "");
                                    objTd = objTr.insertCell(3);
                                    objTd.width = "30%";
                                    objTd.innerHTML = (szEndTime.replace("T", " ")).replace("Z", "");
                                    objTd = objTr.insertCell(4);
                                    objTd.width = "10%";
                                    objTd.innerHTML = "<a href='javascript:;' onclick='clickStartDownloadRecord(" + (i + iSearchTimes * 40) + ");'>下载</a>";

                                    $("#downloadTd" + (i + iSearchTimes * 40)).data("fileName", szFileName);
                                    $("#downloadTd" + (i + iSearchTimes * 40)).data("playbackURI", szPlaybackURI);
                                }

                                iSearchTimes++

                                /** 继续搜索 */
                                recordSearch()
                            } else if ("OK" === $(xmlDoc).find("responseStatusStrg").eq(0).text()) {
                                var iLength = $(xmlDoc).find("searchMatchItem").length;

                                for(var i = 0; i < iLength; i++) {
                                    var szPlaybackURI = $(xmlDoc).find("playbackURI").eq(i).text();
                                    if(szPlaybackURI.indexOf("name=") < 0) {
                                        break;
                                    }
                                    var szStartTime = $(xmlDoc).find("startTime").eq(i).text();
                                    var szEndTime = $(xmlDoc).find("endTime").eq(i).text();
                                    var szFileName = szPlaybackURI.substring(szPlaybackURI.indexOf("name=") + 5, szPlaybackURI.indexOf("&size="));

                                    var objTr = $("#searchlist").get(0).insertRow(-1);
                                    var objTd = objTr.insertCell(0);
                                    objTd.id = "downloadTd" + i;
                                    objTd.innerHTML = iSearchTimes * 40 + (i + 1);
                                    objTd = objTr.insertCell(1);
                                    objTd.width = "30%";
                                    objTd.innerHTML = szFileName;
                                    objTd = objTr.insertCell(2);
                                    objTd.width = "30%";
                                    objTd.innerHTML = (szStartTime.replace("T", " ")).replace("Z", "");
                                    objTd = objTr.insertCell(3);
                                    objTd.width = "30%";
                                    objTd.innerHTML = (szEndTime.replace("T", " ")).replace("Z", "");
                                    objTd = objTr.insertCell(4);
                                    objTd.width = "10%";
                                    objTd.innerHTML = "<a href='javascript:;' onclick='clickStartDownloadRecord(" + (i + iSearchTimes * 40) + ");'>下载</a>";
                                    $("#downloadTd" + (i + iSearchTimes * 40)).data("fileName", szFileName);
                                    $("#downloadTd" + (i + iSearchTimes * 40)).data("playbackURI", szPlaybackURI);
                                }
                                showOPInfo(szDeviceIdentify + " 搜索录像文件成功！");
                            } else if("NO MATCHES" === $(xmlDoc).find("responseStatusStrg").eq(0).text()) {
                                setTimeout(function() {
                                    showOPInfo(szDeviceIdentify + " 没有录像文件！");
                                }, 50);
                            }
                        },
                        error: function (status, xmlDoc) {
                            showOPInfo(szDeviceIdentify + " 搜索录像文件失败！", status, xmlDoc);
                        }
                    });
                }
            },

            /** 慢放 */
            playSlow (iWndIndex) {
                var oWndInfo = getWindowStatus(iWndIndex)

                if (isDef(oWndInfo)) {
                    WebVideoCtrl.I_PlaySlow({
                        iWndIndex,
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
            playFast (iWndIndex) {
                var oWndInfo = getWindowStatus(iWndIndex)

                if (isDef(oWndInfo)) {
                    WebVideoCtrl.I_PlayFast({
                        iWndIndex,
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
            enableEZoom (iWndIndex) {
                const oWndInfo = getWindowStatus(iWndIndex)

                if (isDef(oWndInfo) && !oWndInfo.bEZoom) {
                    const iRet = WebVideoCtrl.I_EnableEZoom(iWndIndex)

                    print(function () {
                        if (0 === +iRet) {
                            return oWndInfo.szDeviceIdentify + ' ' + '启用电子放大成功！'
                        }
                        return oWndInfo.szDeviceIdentify + ' ' + '启用电子放大失败！'
                    });
                }
            },

            /** 禁用电子放大 */
            disableEZoom (iWndIndex) {
                const oWndInfo = getWindowStatus(iWndIndex)

                if (isDef(oWndInfo) && oWndInfo.bEZoom) {
                    const iRet = WebVideoCtrl.I_DisableEZoom(iWndIndex)

                    print(function () {
                        if (0 === +iRet) {
                            return oWndInfo.szDeviceIdentify + ' ' + '禁用电子放大成功！'
                        }
                        return oWndInfo.szDeviceIdentify + ' ' + '禁用电子放大失败！'
                    })
                }
            },

            /** PTZ控制 */
            startPTZControl (iWndIndex, iPTZIndex) {
                let oWndInfo = getWindowStatus(iWndIndex),
                    windowInfo = getWindowInfo(iWndIndex),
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
                        iWndIndex,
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

            stopPTZControl (iWndIndex) {
                const oWndInfo = getWindowStatus(iWndIndex)

                if (isDef(oWndInfo)) {
                    WebVideoCtrl.I_PTZControl(1, true, {
                        iWndIndex,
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
            }
        }
    }

    window.renderPlayerControl = function (playerUtils) {
        const template = $('#iPlayer_template').html()
        const $container = $('#iPlayer')
        const subWindows = $container.children('.parent-wnd').children()
        const controls = []
        const getCtrl = (iWndIndex, callback) => {
            const ctrl = controls[iWndIndex]

            if (ctrl) {
                callback && callback(ctrl)
            }
        }

        playerUtils.mitt.on('startRealPlay', function ({ iWndIndex, status }) {
            getCtrl(iWndIndex, function (ctrl) {
                status && ctrl._startRealPlay()
            })
        })

        playerUtils.mitt.on('stopRealPlay', function ({ iWndIndex, status }) {
            getCtrl(iWndIndex, function (ctrl) {
                status && ctrl._stopRealPlay()
            })
        })

        playerUtils.mitt.on('startRecord', function ({ iWndIndex, status }) {
            getCtrl(iWndIndex, function (ctrl) {
                // status && ctrl._startRealPlay()
            })
        })

        playerUtils.mitt.on('stopRecord', function ({ iWndIndex, status }) {
            getCtrl(iWndIndex, function (ctrl) {
                // status && ctrl._stopRealPlay()
            })
        })

        function createPlayerControl (subWindow, windowIndex) {
            const $playerControl = $(template)
            const $overlay = $playerControl.find('.iPlayer-overlay')
            const $PTZBox = $playerControl.find('.iPlayer-ctrl-ptz-wrapper')
            const $playButton = getPlayerButton('play'),
                $pauseButton = getPlayerButton('pause'),
                $soundButton = getPlayerButton('sound'),
                $muteButton = getPlayerButton('mute')

            function openOverlay () {
                $overlay.show()
            }

            function closeOverlay () {
                $overlay.hide()
            }

            function getPlayerButton (action) {
                return $playerControl.find(`.js-ctrl-btn[data-action="${action}"]`)
            }

            function doPlayerMethod () {
                const args = [].slice.call(arguments)
                const fn = args.shift()

                args.unshift(windowIndex)
                isFunction(playerUtils[fn]) && playerUtils[fn].apply(playerUtils, args)
            }

            const _startRealPlay = (isExec) => {
                $playButton.hide()
                $pauseButton.show()
                isExec && doPlayerMethod('startRealPlay')
            }

            const _stopRealPlay = (isExec) => {
                $pauseButton.hide()
                $playButton.show()
                isExec && doPlayerMethod('stopRealPlay')
            }

            $playButton.click(function () {
                _startRealPlay(true)
            })

            $pauseButton.click(function () {
                _stopRealPlay(true)
            })

            const _setVolume = () => {
                //
            }

            function setVolume (el) {
                const $bar = $playerControl.find('.iPlayer-ctrl__volume__bar'),
                    $text = $playerControl.find('.iPlayer-ctrl__volume__text'),
                    $thumb = $playerControl.find('.iPlayer-ctrl__volume__thumb'),
                    $volumeButton = $playerControl.find('.iPlayer-ctrl-btn__volume'),
                    $volumeLayer = $playerControl.find('.iPlayer-ctrl-btn__layer__volume')
                let isMousedown, height, bottom, timer

                function initRect () {
                    var rect = el.get(0).getBoundingClientRect()
                    height = rect.height
                    bottom = rect.bottom
                }

                function setValue (value) {
                    let val = parseInt(value / height * 100)

                    val = Math.min(val, 100)
                    val = Math.max(val, 0)

                    if (value > 0) {
                        $muteButton.hide()
                        $soundButton.show()
                    } else {
                        $muteButton.show()
                        $soundButton.hide()
                    }

                    $text.text(val)
                    $bar.css({ height: val + '%' })
                    $thumb.css({ transform: 'translateY(-' + (val / 100 * height ) + 'px)' })
                    doPlayerMethod('setVolume', val)
                }

                function closeVolumeLayer () {
                    clearTimeout(timer)
                    timer = setTimeout(function () {
                        $volumeLayer.hide()
                    }, 300)
                }

                el.bind('mousedown', start)

                $volumeButton.hover(function () {
                    clearTimeout(timer)
                    $volumeLayer.show()
                }, function () {
                    if (isMousedown) {
                        return
                    }
                    closeVolumeLayer()
                })

                function start (evt) {
                    isMousedown = true
                    openOverlay()
                    initRect()
                    setValue(bottom - evt.clientY)

                    $playerControl.bind({
                        mousemove: move,
                        mouseup: stop
                    })

                    evt.preventDefault()
                }

                function move (evt) {
                    evt.preventDefault()
                    setValue(bottom - evt.clientY)
                }

                function stop (evt) {
                    isMousedown = false

                    $playerControl.unbind({
                        mousemove: move,
                        mouseup: stop
                    })

                    closeOverlay()

                    if (!$volumeLayer.has($(evt.target)).length) {
                        closeVolumeLayer()
                    }
                }

                $soundButton.click(function () {
                    $soundButton.hide()
                    $muteButton.show()
                    setValue(50)
                })

                $muteButton.click(function () {
                    $muteButton.hide()
                    $soundButton.show()
                    setValue(0)
                })
            }

            setVolume($playerControl.find('.iPlayer-ctrl__volume__level'))

            getPlayerButton('talk').bind('click', function () {
                const that = $(this)

                if (that.hasClass('is-active')) {
                    that.removeClass('is-active')
                    doPlayerMethod('stopVoiceTalk')
                } else {
                    that.addClass('is-active')
                    doPlayerMethod('startVoiceTalk')
                }
            })

            getPlayerButton('PTZ').click(function () {
                const that = $(this)

                if (that.hasClass('is-active')) {
                    $PTZBox.fadeOut()
                    that.removeClass('is-active')
                } else {
                    $PTZBox.css({
                        bottom: `${(subWindow.height() - $PTZBox.height()) / 2 + 40}px`,
                        left: `${(subWindow.width() - that.offset().left) - $PTZBox.width() - 20}px`
                    })
                    $PTZBox.fadeIn()
                    that.addClass('is-active')
                }
            })

            const $EZoomButton = getPlayerButton('EZoom')
            const $disabledEZoomButton = getPlayerButton('disabledEZoom')
            const $captureButton = getPlayerButton('capture')
            const $fullscreenButton = getPlayerButton('fullscreen')
            const $exitFullscreenButton = getPlayerButton('exitFullscreen')
            const $startRecordButton = getPlayerButton('startRecord')
            const $stopRecordButton = getPlayerButton('stopRecord')

            $EZoomButton.click(function () {
                $(this).addClass('is-active')
                $disabledEZoomButton.removeClass('is-active')
                doPlayerMethod('enableEZoom')
            })

            $disabledEZoomButton.click(function () {
                $(this).addClass('is-active')
                $EZoomButton.removeClass('is-active')
                doPlayerMethod('disableEZoom')
            })

            $captureButton.click(function () {
                doPlayerMethod('capturePic')
            })

            const $recordLayer = $playerControl.find('.iPlayer-ctrl-btn__layer__record')
            $startRecordButton.click(function () {
                doPlayerMethod('startRecord', function () {
                    $recordLayer.show()
                })
            })

            $stopRecordButton.click(function () {
                doPlayerMethod('stopRecord')
            })

            getPlayerButton('hd').bind('click', function () {
                console.log('hd', windowIndex)
            })

            $fullscreenButton.click(function () {
                $(this).hide()
                $exitFullscreenButton.show()
                doPlayerMethod('fullScreen')
            })

            $exitFullscreenButton.click(function () {
                $(this).hide()
                $fullscreenButton.show()
                doPlayerMethod('fullScreen')
            })

            $.each($playerControl.find('.iPlayer-ctrl-ptz-wrapper .js-ctrl-btn'), function () {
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

            subWindow.append($playerControl)

            return {
                _startRealPlay,
                _stopRealPlay
            }
        }

        $.each(subWindows, function (i) {
            const ctrl = createPlayerControl($(this), i)

            controls.push(ctrl)
        })
    }
})()
