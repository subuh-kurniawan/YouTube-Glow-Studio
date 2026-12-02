(function () {
  'use strict';

  
  let console;

  (function () {
    const preMessage = 'YouTube Glow Studio |';

    const enrich = (...args) => {
      if (args.length <= 0) return args;

      if (typeof args[0] === 'string') {
        const [firstArg, ...postArgs] = args;
        return [`${preMessage} ${firstArg}`, ...postArgs];
      }

      return [preMessage, ...args];
    };

    console = {
      log: (...args) => globalThis.console.log(...enrich(...args)),
      debug: (...args) => globalThis.console.debug(...enrich(...args)),
      warn: (...args) => globalThis.console.warn(...enrich(...args)),
      error: (...args) => globalThis.console.error(...enrich(...args)),
      dir: (...args) => globalThis.console.dir(...args),
    };
  })();


  let errorHandler = ex => {
    console.error(ex);
  };
  const wrapErrorHandlerHandleError = (stack, ex, reportOnce, reported) => {
    if (reportOnce) {
      if (reported.includes(ex.message)) return;
      reported.push(ex.message);
    }
    appendErrorStack(stack, ex);
    if (errorHandler) errorHandler(ex);
  };
  const withErrorHandler = (callback, reportOnce, stack, reported) => {
    const callbackName = callback.name || 'anonymous';
    const container = {
      [callbackName]: (...args) => {
        try {
          return callback(...args);
        } catch (ex) {
          wrapErrorHandlerHandleError(stack, ex, reportOnce, reported);
        }
      }
    };
    return container[callbackName];
  };
  const withAsyncErrorHandler = (callback, reportOnce, stack, reported) => {
    const callbackName = callback.name || 'anonymous';
    const container = {
      [callbackName]: async (...args) => {
        try {
          return await callback(...args);
        } catch (ex) {
          wrapErrorHandlerHandleError(stack, ex, reportOnce, reported);
        }
      }
    };
    return container[callbackName];
  };
  const wrapErrorHandler = (callback, reportOnce = false) => (callback.constructor.name === 'AsyncFunction' ? withAsyncErrorHandler : withErrorHandler)(callback, reportOnce, new Error().stack, []);
  const eventListenerCallbacks = [];
  function on(elem, eventNames, callback, options, reportOnce = false) {
    try {
      const stack = new Error().stack;
      const callbacksName = `on_${eventNames.split(' ').join('_')}`;
      let reported = [];
      const namedCallbacks = {
        [callbacksName]: async (...args) => {
          try {
            await callback(...args);
          } catch (ex) {
            if (reportOnce) {
              if (reported.includes(ex.message)) return;
              reported.push(ex.message);
            }
            const e = args.length ? args[0] : {};
            const type = e.type === 'keydown' ? `${e.type} keyCode: ${e.keyCode}` : e.type;
            ex.message = `${ex.message} \nOn event: ${type}`;
            try {
              if (elem) {
                ex.message = `${ex.message} \nElem: ${elem.toString()} ${elem.nodeName || ''}#${elem.id || ''}.${elem.className || ''}`;
              }
            } catch (elemEx) {
              ex.details = {
                ...(ex.details || {}),
                elemEx
              };
            }
            try {
              if (e !== null && e !== void 0 && e.target) {
                ex.message = `${ex.message} \nTarget: ${e.target.toString()} ${e.target.nodeName || ''}#${e.target.id || ''}.${e.target.className || ''}`;
              }
            } catch (targetEx) {
              ex.details = {
                ...(ex.details || {}),
                targetEx
              };
            }
            try {
              if (e !== null && e !== void 0 && e.currentTarget) {
                ex.message = `${ex.message} \nCurrentTarget: ${e.currentTarget.toString()} ${e.currentTarget.nodeName || ''}#${e.currentTarget.id || ''}.${e.currentTarget.className || ''}`;
              }
            } catch (currentTargetEx) {
              ex.details = {
                ...(ex.details || {}),
                currentTargetEx
              };
            }
            ex.details = {
              ...(ex.details || {}),
              eventNames,
              options,
              reportOnce
            };
            appendErrorStack(stack, ex);
            if (errorHandler) errorHandler(ex);
          }
        }
      };
      const eventListenerCallback = namedCallbacks[callbacksName];
      const eventNamesList = eventNames.split(' ');
      const existingEventListenerCallback = eventListenerCallbacks.find(e => e.args.elem === elem && e.args.callback === callback && JSON.stringify(e.args.options) === JSON.stringify(options));
      for (const eventName of eventNamesList) {
        if (existingEventListenerCallback) {
          if (existingEventListenerCallback.args.eventNamesList.includes(eventName)) {
            continue;
          } else {
            existingEventListenerCallback.args.eventNamesList.push(eventName);
          }
        }
        elem.addEventListener(eventName, eventListenerCallback, options);
      }
      if (!existingEventListenerCallback) {
        eventListenerCallbacks.push({
          args: {
            elem,
            eventNamesList,
            callback,
            options
          },
          callback: eventListenerCallback
        });
      }
    } catch (ex) {
      ex.details = {
        eventNames,
        options,
        reportOnce
      };
      try {
        if (elem) {
          ex.message = `${ex.message} \nFor element: ${elem.toString()} ${elem.nodeName || ''}#${elem.id || ''}.${elem.className || ''}`;
        }
      } catch (elemEx) {
        ex.details = {
          ...(ex.details || {}),
          elemEx
        };
      }
      console.log('catched', ex);
      throw ex;
    }
  }
  globalThis.matchMedia('(color-gamut: p3)').matches ? 'display-p3' : 'srgb';
  globalThis.matchMedia('(color-gamut: rec2020)').matches ? 'rec2020' : globalThis.matchMedia('(color-gamut: p3)').matches ? 'display-p3' : 'srgb';
  const appendErrorStack = (stack, ex) => {
    try {
      var _ref;
      const stackToAppend = stack === null || stack === void 0 ? void 0 : stack.substring((stack === null || stack === void 0 ? void 0 : stack.indexOf('\n')) + 1);
      const stackToSearch = stackToAppend === null || stackToAppend === void 0 ? void 0 : stackToAppend.substring((stackToAppend === null || stackToAppend === void 0 ? void 0 : stackToAppend.indexOf('\n')) + 1);
      const alreadyContainsStack = ((_ref = (ex === null || ex === void 0 ? void 0 : ex.stack) || (ex === null || ex === void 0 ? void 0 : ex.message) || (ex === null || ex === void 0 ? void 0 : ex.toString())) === null || _ref === void 0 ? void 0 : _ref.indexOf(stackToSearch)) !== -1;
      if (!alreadyContainsStack) {
        ex.stack = `${ex.stack || ex.message || ex.toString()}\n${stackToAppend}`;
      }
    } catch (ex) {
      console.warn(ex);
    }
  };

  class Storage {
    constructor() {
      this.onChangedListeners = [];
    }
    async set(nameOrNamesAndValues, value = undefined, throwOnUninstalled = false) {
      try {
        const multiple = typeof nameOrNamesAndValues !== 'string';
        const namesAndValues = multiple ? nameOrNamesAndValues : {
          [nameOrNamesAndValues]: value
        };
        const stack = new Error().stack;
        return await new Promise(function storageSet(resolve, reject) {
          try {
            var _chrome, _chrome$runtime;
            if (!((_chrome = chrome) !== null && _chrome !== void 0 && (_chrome$runtime = _chrome.runtime) !== null && _chrome$runtime !== void 0 && _chrome$runtime.id)) throw new Error('uninstalled');
            const setCallback = () => {
              try {
                if (chrome.runtime.lastError) throw chrome.runtime.lastError;
                resolve();
              } catch (ex) {
                var _chrome2, _chrome2$runtime;
                if (!((_chrome2 = chrome) !== null && _chrome2 !== void 0 && (_chrome2$runtime = _chrome2.runtime) !== null && _chrome2$runtime !== void 0 && _chrome2$runtime.id)) return reject(new Error('uninstalled'));
                appendErrorStack(stack, ex);
                reject(ex);
              }
            };
            if (!multiple && value === undefined) {
              chrome.storage.local.remove([nameOrNamesAndValues], setCallback);
            } else {
              chrome.storage.local.set(namesAndValues, setCallback);
            }
          } catch (ex) {
            var _chrome3, _chrome3$runtime;
            if (!((_chrome3 = chrome) !== null && _chrome3 !== void 0 && (_chrome3$runtime = _chrome3.runtime) !== null && _chrome3$runtime !== void 0 && _chrome3$runtime.id)) return reject(new Error('uninstalled'));
            appendErrorStack(stack, ex);
            reject(ex);
          }
        });
      } catch (ex) {
        var _ex$message;
        if (ex && (throwOnUninstalled || !(ex.message === 'uninstalled' || (_ex$message = ex.message) !== null && _ex$message !== void 0 && _ex$message.includes('QuotaExceededError')))) throw ex;
      }
    }
    async get(nameOrNames, throwOnUninstalled = false) {
      try {
        const multiple = typeof nameOrNames !== 'string';
        const names = multiple ? nameOrNames : [nameOrNames];
        const stack = new Error().stack;
        return await new Promise(function storageGet(resolve, reject) {
          try {
            var _chrome4, _chrome4$runtime;
            if (!((_chrome4 = chrome) !== null && _chrome4 !== void 0 && (_chrome4$runtime = _chrome4.runtime) !== null && _chrome4$runtime !== void 0 && _chrome4$runtime.id)) throw new Error('uninstalled');
            chrome.storage.local.get(names, function getCallback(result) {
              try {
                if (chrome.runtime.lastError) throw chrome.runtime.lastError;
                resolve(multiple ? result : result[nameOrNames] === undefined ? null : result[nameOrNames]);
              } catch (ex) {
                var _chrome5, _chrome5$runtime;
                if (!((_chrome5 = chrome) !== null && _chrome5 !== void 0 && (_chrome5$runtime = _chrome5.runtime) !== null && _chrome5$runtime !== void 0 && _chrome5$runtime.id)) return reject(new Error('uninstalled'));
                appendErrorStack(stack, ex);
                reject(ex);
              }
            });
          } catch (ex) {
            var _chrome6, _chrome6$runtime;
            if (!((_chrome6 = chrome) !== null && _chrome6 !== void 0 && (_chrome6$runtime = _chrome6.runtime) !== null && _chrome6$runtime !== void 0 && _chrome6$runtime.id)) return reject(new Error('uninstalled'));
            appendErrorStack(stack, ex);
            reject(ex);
          }
        });
      } catch (ex) {
        var _ex$message2;
        if (ex && (throwOnUninstalled || !(ex.message === 'uninstalled' || (_ex$message2 = ex.message) !== null && _ex$message2 !== void 0 && _ex$message2.includes('QuotaExceededError')))) throw ex;
      }
    }
    addListener(handler) {
      try {
        var _chrome7, _chrome7$storage, _chrome7$storage$loca, _chrome8, _chrome8$storage;
        const wrappedHandler = wrapErrorHandler(handler, true);
        const listener = (changes, areaName) => {
          if (areaName && areaName !== 'local') return;
          wrappedHandler(changes);
        };
        if ((_chrome7 = chrome) !== null && _chrome7 !== void 0 && (_chrome7$storage = _chrome7.storage) !== null && _chrome7$storage !== void 0 && (_chrome7$storage$loca = _chrome7$storage.local) !== null && _chrome7$storage$loca !== void 0 && _chrome7$storage$loca.onChanged) {
          chrome.storage.local.onChanged.addListener(wrappedHandler);
        } else if ((_chrome8 = chrome) !== null && _chrome8 !== void 0 && (_chrome8$storage = _chrome8.storage) !== null && _chrome8$storage !== void 0 && _chrome8$storage.onChanged) {
          chrome.storage.onChanged.addListener(listener);
        }
        this.onChangedListeners.push({
          handler,
          wrappedHandler,
          listener
        });
      } catch (ex) {
        console.warn("Failed to listen to storage changes. If any setting changes you'll have to manually refresh the page to update them.");
        console.debug(ex);
      }
    }
    removeListener(handler) {
      try {
        var _chrome9, _chrome9$storage, _chrome9$storage$loca, _chrome10, _chrome10$storage;
        const entry = this.onChangedListeners.find(entry => entry.handler === handler);
        if (!entry) throw new Error('Cannot remove a storage.local.onChange listener that has never been added');
        if ((_chrome9 = chrome) !== null && _chrome9 !== void 0 && (_chrome9$storage = _chrome9.storage) !== null && _chrome9$storage !== void 0 && (_chrome9$storage$loca = _chrome9$storage.local) !== null && _chrome9$storage$loca !== void 0 && _chrome9$storage$loca.onChanged) {
          chrome.storage.local.onChanged.removeListener(entry.wrappedHandler);
        } else if ((_chrome10 = chrome) !== null && _chrome10 !== void 0 && (_chrome10$storage = _chrome10.storage) !== null && _chrome10$storage !== void 0 && _chrome10$storage.onChanged && entry.listener) {
          chrome.storage.onChanged.removeListener(entry.listener);
        }
        this.onChangedListeners.splice(this.onChangedListeners.indexOf(entry), 1);
      } catch {
        console.warn("Failed to listen to storage changes. If any setting changes you'll have to manually refresh the page to update them.");
      }
    }
  }
  const storage = new Storage();

  class SyncStorage {
    constructor() {
      this.onChangedListeners = [];
    }
    async set(nameOrNamesAndValues, value = undefined) {
      const multiple = typeof nameOrNamesAndValues !== 'string';
      const namesAndValues = multiple ? nameOrNamesAndValues : {
        [nameOrNamesAndValues]: value
      };
      const stack = new Error().stack;
      return await new Promise(function storageSet(resolve, reject) {
        try {
          var _chrome, _chrome$runtime, _chrome2, _chrome2$storage;
          if (!((_chrome = chrome) !== null && _chrome !== void 0 && (_chrome$runtime = _chrome.runtime) !== null && _chrome$runtime !== void 0 && _chrome$runtime.id)) throw new Error('uninstalled');
          if (!((_chrome2 = chrome) !== null && _chrome2 !== void 0 && (_chrome2$storage = _chrome2.storage) !== null && _chrome2$storage !== void 0 && _chrome2$storage.sync)) throw new Error('storage.sync is not available');
          const setCallback = () => {
            try {
              if (chrome.runtime.lastError) throw chrome.runtime.lastError;
              resolve();
            } catch (ex) {
              var _chrome3, _chrome3$runtime;
              if (!((_chrome3 = chrome) !== null && _chrome3 !== void 0 && (_chrome3$runtime = _chrome3.runtime) !== null && _chrome3$runtime !== void 0 && _chrome3$runtime.id)) return reject(new Error('uninstalled'));
              appendErrorStack(stack, ex);
              reject(ex);
            }
          };
          if (!multiple && value === undefined) {
            chrome.storage.sync.remove([nameOrNamesAndValues], setCallback);
          } else {
            chrome.storage.sync.set(namesAndValues, setCallback);
          }
        } catch (ex) {
          var _chrome4, _chrome4$runtime;
          if (!((_chrome4 = chrome) !== null && _chrome4 !== void 0 && (_chrome4$runtime = _chrome4.runtime) !== null && _chrome4$runtime !== void 0 && _chrome4$runtime.id)) return reject(new Error('uninstalled'));
          appendErrorStack(stack, ex);
          reject(ex);
        }
      });
    }
    async get(nameOrNames) {
      const multiple = typeof nameOrNames !== 'string';
      const names = multiple ? nameOrNames : [nameOrNames];
      const stack = new Error().stack;
      return await new Promise(function storageGet(resolve, reject) {
        try {
          var _chrome5, _chrome5$runtime, _chrome6, _chrome6$storage;
          if (!((_chrome5 = chrome) !== null && _chrome5 !== void 0 && (_chrome5$runtime = _chrome5.runtime) !== null && _chrome5$runtime !== void 0 && _chrome5$runtime.id)) throw new Error('uninstalled');
          if (!((_chrome6 = chrome) !== null && _chrome6 !== void 0 && (_chrome6$storage = _chrome6.storage) !== null && _chrome6$storage !== void 0 && _chrome6$storage.sync)) throw new Error('storage.sync is not available');
          chrome.storage.sync.get(names, function getCallback(result) {
            try {
              if (chrome.runtime.lastError) throw chrome.runtime.lastError;
              resolve(multiple ? result : result[nameOrNames] === undefined ? null : result[nameOrNames]);
            } catch (ex) {
              var _chrome7, _chrome7$runtime;
              if (!((_chrome7 = chrome) !== null && _chrome7 !== void 0 && (_chrome7$runtime = _chrome7.runtime) !== null && _chrome7$runtime !== void 0 && _chrome7$runtime.id)) return reject(new Error('uninstalled'));
              appendErrorStack(stack, ex);
              reject(ex);
            }
          });
        } catch (ex) {
          var _chrome8, _chrome8$runtime;
          if (!((_chrome8 = chrome) !== null && _chrome8 !== void 0 && (_chrome8$runtime = _chrome8.runtime) !== null && _chrome8$runtime !== void 0 && _chrome8$runtime.id)) return reject(new Error('uninstalled'));
          appendErrorStack(stack, ex);
          reject(ex);
        }
      });
    }
    addListener(handler) {
      try {
        var _chrome9, _chrome9$storage, _chrome9$storage$sync, _chrome10, _chrome10$storage;
        const wrappedHandler = wrapErrorHandler(handler, true);
        const listener = (changes, areaName) => {
          if (areaName && areaName !== 'sync') return;
          wrappedHandler(changes);
        };
        if ((_chrome9 = chrome) !== null && _chrome9 !== void 0 && (_chrome9$storage = _chrome9.storage) !== null && _chrome9$storage !== void 0 && (_chrome9$storage$sync = _chrome9$storage.sync) !== null && _chrome9$storage$sync !== void 0 && _chrome9$storage$sync.onChanged) {
          chrome.storage.sync.onChanged.addListener(wrappedHandler);
        } else if ((_chrome10 = chrome) !== null && _chrome10 !== void 0 && (_chrome10$storage = _chrome10.storage) !== null && _chrome10$storage !== void 0 && _chrome10$storage.onChanged) {
          chrome.storage.onChanged.addListener(listener);
        }
        this.onChangedListeners.push({
          handler,
          wrappedHandler,
          listener
        });
      } catch (ex) {
        console.warn("Failed to listen to sync-storage changes. If any setting changes you'll have to manually refresh the page to update them.");
        console.debug(ex);
      }
    }
    removeListener(handler) {
      try {
        var _chrome11, _chrome11$storage, _chrome11$storage$syn, _chrome12, _chrome12$storage;
        const entry = this.onChangedListeners.find(entry => entry.handler === handler);
        if (!entry) throw new Error('Cannot remove a storage.sync.onChange listener that has never been added');
        if ((_chrome11 = chrome) !== null && _chrome11 !== void 0 && (_chrome11$storage = _chrome11.storage) !== null && _chrome11$storage !== void 0 && (_chrome11$storage$syn = _chrome11$storage.sync) !== null && _chrome11$storage$syn !== void 0 && _chrome11$storage$syn.onChanged) {
          chrome.storage.sync.onChanged.removeListener(entry.wrappedHandler);
        } else if ((_chrome12 = chrome) !== null && _chrome12 !== void 0 && (_chrome12$storage = _chrome12.storage) !== null && _chrome12$storage !== void 0 && _chrome12$storage.onChanged && entry.listener) {
          chrome.storage.onChanged.removeListener(entry.listener);
        }
        this.onChangedListeners.splice(this.onChangedListeners.indexOf(entry), 1);
      } catch {
        console.warn("Failed to listen to sync-storage changes. If any setting changes you'll have to manually refresh the page to update them.");
      }
    }
  }
  const syncStorage = new SyncStorage();

  const SettingsConfig = [{
    type: 'section',
    label: 'Settings',
    name: 'sectionSettingsCollapsed',
    default: true
  }, {
    name: 'advancedSettings',
    label: 'Advanced',
    type: 'checkbox',
    default: false
  }, {
    name: 'audioReactive',
    label: '🎵 Audio-Reactive Pulse (Beat Sync)',
    description: 'Ambient glow berdenyut mengikuti ritme bass musik',
    type: 'checkbox',
    default: false,
    new: true
  }, {
    name: 'videoBeatPulse',
    label: '💓 Video Border Beat Pulse',
    description: 'Border video berdenyut mengikuti hentakan beat audio',
    type: 'checkbox',
    default: false,
    new: true
  }, {
    name: 'starlightParticles',
    label: '🌟 Cinematic Atmosphere Particles (Starlight Embers)',
    description: 'Partikel cahaya melayang organik di sekitar glow yang bereaksi terhadap ritme',
    type: 'checkbox',
    default: true,
    new: true
  }, {
    name: 'audioKickBurst',
    label: '💥 Audio Kick Burst 2.0 (Drop Shockwave)',
    description: 'Denyut shockwave dinamis saat dentuman bass & drop musik terjadi',
    type: 'checkbox',
    default: true,
    new: true
  }, {
    name: 'anamorphicFlare',
    label: '🌌 Anamorphic Cinematic Lens Flare',
    description: 'Pendaran garis horizontal sinematik sci-fi saat highlight terang muncul di video',
    type: 'checkbox',
    default: false,
    new: true
  }, {
    name: 'ecoGpuDynamic',
    label: '⚡ Intelligent Eco-GPU Dynamic Scaler',
    description: 'Hemat daya otomatis pada scene video hening / statis tanpa menurunkan visual',
    type: 'checkbox',
    default: true,
    new: true
  }, {
    name: 'nightShift',
    label: '🌙 Circadian Night Shift (Auto Warm)',
    description: 'Otomatis menghangatkan warna pada jam 20:00 - 06:00',
    type: 'checkbox',
    default: false,
    new: true
  }, {
    name: 'smartLetterboxCrop',
    label: '📐 Smart 21:9 Letterbox Auto-Crop',
    description: 'Deteksi otomatis bar hitam bioskop agar glow memancar penuh',
    type: 'checkbox',
    default: true,
    new: true
  }, {
    name: 'crtScanlines',
    label: '📺 Retro CRT Scanlines',
    description: 'Efek garis pindaian tabung TV retro 90-an untuk pengalaman vintage',
    type: 'checkbox',
    default: false,
    new: true
  }, {
    name: 'cinemaVignette',
    label: '🎬 Cinema Theater Vignette',
    description: 'Bayangan gelap halus di tepi frame video layaknya proyektor film bioskop',
    type: 'checkbox',
    default: false,
    new: true
  }, {
    name: 'smartLightEnabled',
    label: '💡 Smart Room Light Sync (WLED & Hue)',
    description: 'Sinkronisasi warna perimeter ke lampu strip WLED atau Philips Hue',
    type: 'checkbox',
    default: false,
    new: true
  }, {
    type: 'section',
    label: 'Stats',
    name: 'sectionStatsCollapsed',
    default: true,
    advanced: true
  }, {
    name: 'showFPS',
    label: 'Framerates',
    type: 'checkbox',
    default: false,
    advanced: true
  }, {
    name: 'showFrametimes',
    label: 'Frametimes graph',
    description: 'Uses: CPU power',
    questionMark: {
      title: 'The measured display framerate is not a reflection of the real performance.\nBecause the measurement uses an extra percentage of CPU usage.\nHowever, this statistic could be helpful to debug other issues.'
    },
    type: 'checkbox',
    default: false,
    advanced: true
  }, {
    name: 'showResolutions',
    label: 'Resolutions & drawtimes',
    type: 'checkbox',
    default: false,
    advanced: true
  }, {
    name: 'showBarDetectionStats',
    label: 'Bar detection',
    type: 'checkbox',
    default: false,
    advanced: true
  }, {
    type: 'section',
    label: 'Quality',
    name: 'sectionQualityPerformanceCollapsed',
    default: true,
    advanced: true
  }, {
    name: 'webGL',
    label: 'WebGL renderer (uses less power)',
    description: 'Changing this reloads the webpage',
    type: 'checkbox',
    default: true
  }, {
    name: 'resolution',
    label: 'Resolution',
    type: 'list',
    default: 100,
    unit: '%',
    valuePoints: (() => {
      const points = [6.25];
      while (points[points.length - 1] < 400) {
        points.push(points[points.length - 1] * 2);
      }
      return points;
    })(),
    manualinput: false,
    advanced: true
  }, {
    name: 'framerateLimit',
    label: 'Limit framerate (per second)',
    type: 'list',
    default: 60,
    min: 0,
    max: 60,
    step: 1,
    advanced: true
  }, {
    name: 'frameSync',
    label: 'Synchronization',
    questionMark: {
      title: 'How much energy will be spent on sychronising ambient light frames with video frames.\n\nDecoded framerate: Lowest CPU & GPU usage.\nMight result in dropped and delayed frames.\n\nDisplay framerate: Highest CPU & GPU usage.\nMight still result in delayed frames on high refreshrate monitors (120hz and higher) and higher than 1080p videos.\n\nVideo framerate: Lowest CPU & GPU usage.\nUses the newest browser technology to always keep the frames in sync.'
    },
    type: 'list',
    default: 2,
    min: 0,
    max: 2,
    step: 1,
    snapPoints: [{
      value: 0,
      label: 'Decoded'
    }, {
      value: 1,
      label: 'Display'
    }, {
      value: 2,
      label: 'Video'
    }],
    manualinput: false,
    advanced: true,
    experimental: true
  }, {
    name: 'energySaver',
    label: 'Save energy on static videos',
    questionMark: {
      title: 'Limits the framerate on videos with an (almost) static image\n\nStill image: 1 frame per 5 seconds\nSmall movements: 1 frame per second'
    },
    type: 'checkbox',
    default: false,
    advanced: true
  }, {
    name: 'prioritizePageLoadSpeed',
    label: 'Prioritize page load speed',
    description: 'Loads the ambient light after the page has loaded',
    type: 'checkbox',
    default: true,
    advanced: true
  }, {
    name: 'layoutPerformanceImprovements',
    label: 'YouTube responsiveness fixes',
    description: 'Improves the responsiveness of the webpage',
    questionMark: {
      title: `Some of the improvements on the /watch page include:
- Faster webpage resizing and scrolling (Most noticeable after you've loaded in more than 100 comments)
- Faster loadingtimes for comments and/or related videos
- Smoother timeline scrubbing (Most noticeable after you've loaded in more than 100 comments or with a livestream chat window open)
- Smoother livestream chat scrolling (and new messages will be appended quicker to the chat)
- Smoother playlist scrolling (Most noticeable in a playlist with more than 25 videos)
- Smoother dragging/re-ordering videos in a playlist (Most noticeable in a playlist with more than 25 videos)`
    },
    type: 'checkbox',
    default: true,
    advanced: true
  }, {
    name: 'debandingBlendMode',
    label: 'Optimize debanding for',
    questionMark: {
      title: "The normal blend mode is usefull to fix banding in dark colors on LCD's.\nBut on OLED's it's better to use the \"overlay\" blend mode to retain pure blacks."
    },
    type: 'list',
    default: 0,
    min: 0,
    max: 1,
    step: 1,
    snapPoints: [{
      value: 0,
      label: 'LCD (normal)'
    }, {
      value: 1,
      label: 'OLED (overlay)'
    }],
    manualinput: false,
    advanced: true,
    new: true
  }, {
    type: 'section',
    label: 'Page header',
    name: 'sectionOtherPageHeaderCollapsed',
    default: true,
    advanced: true
  }, {
    name: 'headerShadowSize',
    label: 'Shadows size',
    type: 'list',
    default: 0,
    min: 0,
    max: 100,
    step: 0.1
  }, {
    name: 'headerShadowOpacity',
    label: 'Shadows opacity',
    type: 'list',
    default: 30,
    min: 0,
    max: 100,
    step: 0.1
  }, {
    name: 'headerImagesOpacity',
    label: 'Images opacity',
    type: 'list',
    default: 100,
    min: 0,
    max: 100,
    step: 0.1
  }, {
    name: 'headerFillOpacity',
    label: 'Background opacity',
    description: 'Only applies when scrolled down',
    type: 'list',
    default: 100,
    min: -100,
    max: 100,
    step: 0.1,
    advanced: true
  }, {
    type: 'section',
    label: 'Page content',
    name: 'sectionOtherPageContentCollapsed',
    default: true,
    advanced: true
  }, {
    name: 'surroundingContentShadowSize',
    label: 'Shadows size',
    type: 'list',
    default: 15,
    min: 0,
    max: 100,
    step: 0.1
  }, {
    name: 'surroundingContentShadowOpacity',
    label: 'Shadows opacity',
    type: 'list',
    default: 30,
    min: 0,
    max: 100,
    step: 0.1
  }, {
    name: 'surroundingContentTextAndBtnOnly',
    label: 'Shadows on texts and buttons only',
    description: 'Decreases scrolling & video stutter',
    type: 'checkbox',
    advanced: true,
    default: true
  }, {
    name: 'surroundingContentImagesOpacity',
    label: 'Images opacity',
    type: 'list',
    default: 100,
    min: 0,
    max: 100,
    step: 0.1
  }, {
    name: 'surroundingContentFillOpacity',
    label: 'Buttons & boxes background opacity',
    type: 'list',
    default: 10,
    min: -100,
    max: 100,
    step: 0.1
  }, {
    name: 'pageBackgroundGreyness',
    label: 'Background greyness',
    type: 'list',
    default: 0,
    min: 0,
    max: 100,
    step: 0.1
  }, {
    name: 'immersiveTheaterView',
    label: 'Hide everything in theater mode',
    type: 'checkbox',
    default: false
  }, {
    name: 'relatedScrollbar',
    label: 'Related videos as scrollable list',
    description: 'Also improves scrolling through comments',
    type: 'checkbox',
    advanced: true,
    default: false
  }, {
    name: 'hideScrollbar',
    label: 'Hide scrollbar',
    type: 'checkbox',
    advanced: true,
    default: false
  }, {
    type: 'section',
    label: 'Video',
    name: 'sectionVideoResizingCollapsed',
    default: true,
    advanced: true
  }, {
    name: 'videoScale.SMALL',
    label: 'Size (in small view)',
    type: 'list',
    default: 100,
    min: 25,
    max: 200,
    step: 0.1,
    new: true
  }, {
    name: 'videoScale.THEATER',
    label: 'Size (in theater view)',
    type: 'list',
    default: 100,
    min: 25,
    max: 200,
    step: 0.1,
    new: true
  }, {
    name: 'videoScale.FULLSCREEN',
    label: 'Size (in fullscreen)',
    type: 'list',
    default: 100,
    min: 25,
    max: 200,
    step: 0.1,
    new: true
  }, {
    name: 'videoShadowSize',
    label: 'Shadow size',
    type: 'list',
    default: 0,
    min: 0,
    max: 100,
    step: 0.1
  }, {
    name: 'videoShadowOpacity',
    label: 'Shadow opacity',
    type: 'list',
    default: 50,
    min: 0,
    max: 100,
    step: 0.1
  }, {
    name: 'videoDebandingStrength',
    label: 'Debanding (noise)',
    questionMark: {
      title: 'Click for more information about debanding (noise /dithering).\nTip: Change the "Quality > Optimize debanding for" setting to "OLED" to retain pure blacks on OLED displays.',
      href: 'https://www.lifewire.com/what-is-dithering-4686105'
    },
    type: 'list',
    default: 0,
    min: 0,
    max: 100,
    step: 1,
    advanced: true
  }, {
    name: 'videoOverlayEnabled',
    label: 'Sync video with ambient light',
    questionMark: {
      title: 'Delays the video frames according to the ambient light frametimes.\nThis makes sure that that the ambient light is never out of sync with the video,\nbut it can introduce stuttering and/or dropped frames.'
    },
    type: 'checkbox',
    default: false,
    advanced: true
  }, {
    name: 'videoOverlaySyncThreshold',
    label: 'Sync video disable threshold',
    description: 'Disable when dropping % of frames',
    type: 'list',
    default: 5,
    min: 1,
    max: 100,
    step: 1,
    advanced: true
  }, {
    name: 'chromiumBugVideoJitterWorkaround',
    label: 'Video jitter workaround',
    description: 'Uses: CPU & GPU power',
    questionMark: {
      title: 'Chromium has a bug that jitters the video playback when your display \nhas a higher framerate than 60Hz. This workaround prevents the jittering \nby forcing the browser to run at the framerate of your display instead. \nClick the questionmark for more information about this bug in Chromium browsers.',
      href: 'https://github.com/WesselKroos/youtube-ambilight/issues/166'
    },
    type: 'checkbox',
    default: false,
    advanced: true
  }, {
    name: 'chromiumDirectVideoOverlayWorkaround',
    label: 'Video artifacts workaround',
    description: 'This workaround must be disabled for \nNVidia RTX Virtual Super Resolution (VSR)',
    questionMark: {
      title: `This workaround can fix several artifacts/bugs,
when videos are in hardware accelerated overlays (MPO).
Examples are: random black/white squares, flickering or a squeezed video.

Click on the questionmark for more and updated information about these artifacts/bugs.`,
      href: 'https://github.com/WesselKroos/youtube-ambilight/blob/master/TROUBLESHOOT.md#3-nvidia-rtx-video-super-resolution-vsr--nvidia-rtx-video-hdr-does-not-work'
    },
    type: 'checkbox',
    default: false,
    advanced: true
  }, {
    type: 'section',
    label: 'Remove black & colored bars',
    name: 'sectionHorizontalBarsCollapsed',
    default: true
  }, {
    name: 'detectHorizontalBarSizeEnabled',
    label: 'Remove black bars',
    description: 'Uses: CPU power',
    type: 'checkbox',
    default: false,
    defaultKey: 'B'
  }, {
    name: 'detectVerticalBarSizeEnabled',
    label: 'Remove black sidebars',
    description: 'Uses: CPU power',
    type: 'checkbox',
    default: false,
    defaultKey: 'V'
  }, {
    name: 'detectColoredHorizontalBarSizeEnabled',
    label: 'Detection: Remove colored bars',
    type: 'checkbox',
    default: false
  }, {
    name: 'detectHorizontalBarSizeOffsetPercentage',
    label: 'Detection: Offset',
    type: 'list',
    default: 0,
    min: -5,
    max: 5,
    step: 0.1,
    advanced: true
  }, {
    name: 'barSizeDetectionAverageHistorySize',
    label: 'Detection: Frames average',
    questionMark: {
      title: 'The amount of video frames to detect an average bar size from. \nA lower amount of frames results in a faster detection, \nbut does also increase the amount of inaccurate detections.'
    },
    type: 'list',
    default: 4,
    min: 1,
    max: 30,
    step: 1,
    advanced: true
  }, {
    name: 'barSizeDetectionAllowedElementsPercentage',
    label: 'Detection: Certainty threshold',
    questionMark: {
      title: 'At 10% only clear bars are removed.\nA higher percentage can also remove bars with some elements.\nAnd an even higher percentage can crop to a squared element in the center.'
    },
    type: 'list',
    default: 20,
    min: 10,
    max: 90,
    step: 10
  }, {
    name: 'barSizeDetectionAllowedUnevenBarsPercentage',
    label: 'Detection: Uneven threshold',
    questionMark: {
      title: 'Higher percentages detect a more uneven bar.\nFor example: A bar is uneven when the top bar is smaller than the bottem bar.\nBut with a high percentage you also increase the risk that straight objects or lines are seen as bars.'
    },
    type: 'list',
    default: 10,
    min: 1,
    max: 50,
    step: 1,
    advanced: true,
    new: true
  }, {
    name: 'horizontalBarsClipPercentage',
    label: 'Bar size',
    type: 'list',
    default: 0,
    min: 0,
    max: 40,
    step: 0.1,
    snapPoints: [{
      value: 8.7,
      label: 8
    }, {
      value: 12.3,
      label: 12,
      flip: true
    }, {
      value: 13.5,
      label: 13
    }],
    advanced: true
  }, {
    name: 'verticalBarsClipPercentage',
    label: 'Sidebars size',
    type: 'list',
    default: 0,
    min: 0,
    max: 40,
    step: 0.1,
    advanced: true
  }, {
    name: 'horizontalBarsClipPercentageReset',
    label: 'Reset bars next video',
    type: 'checkbox',
    default: true,
    advanced: true
  }, {
    name: 'detectVideoFillScaleEnabled',
    label: 'Fill video to removed bars',
    type: 'checkbox',
    default: false,
    defaultKey: 'H'
  }, {
    type: 'section',
    label: 'Filters',
    name: 'sectionImageAdjustmentCollapsed',
    default: true
  }, {
    name: 'brightness',
    label: 'Brightness',
    type: 'list',
    default: 100,
    min: 0,
    max: 200,
    step: 1
  }, {
    name: 'contrast',
    label: 'Contrast',
    type: 'list',
    default: 100,
    min: 0,
    max: 200,
    step: 1
  }, {
    name: 'vibrance',
    label: 'Colors',
    type: 'list',
    default: 108,
    min: 0,
    max: 200,
    step: 0.1
  }, {
    name: 'saturation',
    label: 'Saturation',
    type: 'list',
    default: 100,
    min: 0,
    max: 200,
    step: 1
  }, {
    type: 'section',
    label: 'HDR Filters',
    name: 'sectionHdrImageAdjustmentCollapsed',
    default: false,
    hdr: true
  }, {
    name: 'hdrBrightness',
    label: 'Brightness',
    type: 'list',
    default: 100,
    min: 0,
    max: 200,
    step: 1,
    hdr: true
  }, {
    name: 'hdrContrast',
    label: 'Contrast',
    type: 'list',
    default: 100,
    min: 0,
    max: 200,
    step: 1,
    hdr: true
  }, {
    name: 'hdrSaturation',
    label: 'Saturation',
    type: 'list',
    default: 100,
    min: 0,
    max: 200,
    step: 1,
    hdr: true
  }, {
    type: 'section',
    label: 'Directions',
    name: 'sectionDirectionsCollapsed',
    default: true,
    advanced: true
  }, {
    name: 'directionTopEnabled',
    label: 'Top',
    type: 'checkbox',
    default: true,
    advanced: true
  }, {
    name: 'directionRightEnabled',
    label: 'Right',
    type: 'checkbox',
    default: true,
    advanced: true
  }, {
    name: 'directionBottomEnabled',
    label: 'Bottom',
    type: 'checkbox',
    default: true,
    advanced: true
  }, {
    name: 'directionLeftEnabled',
    label: 'Left',
    type: 'checkbox',
    default: true,
    advanced: true
  }, {
    type: 'section',
    label: 'Ambient light',
    name: 'sectionAmbientlightCollapsed',
    default: false
  }, {
    name: 'blur2',
    label: 'Blur',
    description: 'Uses: GPU memory',
    type: 'list',
    default: 35,
    min: 0,
    max: 100,
    step: 0.1
  }, {
    name: 'edge',
    label: 'Edge size',
    description: 'To better see what changes: Turn the blur to 0%',
    type: 'list',
    default: 12,
    min: 2,
    max: 50,
    step: 0.1,
    advanced: true
  }, {
    name: 'spread',
    label: 'Spread',
    description: 'Uses: GPU power',
    type: 'list',
    default: 22,
    min: 0,
    max: 400,
    step: 0.1
  }, {
    name: 'spreadFadeStart',
    label: 'Spread fade start',
    type: 'list',
    default: 15,
    min: -50,
    max: 100,
    step: 0.1,
    advanced: true
  }, {
    name: 'spreadFadeCurve',
    label: 'Spread fade curve',
    description: 'To better see what changes: Turn the blur to 0%',
    type: 'list',
    default: 35,
    min: 1,
    max: 100,
    step: 1,
    advanced: true
  }, {
    name: 'debandingStrength',
    label: 'Debanding (noise)',
    questionMark: {
      title: 'Click for more information about (noise /dithering).\nTip: Change the "Quality > Optimize debanding for" setting to "OLED" to retain pure blacks on OLED displays.',
      href: 'https://www.lifewire.com/what-is-dithering-4686105'
    },
    type: 'list',
    default: 0,
    min: 0,
    max: 100,
    step: 1,
    advanced: true
  }, {
    name: 'frameFading',
    label: 'Fade in duration',
    description: 'Uses: GPU memory',
    questionMark: {
      title: 'Fading between changes in the ambient light'
    },
    type: 'list',
    default: 0,
    min: 0,
    max: 21.2,
    step: 0.02,
    manualinput: false
  }, {
    name: 'flickerReduction',
    label: 'Flicker reduction',
    questionMark: {
      title: 'Reduces flickering by limiting the speed at which brightness changes in the ambient light'
    },
    type: 'list',
    default: 0,
    min: 0,
    max: 100,
    step: 1,
    manualinput: false,
    advanced: true
  }, {
    name: 'frameBlending',
    label: 'Smooth motion (frame blending)',
    questionMark: {
      title: 'Click for more information about Frame blending',
      href: 'https://www.youtube.com/watch?v=m_wfO4fvH8M&t=81s'
    },
    description: 'Uses: GPU power. Also works with "Sync video"',
    type: 'checkbox',
    default: false
  }, {
    name: 'frameBlendingSmoothness',
    label: 'Smooth motion strength',
    type: 'list',
    default: 80,
    min: 0,
    max: 100,
    step: 1,
    advanced: true
  }, {
    name: 'fixedPosition',
    label: 'Fixed position',
    description: 'Ignores the scroll position of the page',
    type: 'checkbox',
    default: false,
    advanced: true
  }, {
    type: 'section',
    label: 'View modes',
    name: 'sectionViewsCollapsed',
    default: false,
    advanced: true
  }, {
    name: 'enableInViews',
    label: 'Enable in layouts',
    type: 'list',
    manualinput: false,
    default: 0,
    min: 0,
    max: 5,
    step: 1,
    snapPoints: [{
      value: 0,
      label: 'All'
    }, {
      value: 1,
      label: 'Small'
    }, {
      value: 2,
      hiddenLabel: 'Small & Theater'
    }, {
      value: 3,
      label: 'Theater'
    }, {
      value: 4,
      hiddenLabel: 'Theater & Fullscreen'
    }, {
      value: 5,
      label: 'Fullscreen'
    }]
  }, {
    name: 'enableInPictureInPicture',
    label: 'Picture in picture',
    type: 'checkbox',
    default: false,
    advanced: true
  }, {
    name: 'enableInEmbed',
    label: 'Embedded videos',
    type: 'checkbox',
    default: true,
    advanced: true
  }, {
    name: 'enableInVRVideos',
    label: 'VR/360 videos',
    type: 'checkbox',
    default: true,
    advanced: true
  }, {
    type: 'section',
    label: 'General',
    name: 'sectionGeneralCollapsed',
    default: false
  }, {
    name: 'theme',
    label: 'Appearance (theme)',
    type: 'list',
    manualinput: false,
    default: 1,
    min: -1,
    max: 1,
    step: 1,
    snapPoints: [{
      value: -1,
      label: 'Light'
    }, {
      value: 0,
      label: 'Default'
    }, {
      value: 1,
      label: 'Dark'
    }]
  }, {
    name: 'enabled',
    label: 'Enabled',
    type: 'checkbox',
    default: true,
    defaultKey: 'G'
  }];

  const PRESETS = {
    cinema: {
      id: 'cinema',
      name: 'Cinema Ultra',
      icon: '🎬',
      tagline: 'Glow luas, blur lembut & sinematik',
      settings: {
        blur2: 38,
        spread: 24,
        vibrance: 110,
        contrast: 100,
        brightness: 100,
        frameBlending: true,
        debanding: true,
        detectHorizontalBarSizeEnabled: true,
        detectVerticalBarSizeEnabled: true
      }
    },
    neon: {
      id: 'neon',
      name: 'Cyberpunk Neon',
      icon: '⚡',
      tagline: 'Vibrant +45%, kontras tinggi & tajam',
      settings: {
        blur2: 28,
        spread: 26,
        vibrance: 145,
        contrast: 118,
        brightness: 112,
        frameBlending: false,
        debanding: true
      }
    },
    cozy: {
      id: 'cozy',
      name: 'Cozy Amber',
      icon: '☕',
      tagline: 'Warm 2800K, lembut & nyaman di mata malam hari',
      settings: {
        blur2: 44,
        spread: 28,
        vibrance: 92,
        contrast: 94,
        brightness: 92,
        saturation: 88,
        frameBlending: true,
        debanding: true
      }
    },
    anime: {
      id: 'anime',
      name: 'Anime Pop',
      icon: '🌸',
      tagline: 'Warna pastel cerah & kontras tepi ekspresif',
      settings: {
        blur2: 26,
        spread: 24,
        vibrance: 155,
        contrast: 116,
        brightness: 112,
        saturation: 125,
        frameBlending: false,
        debanding: true
      }
    },
    space: {
      id: 'space',
      name: 'Deep Space',
      icon: '🌌',
      tagline: 'Black cutoff pekat dengan dynamic bloom meledak',
      settings: {
        blur2: 24,
        spread: 32,
        vibrance: 120,
        contrast: 135,
        brightness: 120,
        saturation: 110,
        frameBlending: true,
        debanding: true,
        detectHorizontalBarSizeEnabled: true,
        detectVerticalBarSizeEnabled: true
      }
    },
    synthwave: {
      id: 'synthwave',
      name: 'Retro Synthwave',
      icon: '📼',
      tagline: 'Estetika 80s neon magenta, cyan & punchy',
      settings: {
        blur2: 32,
        spread: 26,
        vibrance: 150,
        contrast: 122,
        brightness: 110,
        saturation: 135,
        frameBlending: false,
        debanding: true
      }
    },
    esports: {
      id: 'esports',
      name: 'Esports Arena',
      icon: '🎮',
      tagline: 'Zero lag 0ms, tajam & presisi saat gaming',
      settings: {
        blur2: 20,
        spread: 14,
        vibrance: 115,
        contrast: 108,
        brightness: 104,
        frameBlending: false,
        debanding: false,
        framerateLimit: 0
      }
    },
    oled: {
      id: 'oled',
      name: 'OLED Deep Night',
      icon: '🌙',
      tagline: 'Pure black & nyaman di ruangan gelap',
      settings: {
        blur2: 24,
        spread: 16,
        vibrance: 105,
        contrast: 105,
        brightness: 92,
        frameBlending: true,
        debanding: true
      }
    },
    eco: {
      id: 'eco',
      name: 'Smooth Eco',
      icon: '🍃',
      tagline: 'Hemat GPU/baterai, halus & sejuk (30 FPS)',
      settings: {
        blur2: 30,
        spread: 18,
        vibrance: 100,
        contrast: 100,
        brightness: 100,
        frameBlending: true,
        debanding: false,
        framerateLimit: 30
      }
    },
    aurora: {
      id: 'aurora',
      name: 'Vivid Aurora',
      icon: '🌈',
      tagline: 'Pancaran spektrum dinamis & pekat',
      settings: {
        blur2: 45,
        spread: 28,
        vibrance: 135,
        contrast: 108,
        brightness: 108,
        frameBlending: true,
        debanding: true
      }
    },
    vaporwave: {
      id: 'vaporwave',
      name: 'Vaporwave Dream',
      icon: '🔮',
      tagline: 'Estetika lo-fi dreamy, ungu pastel & pink saturasi 2.2x',
      settings: {
        blur2: 36,
        spread: 26,
        vibrance: 165,
        contrast: 110,
        brightness: 108,
        saturation: 155,
        frameBlending: true,
        debanding: true
      }
    },
    matrix: {
      id: 'matrix',
      name: 'Matrix Overdrive',
      icon: '🦠',
      tagline: 'Cyber terminal hijau neon, sepia & kontras tinggi',
      settings: {
        blur2: 28,
        spread: 22,
        vibrance: 170,
        contrast: 140,
        brightness: 105,
        saturation: 160,
        frameBlending: false,
        debanding: true
      }
    },
    bloodmoon: {
      id: 'bloodmoon',
      name: 'Blood Moon',
      icon: '🩸',
      tagline: 'Crimson dark bloom merah darah & kontras dramatis',
      settings: {
        blur2: 40,
        spread: 30,
        vibrance: 180,
        contrast: 138,
        brightness: 92,
        saturation: 175,
        frameBlending: true,
        debanding: true
      }
    },
    frost: {
      id: 'frost',
      name: 'Arctic Frost',
      icon: '❄️',
      tagline: 'Ice blue kristal dingin, sejuk & menenangkan',
      settings: {
        blur2: 35,
        spread: 22,
        vibrance: 130,
        contrast: 104,
        brightness: 115,
        saturation: 125,
        frameBlending: true,
        debanding: true
      }
    },
    imax: {
      id: 'imax',
      name: 'IMAX 70mm',
      icon: '🎞️',
      tagline: 'Skala layar raksasa 70mm, tone film hangat & auto-crop 21:9',
      settings: {
        blur2: 46,
        spread: 34,
        vibrance: 124,
        contrast: 112,
        brightness: 106,
        saturation: 108,
        frameBlending: true,
        debanding: true,
        detectHorizontalBarSizeEnabled: true
      }
    },
    solar: {
      id: 'solar',
      name: 'Solar Eclipse',
      icon: '☀️',
      tagline: 'Pancaran korona emas menyala, bloom terang & energi surya',
      settings: {
        blur2: 34,
        spread: 36,
        vibrance: 162,
        contrast: 126,
        brightness: 124,
        saturation: 142,
        frameBlending: true,
        debanding: true
      }
    },
    noir: {
      id: 'noir',
      name: 'Cyber Noir',
      icon: '🕵️',
      tagline: 'Kontras chiaroscuro pekat, saturasi rendah & atmosfer misterius',
      settings: {
        blur2: 22,
        spread: 18,
        vibrance: 55,
        contrast: 158,
        brightness: 86,
        saturation: 48,
        frameBlending: false,
        debanding: true,
        framerateLimit: 0,
        detectHorizontalBarSizeEnabled: true
      }
    },
    emerald: {
      id: 'emerald',
      name: 'Emerald Forest',
      icon: '🌲',
      tagline: 'Hijau zamrud mistis, blur lembut organik & nuansa hutan magis',
      settings: {
        blur2: 42,
        spread: 29,
        vibrance: 138,
        contrast: 108,
        brightness: 102,
        saturation: 128,
        frameBlending: true,
        debanding: true
      }
    },
    amethyst: {
      id: 'amethyst',
      name: 'Royal Amethyst',
      icon: '👑',
      tagline: 'Ungu royal velvet mewah, bayangan dalam & pendaran elegan',
      settings: {
        blur2: 40,
        spread: 27,
        vibrance: 142,
        contrast: 124,
        brightness: 96,
        saturation: 132,
        frameBlending: true,
        debanding: true
      }
    },
    lofi: {
      id: 'lofi',
      name: 'Lo-Fi Sunset',
      icon: '🌇',
      tagline: 'Golden hour hangat, kontras lembut & aura santai kafe senja',
      settings: {
        blur2: 48,
        spread: 31,
        vibrance: 114,
        contrast: 88,
        brightness: 98,
        saturation: 106,
        frameBlending: true,
        debanding: true
      }
    }
  };

  const GPU_TIER_ULTRA = 'ultra';
  const GPU_TIER_HIGH = 'high';
  const GPU_TIER_BALANCED = 'balanced';
  const GPU_TIER_ECO = 'eco';
  const PERFORMANCE_MODES = {
    eco: {
      id: 'eco',
      name: 'Hemat Baterai',
      icon: '🔋',
      badge: 'ECO SAVER',
      description: 'Batas 30 FPS, frame blending halus, beban GPU & baterai minimal.',
      settings: {
        framerateLimit: 30,
        blur2: 26,
        spread: 16,
        vibrance: 100,
        contrast: 100,
        brightness: 100,
        frameBlending: true,
        debanding: false
      }
    },
    moderate: {
      id: 'moderate',
      name: 'Moderate',
      icon: '⚖️',
      badge: 'BALANCED',
      description: 'Stabil 60 FPS, pendaran seimbang & tajam untuk penggunaan harian.',
      settings: {
        framerateLimit: 60,
        blur2: 35,
        spread: 22,
        vibrance: 108,
        contrast: 100,
        brightness: 100,
        frameBlending: true,
        debanding: true
      }
    },
    max: {
      id: 'max',
      name: 'Max Ultra',
      icon: '🚀',
      badge: 'MAX PERFORMANCE',
      description: 'Sinkronisasi monitor 120Hz/144Hz/240Hz, pendaran luas & fidelity tertinggi.',
      settings: {
        framerateLimit: 0,
        blur2: 40,
        spread: 26,
        vibrance: 115,
        contrast: 105,
        brightness: 105,
        frameBlending: true,
        debanding: true
      }
    }
  };
  let cachedHardwareInfo = null;
  async function detectHardware() {
    if (cachedHardwareInfo) return cachedHardwareInfo;
    let gpuRenderer = 'Standard GPU';
    let gpuVendor = 'Unknown';
    let isSoftware = false;
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (gl) {
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
        if (debugInfo) {
          gpuRenderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || gpuRenderer;
          gpuVendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) || gpuVendor;
        }
      }
    } catch (e) {
      console.warn('YouTube Glow Studio | Hardware detection error:', e);
    }
    let cleanRenderer = gpuRenderer.replace(/^ANGLE \(([^,]+),\s*/i, '').replace(/ANGLE Metal Renderer:\s*/i, '').replace(/\s*Direct3D.*$/i, '').replace(/\s*vs_.*$/i, '').replace(/,\s*OpenGL.*$/i, '').replace(/\)$/, '').trim();
    if (/apple/i.test(cleanRenderer)) {
      cleanRenderer = 'Apple Silicon (Metal)';
    } else if (/nvidia geforce\s*/i.test(cleanRenderer)) {
      cleanRenderer = cleanRenderer.replace(/nvidia geforce\s*/i, 'NVIDIA ');
    } else if (/amd radeon\s*/i.test(cleanRenderer)) {
      cleanRenderer = cleanRenderer.replace(/amd radeon\s*/i, 'AMD ');
    } else if (/intel.*(iris.*xe|uhd|hd)/i.test(cleanRenderer)) {
      cleanRenderer = cleanRenderer.replace(/Intel\(R\)\s*/i, 'Intel ').replace(/\s*Graphics/i, '');
    }
    if (/swiftshader|llvmpipe|software/i.test(gpuRenderer)) {
      isSoftware = true;
    }
    let tier = GPU_TIER_BALANCED;
    let tierLabel = 'Balanced Performance';
    let tierBadge = '✨ BALANCED';
    if (isSoftware) {
      tier = GPU_TIER_ECO;
      tierLabel = 'Software Renderer / Eco Mode';
      tierBadge = '🍃 ECO';
    } else if (/m[1-4]\s*(pro|max|ultra)|rtx\s*(30|40|50)|rx\s*(6[7-9]|7[0-9])|titan|radeon pro/i.test(cleanRenderer)) {
      tier = GPU_TIER_ULTRA;
      tierLabel = 'Ultra Enthusiast GPU';
      tierBadge = '🔥 ULTRA TIER';
    } else if (/apple\s*m[1-4]|gtx\s*(10|16|20)|rtx\s*20|rx\s*(5[5-9]|500|6600)|radeon rx|arc\s*a[57]/i.test(cleanRenderer)) {
      tier = GPU_TIER_HIGH;
      tierLabel = 'High Performance GPU';
      tierBadge = '⚡ HIGH TIER';
    } else if (/intel.*(hd|uhd)\s*(6|5|4)|adreno\s*(5|61)|mali-g5/i.test(cleanRenderer)) {
      tier = GPU_TIER_ECO;
      tierLabel = 'Integrated / Power Saver';
      tierBadge = '🍃 ECO TIER';
    }
    const refreshRate = await estimateRefreshRate();
    const battery = await getBatteryStatus();
    const cpuCores = navigator.hardwareConcurrency || 4;
    const deviceMemory = navigator.deviceMemory ? `${navigator.deviceMemory} GB` : '4+ GB';
    cachedHardwareInfo = {
      gpuRenderer: cleanRenderer,
      gpuRaw: gpuRenderer,
      gpuVendor,
      tier,
      tierLabel,
      tierBadge,
      refreshRate,
      battery,
      cpuCores,
      deviceMemory,
      isSoftware
    };
    return cachedHardwareInfo;
  }
  async function getBatteryStatus() {
    if (typeof navigator !== 'undefined' && navigator.getBattery) {
      try {
        const b = await navigator.getBattery();
        return {
          level: Math.round(b.level * 100),
          charging: b.charging,
          isLow: !b.charging && b.level <= 0.20
        };
      } catch {
        return null;
      }
    }
    return null;
  }
  function estimateRefreshRate() {
    return new Promise(resolve => {
      let frameCount = 0;
      let startTime = performance.now();
      function check(now) {
        frameCount++;
        if (frameCount < 30) {
          requestAnimationFrame(check);
        } else {
          const duration = now - startTime;
          const fps = Math.round(frameCount / duration * 1000);
          if (fps >= 220) resolve(240);else if (fps >= 135) resolve(144);else if (fps >= 110) resolve(120);else if (fps >= 85) resolve(90);else if (fps >= 70) resolve(75);else resolve(60);
        }
      }
      requestAnimationFrame(check);
    });
  }
  function getHardwareProfile(hardwareInfo) {
    const {
      tier,
      refreshRate,
      battery
    } = hardwareInfo;
    if (battery && battery.isLow) {
      return {
        mode: 'eco',
        ...PERFORMANCE_MODES.eco,
        qualityDescription: `🔋 Baterai Lemah (${battery.level}%) • Mode Hemat Baterai Aktif`
      };
    }
    if (tier === GPU_TIER_ULTRA) {
      return {
        mode: 'max',
        ...PERFORMANCE_MODES.max,
        qualityDescription: `🔥 Ultra GPU Terdeteksi • Sinkron ${refreshRate}Hz Display`
      };
    }
    if (tier === GPU_TIER_HIGH) {
      const mode = refreshRate >= 120 ? 'max' : 'moderate';
      return {
        mode,
        ...PERFORMANCE_MODES[mode],
        qualityDescription: `⚡ High Tier GPU • Mode ${PERFORMANCE_MODES[mode].name} (${refreshRate}Hz)`
      };
    }
    if (tier === GPU_TIER_ECO) {
      return {
        mode: 'eco',
        ...PERFORMANCE_MODES.eco,
        qualityDescription: '🍃 GPU Terintegrasi / Hemat Daya • Mode Hemat Baterai (30 FPS)'
      };
    }
    return {
      mode: 'moderate',
      ...PERFORMANCE_MODES.moderate,
      qualityDescription: '⚖️ Mode Moderate • Seimbang 60 FPS'
    };
  }

  var _chrome, _chrome$storage, _chrome$storage$sync, _chrome2, _chrome2$storage;
  const importExportStatus = document.querySelector('#importExportStatus');
  const importExportStatusDetails = document.querySelector('#importExportStatusDetails');
  let importWarnings = [];
  const importSettings = async (storageName, importJson) => {
    try {
      importExportStatus.textContent = '';
      importExportStatus.classList.remove('has-error');
      importExportStatusDetails.textContent = '';
      importExportStatusDetails.scrollTo(0, 0);
      const jsonString = await importJson();
      if (!jsonString) throw new Error('No settings found to import');
      let importedObject = JSON.parse(jsonString);
      if (typeof importedObject !== 'object') throw new Error('No settings found to import');
      if ('blur' in importedObject) {
        importedObject.blur2 = importedObject.blur;
        delete importedObject.blur;
      }
      importedObject = Object.keys(importedObject).sort().reduce((obj, key) => (obj[key] = importedObject[key], obj), {});
      const settings = {};
      for (const name in importedObject) {
        let value = importedObject[name];
        const setting = SettingsConfig.find(setting => setting.name === name);
        if (!setting) {
          importWarnings.push(`Skipped "${name}": ${JSON.stringify(value)}. This settings might have been removed or migrated to another name after an update.`);
          continue;
        }
        const {
          type,
          min = 0,
          step = 0.1,
          max
        } = setting;
        if (type === 'checkbox' || type === 'section') {
          if (typeof value !== 'boolean') {
            importWarnings.push(`Skipped "${name}": ${JSON.stringify(value)} is not a boolean.`);
            continue;
          }
        } else if (type === 'list') {
          if (typeof value !== 'number') {
            importWarnings.push(`Skipped "${name}": ${JSON.stringify(value)} is not a number.`);
            continue;
          }
          const valueRoundingLeft = (value - min) * 1000 % (step * 1000);
          if (valueRoundingLeft !== 0) {
            importWarnings.push(`Rounded down "${name}": ${JSON.stringify(value)} is not in steps of ${step}${min === undefined ? '' : ` from ${min}`}.`);
            value = Math.round(value * 1000 - valueRoundingLeft) / 1000;
          }
          if (min !== undefined && value < min) {
            importWarnings.push(`Clipped "${name}": ${JSON.stringify(value)} is lower than the minimum of ${min}.`);
            value = min;
          }
          if (max !== undefined && value > max) {
            importWarnings.push(`Clipped "${name}": ${JSON.stringify(value)} is higher than the maximum of ${max}.`);
            value = max;
          }
        }
        settings[`setting-${name}`] = value;
      }
      if (!Object.keys(settings).length) throw new Error('No settings found to import');
      await storage.set(settings);
      importExportStatus.textContent = `Imported ${Object.keys(settings).length} settings from ${storageName}.
(Refresh any open YouTube browser tabs to use the new settings.)${importWarnings.length ? `\n\nWith ${importWarnings.length} warnings:\n- ${importWarnings.join('\n- ')}` : ''}`;
      if (importWarnings.length) {
        importExportStatus.classList.add('has-error');
      }
      importWarnings = [];
      importExportStatusDetails.textContent = `View imported settings (Click to view)\nNote: The blur setting is internally converted to blur2\n\n${Object.keys(settings).map(key => `${key.substring('setting-'.length)}: ${JSON.stringify(settings[key])}`).join('\n')}`;
    } catch (ex) {
      console.error('Failed to import settings', ex);
      importExportStatus.classList.add('has-error');
      importExportStatus.textContent = `Failed to import settings: \n${ex === null || ex === void 0 ? void 0 : ex.message}`;
    }
  };
  const exportSettings = async (storageName, exportJson) => {
    try {
      importExportStatus.textContent = '';
      importExportStatus.classList.remove('has-error');
      importExportStatusDetails.textContent = '';
      importExportStatusDetails.scrollTo(0, 0);
      const storageData = await storage.get(null);
      let exportObject = {};
      const settings = Object.keys(storageData).filter(key => key.startsWith('setting-'));
      for (const key of settings) {
        const name = key.substring('setting-'.length);
        const existsInConfig = SettingsConfig.some(setting => setting.name === name);
        if (!existsInConfig) continue;
        exportObject[name] = storageData[key];
      }
      if (!Object.keys(exportObject).length) throw new Error('Nothing to export. All settings still have their default values.');
      if ('blur2' in exportObject) {
        exportObject.blur = exportObject.blur2;
        delete exportObject.blur2;
      }
      exportObject = Object.keys(exportObject).sort().reduce((obj, key) => (obj[key] = exportObject[key], obj), {});
      const jsonString = JSON.stringify(exportObject, null, 2);
      await exportJson(jsonString);
      importExportStatus.textContent = `Exported ${Object.keys(exportObject).length} settings to ${storageName}`;
      importExportStatusDetails.textContent = `View exported settings (Click to view)\n\n${Object.keys(exportObject).map(key => `${key}: ${JSON.stringify(exportObject[key])}`).join('\n')}`;
    } catch (ex) {
      console.error('Failed to export settings', ex);
      importExportStatus.classList.add('has-error');
      importExportStatus.textContent = `Failed to export settings: \n${ex === null || ex === void 0 ? void 0 : ex.message}`;
    }
  };
  const importFileButton = document.querySelector('#importFileBtn');
  const importFileInput = document.querySelector('[name="import-settings-file"]');
  on(importFileInput, 'change', async () => {
    if (!importFileInput.files.length) return;
    await importSettings('a file', async () => {
      return await new Promise((resolve, reject) => {
        try {
          const reader = new FileReader();
          on(reader, 'load', e => resolve(e.target.result));
          on(reader, 'error', () => reject(reader.error || new Error('Failed to read file')));
          reader.readAsText(importFileInput.files[0]);
        } catch (ex) {
          reject(ex);
        }
        importFileInput.value = '';
      });
    });
  });
  on(importFileButton, 'click', () => importFileInput.click());
  let exportedSettingsLink;
  const exportFileButton = document.querySelector('#exportFileBtn');
  on(exportFileButton, 'click', async () => {
    await exportSettings('', jsonString => {
      const blob = new Blob([jsonString], {
        type: 'text/plain'
      });
      const link = exportedSettingsLink = exportedSettingsLink ?? document.createElement('a');
      link.setAttribute('href', URL.createObjectURL(blob));
      link.setAttribute('download', 'ambient-light-for-youtube-settings.json');
      link.setAttribute('title', 'If the automatic download was blocked:\n1. Right click on this link \n2. Click on "Save link as..."');
      link.style.display = 'block';
      link.style.marginTop = '0';
      link.style.marginBottom = '4px';
      link.textContent = 'ambient-light-for-youtube-settings.json';
      importExportStatusDetails.parentElement.insertBefore(link, importExportStatusDetails);
      link.click();
    });
  });
  const importAccountButton = document.querySelector('#importAccountBtn');
  on(importAccountButton, 'click', async () => {
    await importSettings('cloud storage', async () => {
      return await syncStorage.get('settings');
    });
  });
  const exportAccountButton = document.querySelector('#exportAccountBtn');
  on(exportAccountButton, 'click', async () => {
    await exportSettings('cloud storage', async jsonString => {
      await syncStorage.set('settings', jsonString);
      await syncStorage.set('settings-date', new Date().toJSON());
    });
  });
  const importableAccountStatus = document.querySelector('#importableAccountStatus');
  const updateImportableAccountStatus = async () => {
    const jsonString = await syncStorage.get('settings-date');
    if (jsonString) {
      const settingsDate = new Date(jsonString);
      importableAccountStatus.textContent = `Last cloud storage export was on: ${settingsDate.toLocaleDateString()} at ${settingsDate.toLocaleTimeString()}`;
      importAccountButton.disabled = false;
    } else {
      importableAccountStatus.textContent = '';
      importAccountButton.disabled = true;
    }
  };
  updateImportableAccountStatus();
  if ((_chrome = chrome) !== null && _chrome !== void 0 && (_chrome$storage = _chrome.storage) !== null && _chrome$storage !== void 0 && (_chrome$storage$sync = _chrome$storage.sync) !== null && _chrome$storage$sync !== void 0 && _chrome$storage$sync.onChanged || (_chrome2 = chrome) !== null && _chrome2 !== void 0 && (_chrome2$storage = _chrome2.storage) !== null && _chrome2$storage !== void 0 && _chrome2$storage.onChanged) {
    syncStorage.addListener(updateImportableAccountStatus);
    on(window, 'beforeunload', () => {
      syncStorage.removeListener(updateImportableAccountStatus);
    });
  }
  let detectedHwInfo = null;
  const hwTierBadge = document.querySelector('#hwTierBadge');
  const hwGpuModel = document.querySelector('#hwGpuModel');
  const hwDisplayHz = document.querySelector('#hwDisplayHz');
  const hwCpuCores = document.querySelector('#hwCpuCores');
  const autoTuneBtn = document.querySelector('#autoTuneBtn');
  const autoTuneStatus = document.querySelector('#autoTuneStatus');
  detectHardware().then(info => {
    detectedHwInfo = info;
    if (hwTierBadge) hwTierBadge.textContent = info.tierBadge;
    if (hwGpuModel) hwGpuModel.textContent = info.gpuRenderer.slice(0, 28);
    if (hwDisplayHz) hwDisplayHz.textContent = `${info.refreshRate} Hz`;
    if (hwCpuCores) hwCpuCores.textContent = `${info.cpuCores} Cores`;
  });
  if (autoTuneBtn) {
    on(autoTuneBtn, 'click', async () => {
      if (!detectedHwInfo) detectedHwInfo = await detectHardware();
      const profile = getHardwareProfile(detectedHwInfo);
      try {
        const updates = {
          'setting-framerateLimit': profile.framerateLimit,
          'setting-blur2': profile.blur2,
          'setting-spread': profile.spread,
          'setting-vibrance': profile.vibrance,
          'setting-contrast': profile.contrast,
          'setting-brightness': profile.brightness,
          'setting-frameBlending': profile.frameBlending,
          'setting-debanding': profile.debanding
        };
        await storage.set(updates);
        const matchedPerfBtn = document.querySelector(`.perf-mode-btn[data-perf-mode="${profile.mode}"]`);
        if (matchedPerfBtn) {
          document.querySelectorAll('.perf-mode-btn').forEach(b => b.classList.remove('is-active'));
          matchedPerfBtn.classList.add('is-active');
        }
        if (autoTuneStatus) {
          autoTuneStatus.textContent = `✓ ${profile.qualityDescription}`;
          setTimeout(() => {
            autoTuneStatus.textContent = '';
          }, 5000);
        }
      } catch (err) {
        console.error('Failed to auto-tune hardware:', err);
      }
    });
  }
  const perfModeButtons = document.querySelectorAll('.perf-mode-btn');
  for (const btn of perfModeButtons) {
    on(btn, 'click', async () => {
      const modeKey = btn.dataset.perfMode;
      const mode = PERFORMANCE_MODES[modeKey];
      if (!mode) return;
      try {
        const updates = {};
        for (const [key, value] of Object.entries(mode.settings)) {
          updates[`setting-${key}`] = value;
        }
        await storage.set(updates);
        for (const b of perfModeButtons) {
          b.classList.remove('is-active');
          b.setAttribute('aria-pressed', 'false');
        }
        btn.classList.add('is-active');
        btn.setAttribute('aria-pressed', 'true');
        if (autoTuneStatus) {
          autoTuneStatus.textContent = `✓ Mode "${mode.name}" aktif! (${mode.description})`;
          setTimeout(() => {
            autoTuneStatus.textContent = '';
          }, 4000);
        }
      } catch (err) {
        console.error('Failed to apply performance mode', err);
      }
    });
  }
  const DEFAULT_PRESET = {
    blur2: 35,
    spread: 22,
    vibrance: 108,
    brightness: 100,
    contrast: 100,
    framerateLimit: 60,
    frameBlending: true,
    debanding: true
  };
  const PREVIEW_THEMES = {
    cinema: {
      badge: '🎬 Cinema Ultra',
      gradient: 'radial-gradient(circle, #38bdf8 0%, #818cf8 60%, transparent 100%)',
      screen: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #0f172a 100%)'
    },
    cozy: {
      badge: '☕ Cozy Amber',
      gradient: 'radial-gradient(circle, #f59e0b 0%, #d97706 60%, transparent 100%)',
      screen: 'linear-gradient(135deg, #451a03 0%, #78350f 50%, #1c1917 100%)'
    },
    anime: {
      badge: '🌸 Anime Pop',
      gradient: 'radial-gradient(circle, #ec4899 0%, #8b5cf6 60%, transparent 100%)',
      screen: 'linear-gradient(135deg, #831843 0%, #4c1d95 50%, #0f172a 100%)'
    },
    cyberpunk: {
      badge: '⚡ Cyberpunk Neon',
      gradient: 'radial-gradient(circle, #06b6d4 0%, #f43f5e 60%, transparent 100%)',
      screen: 'linear-gradient(135deg, #083344 0%, #4c0519 50%, #020617 100%)'
    },
    neon: {
      badge: '⚡ Cyberpunk Neon',
      gradient: 'radial-gradient(circle, #06b6d4 0%, #f43f5e 60%, transparent 100%)',
      screen: 'linear-gradient(135deg, #083344 0%, #4c0519 50%, #020617 100%)'
    },
    space: {
      badge: '🌌 Deep Space',
      gradient: 'radial-gradient(circle, #6366f1 0%, #3b82f6 60%, transparent 100%)',
      screen: 'linear-gradient(135deg, #1e1b4b 0%, #1e3a5f 50%, #020617 100%)'
    },
    synthwave: {
      badge: '📼 Retro 80s',
      gradient: 'radial-gradient(circle, #d946ef 0%, #06b6d4 60%, transparent 100%)',
      screen: 'linear-gradient(135deg, #701a75 0%, #164e63 50%, #09090b 100%)'
    },
    esports: {
      badge: '🎮 Esports Arena',
      gradient: 'radial-gradient(circle, #10b981 0%, #0ea5e9 60%, transparent 100%)',
      screen: 'linear-gradient(135deg, #064e3b 0%, #0c4a6e 50%, #020617 100%)'
    },
    oled: {
      badge: '🌙 OLED Deep Night',
      gradient: 'radial-gradient(circle, #475569 0%, #1e293b 60%, transparent 100%)',
      screen: 'linear-gradient(135deg, #0f172a 0%, #020617 50%, #000000 100%)'
    },
    eco: {
      badge: '🍃 Smooth Eco',
      gradient: 'radial-gradient(circle, #10b981 0%, #059669 60%, transparent 100%)',
      screen: 'linear-gradient(135deg, #064e3b 0%, #022c22 50%, #020617 100%)'
    },
    aurora: {
      badge: '🌈 Vivid Aurora',
      gradient: 'radial-gradient(circle, #10b981 0%, #8b5cf6 40%, #0ea5e9 70%, transparent 100%)',
      screen: 'linear-gradient(135deg, #064e3b 0%, #3b0764 50%, #082f49 100%)'
    },
    vaporwave: {
      badge: '🔮 Vaporwave Dream',
      gradient: 'radial-gradient(circle, #ec4899 0%, #a855f7 40%, #06b6d4 80%, transparent 100%)',
      screen: 'linear-gradient(135deg, #701a75 0%, #3b0764 50%, #083344 100%)'
    },
    matrix: {
      badge: '🦠 Matrix Overdrive',
      gradient: 'radial-gradient(circle, #22c55e 0%, #15803d 50%, #052e16 80%, transparent 100%)',
      screen: 'linear-gradient(135deg, #052e16 0%, #064e3b 50%, #000000 100%)'
    },
    bloodmoon: {
      badge: '🩸 Blood Moon',
      gradient: 'radial-gradient(circle, #dc2626 0%, #991b1b 50%, #450a0a 85%, transparent 100%)',
      screen: 'linear-gradient(135deg, #450a0a 0%, #7f1d1d 50%, #000000 100%)'
    },
    frost: {
      badge: '❄️ Arctic Frost',
      gradient: 'radial-gradient(circle, #38bdf8 0%, #0284c7 45%, #082f49 85%, transparent 100%)',
      screen: 'linear-gradient(135deg, #082f49 0%, #0369a1 50%, #0c4a6e 100%)'
    },
    imax: {
      badge: '🎞️ IMAX 70mm',
      gradient: 'radial-gradient(circle, #f59e0b 0%, #d97706 45%, #78350f 80%, transparent 100%)',
      screen: 'linear-gradient(135deg, #271506 0%, #78350f 50%, #0c0a09 100%)'
    },
    solar: {
      badge: '☀️ Solar Eclipse',
      gradient: 'radial-gradient(circle, #fde047 0%, #f97316 45%, #9a3412 80%, transparent 100%)',
      screen: 'linear-gradient(135deg, #431407 0%, #c2410c 45%, #09090b 100%)'
    },
    noir: {
      badge: '🕵️ Cyber Noir',
      gradient: 'radial-gradient(circle, #cbd5e1 0%, #475569 45%, #0f172a 85%, transparent 100%)',
      screen: 'linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #000000 100%)'
    },
    emerald: {
      badge: '🌲 Emerald Forest',
      gradient: 'radial-gradient(circle, #34d399 0%, #059669 45%, #064e3b 85%, transparent 100%)',
      screen: 'linear-gradient(135deg, #022c22 0%, #065f46 50%, #042f2e 100%)'
    },
    amethyst: {
      badge: '👑 Royal Amethyst',
      gradient: 'radial-gradient(circle, #c084fc 0%, #7e22ce 45%, #3b0764 85%, transparent 100%)',
      screen: 'linear-gradient(135deg, #2e1065 0%, #581c87 50%, #09090b 100%)'
    },
    lofi: {
      badge: '🌇 Lo-Fi Sunset',
      gradient: 'radial-gradient(circle, #fb923c 0%, #f472b6 45%, #6b21a8 85%, transparent 100%)',
      screen: 'linear-gradient(135deg, #7c2d12 0%, #831843 50%, #1e1b4b 100%)'
    },
    default: {
      badge: '🎬 Cinema Ultra (Default)',
      gradient: 'radial-gradient(circle, #38bdf8 0%, #818cf8 60%, transparent 100%)',
      screen: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #0f172a 100%)'
    }
  };

  const auraElem = document.querySelector('#previewAmbientAura');
  const badgeElem = document.querySelector('#previewPresetBadge');
  const screenContent = document.querySelector('.preview-screen-content');
  const screenMockup = document.querySelector('#previewScreenMockup');

  function updatePreviewPreset(key) {
    const theme = PREVIEW_THEMES[key] || PREVIEW_THEMES.cinema;
    if (badgeElem) badgeElem.textContent = theme.badge;
    if (auraElem) auraElem.style.background = theme.gradient;
    if (screenContent) screenContent.style.background = theme.screen;
  }

  const presetButtons = document.querySelectorAll('.preset-btn');
  const presetFeedback = document.querySelector('#presetFeedback');
  const CUSTOM_SETTINGS_STORAGE_KEY = 'customUserSettingsProfile';
  const EXTRA_SETTING_DEFAULTS = {
    'setting-layoutMode': 'default',
    'setting-cinemaVideoFilter': 'none',
    'setting-homepageGlowEnabled': true,
    'setting-homepageAuraStyle': 'aurora'
  };
  const INTERNAL_SETTING_KEYS = new Set(['setting-webGLCrash', 'setting-webGLCrashVersion']);
  const saveCustomSettingsButton = document.querySelector('#saveCustomSettingsBtn');
  const applyCustomSettingsButton = document.querySelector('#applyCustomSettingsBtn');
  const resetAllSettingsButton = document.querySelector('#resetAllSettingsBtn');

  function isCustomSettingsProfile(profile) {
    return profile && profile.version === 1 && profile.settings && typeof profile.settings === 'object' && !Array.isArray(profile.settings) && Object.keys(profile.settings).some(key => key.startsWith('setting-'));
  }

  function showPresetFeedback(message, hasError = false) {
    if (!presetFeedback) return;
    presetFeedback.textContent = message;
    presetFeedback.classList.toggle('has-error', hasError);
    presetFeedback.classList.add('visible');
  }

  storage.get(CUSTOM_SETTINGS_STORAGE_KEY, true).then(profile => {
    if (applyCustomSettingsButton) applyCustomSettingsButton.disabled = !isCustomSettingsProfile(profile);
  }).catch(ex => {
    console.error('Failed to load custom settings profile', ex);
    showPresetFeedback(`Gagal memuat pengaturan custom: ${ex.message}`, true);
  });

  on(saveCustomSettingsButton, 'click', async () => {
    try {
      const current = await storage.get(null, true);
      const settings = {};
      for (const [key, value] of Object.entries(current)) {
        if (key.startsWith('setting-') && key !== 'setting-activePresetId' && !INTERNAL_SETTING_KEYS.has(key)) {
          settings[key] = value;
        }
      }
      for (const setting of SettingsConfig) {
        if (setting.name && settings[`setting-${setting.name}`] === undefined) {
          settings[`setting-${setting.name}`] = setting.default;
        }
      }
      Object.assign(settings, Object.fromEntries(Object.entries(EXTRA_SETTING_DEFAULTS).filter(([key]) => settings[key] === undefined)));
      const smartLightConfig = current.smartLightConfig || { enabled: false, driver: 'wled', host: '', hueApiKey: '', hueLightId: '1' };
      await storage.set({
        [CUSTOM_SETTINGS_STORAGE_KEY]: {
          version: 1,
          savedAt: new Date().toISOString(),
          settings,
          smartLightConfig
        }
      }, undefined, true);
      if (applyCustomSettingsButton) applyCustomSettingsButton.disabled = false;
      showPresetFeedback('✓ Pengaturan custom berhasil disimpan di penyimpanan lokal browser ini.');
    } catch (ex) {
      console.error('Failed to save custom settings', ex);
      showPresetFeedback(`Gagal menyimpan pengaturan custom: ${ex.message}`, true);
    }
  });

  on(applyCustomSettingsButton, 'click', async () => {
    try {
      const profile = await storage.get(CUSTOM_SETTINGS_STORAGE_KEY, true);
      if (!isCustomSettingsProfile(profile)) throw new Error('Profil custom belum tersedia atau tidak valid.');
      const updates = Object.fromEntries(Object.entries(profile.settings).filter(([key]) => key.startsWith('setting-')));
      if (profile.smartLightConfig && typeof profile.smartLightConfig === 'object') {
        updates.smartLightConfig = profile.smartLightConfig;
      }
      await storage.set(updates, undefined, true);
      showPresetFeedback('✓ Pengaturan custom diterapkan. Halaman pengaturan akan dimuat ulang.');
      setTimeout(() => window.location.reload(), 1200);
    } catch (ex) {
      console.error('Failed to apply custom settings', ex);
      showPresetFeedback(`Gagal menerapkan pengaturan custom: ${ex.message}`, true);
    }
  });

  on(resetAllSettingsButton, 'click', async () => {
    if (!window.confirm('Reset semua pengaturan ke default, termasuk konfigurasi lampu? Profil custom yang tersimpan tetap tersedia.')) return;
    try {
      const current = await storage.get(null, true);
      const defaults = Object.fromEntries(SettingsConfig.filter(setting => setting.name).map(setting => [`setting-${setting.name}`, setting.default]));
      Object.assign(defaults, EXTRA_SETTING_DEFAULTS, {
        smartLightConfig: { enabled: false, driver: 'wled', host: '', hueApiKey: '', hueLightId: '1' }
      });
      const keysToRemove = Object.keys(current).filter(key => key.startsWith('setting-') && !INTERNAL_SETTING_KEYS.has(key) && !Object.hasOwn(defaults, key));
      await storage.set(defaults, undefined, true);
      await Promise.all(keysToRemove.map(key => storage.set(key, undefined, true)));
      showPresetFeedback('✓ Semua pengaturan dikembalikan ke default. Halaman pengaturan akan dimuat ulang.');
      setTimeout(() => window.location.reload(), 1200);
    } catch (ex) {
      console.error('Failed to reset settings', ex);
      showPresetFeedback(`Gagal mereset pengaturan: ${ex.message}`, true);
    }
  });

  for (const btn of presetButtons) {
    btn.setAttribute('aria-pressed', btn.classList.contains('active') ? 'true' : 'false');
  }
  for (const btn of presetButtons) {
    on(btn, 'click', async () => {
      var _PRESETS$presetKey;
      const presetKey = btn.dataset.preset;
      updatePreviewPreset(presetKey);
      const presetData = presetKey === 'default' ? DEFAULT_PRESET : (_PRESETS$presetKey = PRESETS[presetKey]) === null || _PRESETS$presetKey === void 0 ? void 0 : _PRESETS$presetKey.settings;
      if (!presetData) return;
      try {
        const updates = {};
        for (const [key, value] of Object.entries(presetData)) {
          updates[`setting-${key}`] = value;
        }
        updates['setting-activePresetId'] = presetKey;
        await storage.set(updates);
        try {
          if (typeof chrome !== 'undefined' && chrome.tabs) {
            chrome.tabs.query({}, tabs => {
              if (!tabs) return;
              for (const tab of tabs) {
                chrome.tabs.sendMessage(tab.id, {
                  type: 'APPLY_PRESET_ON_THE_FLY',
                  presetId: presetKey,
                  settings: presetData
                }).catch(() => {});
              }
            });
          }
          if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
            chrome.runtime.sendMessage({
              type: 'APPLY_PRESET_ON_THE_FLY',
              presetId: presetKey,
              settings: presetData
            }).catch(() => {});
          }
        } catch (e) {}
        for (const other of presetButtons) {
          other.classList.remove('active');
          other.setAttribute('aria-pressed', 'false');
        }
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        if (presetFeedback) {
          var _btn$querySelector;
          const name = ((_btn$querySelector = btn.querySelector('.preset-name')) === null || _btn$querySelector === void 0 ? void 0 : _btn$querySelector.textContent) || presetKey;
          presetFeedback.textContent = `✓ Preset "${name}" langsung aktif secara On-the-Fly!`;
          presetFeedback.classList.remove('has-error');
          presetFeedback.classList.add('visible');
          setTimeout(() => {
            presetFeedback.classList.remove('visible');
          }, 3500);
        }
      } catch (ex) {
        console.error('Failed to apply preset', ex);
        if (presetFeedback) {
          presetFeedback.textContent = `Gagal menerapkan preset: ${ex === null || ex === void 0 ? void 0 : ex.message}`;
          presetFeedback.classList.add('has-error');
          presetFeedback.classList.add('visible');
        }
      }
    });
  }
  const audioToggle = document.querySelector('#toggleAudioReactive');
  const videoBeatPulseToggle = document.querySelector('#toggleVideoBeatPulse');
  const nightToggle = document.querySelector('#toggleNightShift');
  const cropToggle = document.querySelector('#toggleLetterboxCrop');
  const crtToggle = document.querySelector('#toggleCrtScanlines');
  const vignetteToggle = document.querySelector('#toggleCinemaVignette');

  function syncPreviewEffects() {
    if (auraElem && audioToggle) {
      auraElem.classList.toggle('is-audio-reactive', audioToggle.checked);
    }
    if (auraElem && nightToggle) {
      auraElem.style.filter = nightToggle.checked ? 'blur(30px) sepia(0.35) hue-rotate(-12deg)' : 'blur(28px)';
    }
    if (screenMockup && cropToggle) {
      screenMockup.classList.toggle('preview-letterbox-active', cropToggle.checked);
    }
    if (screenMockup && crtToggle) {
      screenMockup.classList.toggle('preview-crt-active', crtToggle.checked);
    }
    if (screenMockup && vignetteToggle) {
      screenMockup.classList.toggle('preview-vignette-active', vignetteToggle.checked);
    }
  }

  const pauseBreathingToggle = document.querySelector('#togglePauseBreathing');
  const interactiveMouseToggle = document.querySelector('#toggleInteractiveMouse');
  const stickyMiniPlayerToggle = document.querySelector('#toggleStickyMiniPlayer');
  const particlesToggle = document.querySelector('#toggleParticles');
  const kickBurstToggle = document.querySelector('#toggleKickBurst');
  const anamorphicFlareToggle = document.querySelector('#toggleAnamorphicFlare');
  const ecoGpuDynamicToggle = document.querySelector('#toggleEcoGpuDynamic');

  storage.get(['setting-audioReactive', 'setting-videoBeatPulse', 'setting-nightShift', 'setting-smartLetterboxCrop', 'setting-crtScanlines', 'setting-cinemaVignette', 'setting-pauseAmbientBreathing', 'setting-interactiveMouseGlow', 'setting-stickyMiniPlayer', 'setting-starlightParticles', 'setting-audioKickBurst', 'setting-anamorphicFlare', 'setting-ecoGpuDynamic']).then(stored => {
    if (audioToggle) audioToggle.checked = !!stored['setting-audioReactive'];
    if (videoBeatPulseToggle) videoBeatPulseToggle.checked = !!stored['setting-videoBeatPulse'];
    if (nightToggle) nightToggle.checked = !!stored['setting-nightShift'];
    if (cropToggle) cropToggle.checked = stored['setting-smartLetterboxCrop'] !== false;
    if (crtToggle) crtToggle.checked = !!stored['setting-crtScanlines'];
    if (vignetteToggle) vignetteToggle.checked = !!stored['setting-cinemaVignette'];
    if (pauseBreathingToggle) pauseBreathingToggle.checked = stored['setting-pauseAmbientBreathing'] !== false;
    if (interactiveMouseToggle) interactiveMouseToggle.checked = !!stored['setting-interactiveMouseGlow'];
    if (stickyMiniPlayerToggle) stickyMiniPlayerToggle.checked = stored['setting-stickyMiniPlayer'] !== false;
    if (particlesToggle) particlesToggle.checked = stored['setting-starlightParticles'] !== false;
    if (kickBurstToggle) kickBurstToggle.checked = stored['setting-audioKickBurst'] !== false;
    if (anamorphicFlareToggle) anamorphicFlareToggle.checked = !!stored['setting-anamorphicFlare'];
    if (ecoGpuDynamicToggle) ecoGpuDynamicToggle.checked = stored['setting-ecoGpuDynamic'] !== false;
    syncPreviewEffects();
  });
  particlesToggle?.addEventListener('change', async () => {
    await storage.set('setting-starlightParticles', particlesToggle.checked);
  });
  kickBurstToggle?.addEventListener('change', async () => {
    await storage.set('setting-audioKickBurst', kickBurstToggle.checked);
  });
  anamorphicFlareToggle?.addEventListener('change', async () => {
    await storage.set('setting-anamorphicFlare', anamorphicFlareToggle.checked);
  });
  ecoGpuDynamicToggle?.addEventListener('change', async () => {
    await storage.set('setting-ecoGpuDynamic', ecoGpuDynamicToggle.checked);
  });
  pauseBreathingToggle?.addEventListener('change', async () => {
    await storage.set('setting-pauseAmbientBreathing', pauseBreathingToggle.checked);
  });
  interactiveMouseToggle?.addEventListener('change', async () => {
    await storage.set('setting-interactiveMouseGlow', interactiveMouseToggle.checked);
  });
  stickyMiniPlayerToggle?.addEventListener('change', async () => {
    await storage.set('setting-stickyMiniPlayer', stickyMiniPlayerToggle.checked);
  });
  audioToggle === null || audioToggle === void 0 ? void 0 : audioToggle.addEventListener('change', async () => {
    syncPreviewEffects();
    await storage.set('setting-audioReactive', audioToggle.checked);
  });
  videoBeatPulseToggle === null || videoBeatPulseToggle === void 0 ? void 0 : videoBeatPulseToggle.addEventListener('change', async () => {
    await storage.set('setting-videoBeatPulse', videoBeatPulseToggle.checked);
  });
  nightToggle === null || nightToggle === void 0 ? void 0 : nightToggle.addEventListener('change', async () => {
    syncPreviewEffects();
    await storage.set('setting-nightShift', nightToggle.checked);
  });
  cropToggle === null || cropToggle === void 0 ? void 0 : cropToggle.addEventListener('change', async () => {
    syncPreviewEffects();
    const val = cropToggle.checked;
    await storage.set({
      'setting-smartLetterboxCrop': val,
      'setting-detectHorizontalBarSizeEnabled': val,
      'setting-detectVerticalBarSizeEnabled': val,
      'setting-detectColoredHorizontalBarSizeEnabled': val
    });
  });
  crtToggle === null || crtToggle === void 0 ? void 0 : crtToggle.addEventListener('change', async () => {
    syncPreviewEffects();
    await storage.set('setting-crtScanlines', crtToggle.checked);
  });
  vignetteToggle === null || vignetteToggle === void 0 ? void 0 : vignetteToggle.addEventListener('change', async () => {
    syncPreviewEffects();
    await storage.set('setting-cinemaVignette', vignetteToggle.checked);
  });

  // Smart Room Light Controls
  const smartLightToggle = document.querySelector('#toggleSmartLight');
  const smartLightDriver = document.querySelector('#smartLightDriver');
  const smartLightHost = document.querySelector('#smartLightHost');
  const smartLightHueKey = document.querySelector('#smartLightHueKey');
  const hueKeyRow = document.querySelector('#hueKeyRow');
  const smartLightTestBtn = document.querySelector('#smartLightTestBtn');
  const smartLightStatusText = document.querySelector('#smartLightStatusText');
  const smartLightStatusBadge = document.querySelector('#smartLightStatusBadge');

  chrome.storage.local.get(['smartLightConfig']).then(stored => {
    const cfg = stored.smartLightConfig || { enabled: false, driver: 'wled', host: '', hueApiKey: '' };
    if (smartLightToggle) smartLightToggle.checked = !!cfg.enabled;
    if (smartLightDriver) smartLightDriver.value = cfg.driver || 'wled';
    if (smartLightHost) smartLightHost.value = cfg.host || '';
    if (smartLightHueKey) smartLightHueKey.value = cfg.hueApiKey || '';
    if (hueKeyRow) hueKeyRow.style.display = cfg.driver === 'hue' ? 'flex' : 'none';
    if (smartLightStatusBadge) {
      smartLightStatusBadge.textContent = cfg.enabled ? 'ONLINE' : 'STANDBY';
      smartLightStatusBadge.style.color = cfg.enabled ? '#10b981' : '';
    }
  });

  async function saveSmartLightConfig() {
    const cfg = {
      enabled: smartLightToggle ? smartLightToggle.checked : false,
      driver: smartLightDriver ? smartLightDriver.value : 'wled',
      host: smartLightHost ? smartLightHost.value.trim() : '',
      hueApiKey: smartLightHueKey ? smartLightHueKey.value.trim() : '',
      hueLightId: '1'
    };
    await chrome.storage.local.set({ smartLightConfig: cfg });
    await storage.set('setting-smartLightEnabled', cfg.enabled);
    if (smartLightStatusBadge) {
      smartLightStatusBadge.textContent = cfg.enabled ? 'ONLINE' : 'STANDBY';
      smartLightStatusBadge.style.color = cfg.enabled ? '#10b981' : '';
    }
  }

  smartLightDriver === null || smartLightDriver === void 0 ? void 0 : smartLightDriver.addEventListener('change', () => {
    if (hueKeyRow) hueKeyRow.style.display = smartLightDriver.value === 'hue' ? 'flex' : 'none';
    saveSmartLightConfig();
  });

  smartLightHost === null || smartLightHost === void 0 ? void 0 : smartLightHost.addEventListener('change', saveSmartLightConfig);
  smartLightHueKey === null || smartLightHueKey === void 0 ? void 0 : smartLightHueKey.addEventListener('change', saveSmartLightConfig);
  smartLightToggle === null || smartLightToggle === void 0 ? void 0 : smartLightToggle.addEventListener('change', saveSmartLightConfig);

  smartLightTestBtn === null || smartLightTestBtn === void 0 ? void 0 : smartLightTestBtn.addEventListener('click', async () => {
    if (!smartLightHost || !smartLightHost.value.trim()) {
      if (smartLightStatusText) {
        smartLightStatusText.textContent = 'Masukkan alamat IP perangkat terlebih dahulu!';
        smartLightStatusText.style.color = '#ef4444';
      }
      return;
    }
    await saveSmartLightConfig();

    if (smartLightStatusText) {
      smartLightStatusText.textContent = 'Menguji koneksi...';
      smartLightStatusText.style.color = '#38bdf8';
    }

    try {
      if (chrome.permissions && chrome.permissions.request) {
        await chrome.permissions.request({
          origins: ['http://*/*', 'https://*/*']
        });
      }
    } catch (e) {}

    chrome.runtime.sendMessage({ type: 'TEST_SMART_LIGHT' }, res => {
      if (chrome.runtime.lastError || !res || !res.success) {
        if (smartLightStatusText) {
          smartLightStatusText.textContent = 'Gagal: ' + ((res && res.message) || (chrome.runtime.lastError && chrome.runtime.lastError.message) || 'Tidak dapat terhubung');
          smartLightStatusText.style.color = '#ef4444';
        }
      } else {
        if (smartLightStatusText) {
          smartLightStatusText.textContent = res.message;
          smartLightStatusText.style.color = '#10b981';
        }
      }
    });
  });

  // ==========================================
  // THEATER LAYOUT OVERRIDES (Netflix / Kodi / Apple TV / Zen)
  // ==========================================
  const layoutButtons = document.querySelectorAll('.layout-tile-btn');
  const layoutActiveBadge = document.querySelector('#layoutActiveBadge');
  const LAYOUT_LABELS = {
    default: 'STANDAR YOUTUBE',
    netflix: '🍿 NETFLIX CINEMA',
    kodi: '🛋️ KODI 10FT CENTER',
    appletv: '🍏 APPLE TV+ GLASS',
    zen: '🧘 ZEN MINIMALIST'
  };

  storage.get(['setting-layoutMode']).then(stored => {
    const active = (stored && stored['setting-layoutMode']) || 'default';
    layoutButtons.forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.layout === active);
    });
    if (layoutActiveBadge) {
      layoutActiveBadge.textContent = LAYOUT_LABELS[active] || 'STANDAR YOUTUBE';
    }
  });

  layoutButtons.forEach(btn => {
    btn.addEventListener('click', async () => {
      const mode = btn.dataset.layout || 'default';
      layoutButtons.forEach(other => other.classList.remove('is-active'));
      btn.classList.add('is-active');
      if (layoutActiveBadge) {
        layoutActiveBadge.textContent = LAYOUT_LABELS[mode] || 'STANDAR YOUTUBE';
      }
      await storage.set('setting-layoutMode', mode);
    });
  });

  // ==========================================
  // CINEMATIC VIDEO FILTER OVERRIDES (Noir / Cyberpunk / Amber)
  // ==========================================
  const filterButtons = document.querySelectorAll('.filter-tile-btn');
  const filterActiveBadge = document.querySelector('#filterActiveBadge');
  const FILTER_LABELS = {
    none: 'OFF (NORMAL)',
    noir: '🎞️ NOIR FILM B&W',
    cyberpunk: '⚡ CYBERPUNK VIVID',
    amber: '☕ WARM AMBER'
  };

  storage.get(['setting-cinemaVideoFilter']).then(stored => {
    const active = (stored && stored['setting-cinemaVideoFilter']) || 'none';
    filterButtons.forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.filter === active);
    });
    if (filterActiveBadge) {
      filterActiveBadge.textContent = FILTER_LABELS[active] || 'OFF (NORMAL)';
    }
  });

  filterButtons.forEach(btn => {
    btn.addEventListener('click', async () => {
      const filter = btn.dataset.filter || 'none';
      filterButtons.forEach(other => other.classList.remove('is-active'));
      btn.classList.add('is-active');
      if (filterActiveBadge) {
        filterActiveBadge.textContent = FILTER_LABELS[filter] || 'OFF (NORMAL)';
      }
      await storage.set('setting-cinemaVideoFilter', filter);
    });
  });

  // ==========================================
  // YOUTUBE HOMEPAGE & GLOBAL LIQUID GLASS UI
  // ==========================================
  const toggleHomepageGlow = document.querySelector('#toggleHomepageGlow');
  const homepageGlowBadge = document.querySelector('#homepageGlowBadge');
  const auraButtons = document.querySelectorAll('.aura-tile-btn');

  storage.get(['setting-homepageGlowEnabled', 'setting-homepageAuraStyle']).then(stored => {
    const isEnabled = !stored || stored['setting-homepageGlowEnabled'] !== false;
    const activeAura = (stored && stored['setting-homepageAuraStyle']) || 'aurora';
    
    if (toggleHomepageGlow) toggleHomepageGlow.checked = isEnabled;
    if (homepageGlowBadge) {
      homepageGlowBadge.textContent = isEnabled ? 'AKTIF' : 'NONAKTIF';
      homepageGlowBadge.style.background = isEnabled ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)';
      homepageGlowBadge.style.color = isEnabled ? '#34d399' : '#f87171';
    }

    auraButtons.forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.aura === activeAura);
    });
  });

  if (toggleHomepageGlow) {
    toggleHomepageGlow.addEventListener('change', async () => {
      const isEnabled = toggleHomepageGlow.checked;
      if (homepageGlowBadge) {
        homepageGlowBadge.textContent = isEnabled ? 'AKTIF' : 'NONAKTIF';
        homepageGlowBadge.style.background = isEnabled ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)';
        homepageGlowBadge.style.color = isEnabled ? '#34d399' : '#f87171';
      }
      await storage.set('setting-homepageGlowEnabled', isEnabled);
    });
  }

  auraButtons.forEach(btn => {
    btn.addEventListener('click', async () => {
      const aura = btn.dataset.aura || 'aurora';
      auraButtons.forEach(other => other.classList.remove('is-active'));
      btn.classList.add('is-active');
      await storage.set('setting-homepageAuraStyle', aura);
    });
  });

})();
//# sourceMappingURL=options.js.map
