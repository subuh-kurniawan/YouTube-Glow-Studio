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


  const browsersUAList = [{
    ua: 'Firefox',
    name: 'Firefox'
  }, {
    ua: 'OPR',
    name: 'Opera'
  }, {
    ua: 'Edg',
    name: 'Edge'
  }, {
    ua: 'Chrome',
    name: 'Chrome'
  }];
  const getBrowser = () => {
    try {
      const ua = globalThis.navigator.userAgent;
      const browser = browsersUAList.find(browser => ua.indexOf(browser.ua) >= 0);
      return browser ? browser.name : '';
    } catch {
      return null;
    }
  };

  chrome.runtime.onInstalled.addListener(function (details) {
    if (details.reason !== 'install' && details.reason !== 'update') return;
    if (chrome.runtime.setUninstallURL) {
      chrome.runtime.setUninstallURL('');
    }
    if (details.reason === 'install' && getBrowser() === 'Firefox') {
      chrome.runtime.openOptionsPage();
    }
  });
  // ========================================================
  // Smart Room Light Bridge (WLED & Philips Hue REST)
  // ========================================================
  class SmartLightBridge {
    constructor() {
      this.inFlight = false;
      this.pendingFrame = null;
      this.config = null;
      this.loadConfig();
    }

    async loadConfig() {
      try {
        const stored = await chrome.storage.local.get(['smartLightConfig']);
        this.config = stored.smartLightConfig || {
          enabled: false,
          driver: 'wled',
          host: '',
          hueApiKey: '',
          hueLightId: '1'
        };
      } catch (e) {
        this.config = null;
      }
    }

    enqueueFrame(frame) {
      if (!this.config || !this.config.enabled || !this.config.host) return;
      this.pendingFrame = frame;
      if (!this.inFlight) this.flush();
    }

    async flush() {
      if (this.inFlight || !this.pendingFrame) return;
      this.inFlight = true;
      while (this.pendingFrame) {
        const frame = this.pendingFrame;
        this.pendingFrame = null;
        try {
          if (this.config.driver === 'wled') {
            await this.pushWLED(frame);
          } else if (this.config.driver === 'hue') {
            await this.pushHue(frame);
          }
        } catch (err) {
          // Ignore network latency / drops to maintain smooth playback
        }
      }
      this.inFlight = false;
    }

    async pushWLED(frame) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 250);
      try {
        const topHex = rgbToHex(frame.zoneColors.top);
        const rightHex = rgbToHex(frame.zoneColors.right);
        const bottomHex = rgbToHex(frame.zoneColors.bottom);
        const leftHex = rgbToHex(frame.zoneColors.left);
        await fetch(`http://${this.config.host}/json/state`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            on: true,
            bri: frame.brightness || 160,
            transition: 1,
            seg: [{ id: 0, i: [0, 8, topHex, 8, 16, rightHex, 16, 24, bottomHex, 24, 32, leftHex] }]
          }),
          signal: controller.signal
        });
      } finally {
        clearTimeout(timer);
      }
    }

    async pushHue(frame) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 250);
      try {
        const avg = frame.zoneColors.bottom;
        const { x, y, bri } = rgbToHueXY(avg[0], avg[1], avg[2]);
        const lightId = this.config.hueLightId || '1';
        await fetch(`http://${this.config.host}/api/${this.config.hueApiKey}/lights/${lightId}/state`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            on: true,
            xy: [x, y],
            bri: Math.min(254, Math.max(1, Math.round((frame.brightness / 255) * bri))),
            transitiontime: 1
          }),
          signal: controller.signal
        });
      } finally {
        clearTimeout(timer);
      }
    }
  }

  function rgbToHex(rgb) {
    if (!rgb) return 'FFFFFF';
    return rgb.map(x => {
      const hex = Math.min(255, Math.max(0, x)).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    }).join('').toUpperCase();
  }

  function rgbToHueXY(r, g, b) {
    const red = r / 255;
    const green = g / 255;
    const blue = b / 255;
    const X = red * 0.664511 + green * 0.154324 + blue * 0.162028;
    const Y = red * 0.283881 + green * 0.668433 + blue * 0.047685;
    const Z = red * 0.000088 + green * 0.072310 + blue * 0.986039;
    const sum = X + Y + Z;
    if (sum === 0) return { x: 0.33, y: 0.33, bri: 200 };
    return {
      x: parseFloat((X / sum).toFixed(4)),
      y: parseFloat((Y / sum).toFixed(4)),
      bri: Math.round(Y * 254)
    };
  }

  const smartLightBridge = new SmartLightBridge();

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.smartLightConfig) {
      smartLightBridge.loadConfig();
    }
  });

  chrome.runtime.onConnect.addListener(port => {
    if (port.name === 'ytgs-smartlight') {
      port.onMessage.addListener(msg => {
        if (msg && msg.type === 'SMART_LIGHT_FRAME') {
          smartLightBridge.enqueueFrame(msg);
        }
      });
    }
  });

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg && msg.type === 'TEST_SMART_LIGHT') {
      (async () => {
        try {
          await smartLightBridge.loadConfig();
          const testFrame = {
            zoneColors: {
              top: [56, 189, 248],
              right: [168, 85, 247],
              bottom: [236, 72, 153],
              left: [16, 185, 129]
            },
            brightness: 200
          };
          if (smartLightBridge.config && smartLightBridge.config.driver === 'wled') {
            await smartLightBridge.pushWLED(testFrame);
          } else if (smartLightBridge.config) {
            await smartLightBridge.pushHue(testFrame);
          }
          sendResponse({ success: true, message: 'Koneksi berhasil! Lampu pintar merespons.' });
        } catch (e) {
          sendResponse({ success: false, message: e.message || 'Gagal menghubungi perangkat' });
        }
      })();
      return true; // async sendResponse
    }
  });

  if (getBrowser() === 'Firefox') {
    chrome.action.onClicked.addListener(function () {
      chrome.runtime.openOptionsPage();
    });
  }

})();
//# sourceMappingURL=background.js.map
