if (typeof Promise !== "undefined" && !Promise.prototype.finally) {
  Promise.prototype.finally = function(callback) {
    const promise = this.constructor;
    return this.then(
      (value) => promise.resolve(callback()).then(() => value),
      (reason) => promise.resolve(callback()).then(() => {
        throw reason;
      })
    );
  };
}
;
if (typeof uni !== "undefined" && uni && uni.requireGlobal) {
  const global2 = uni.requireGlobal();
  ArrayBuffer = global2.ArrayBuffer;
  Int8Array = global2.Int8Array;
  Uint8Array = global2.Uint8Array;
  Uint8ClampedArray = global2.Uint8ClampedArray;
  Int16Array = global2.Int16Array;
  Uint16Array = global2.Uint16Array;
  Int32Array = global2.Int32Array;
  Uint32Array = global2.Uint32Array;
  Float32Array = global2.Float32Array;
  Float64Array = global2.Float64Array;
  BigInt64Array = global2.BigInt64Array;
  BigUint64Array = global2.BigUint64Array;
}
;
if (uni.restoreGlobal) {
  uni.restoreGlobal(Vue, weex, plus, setTimeout, clearTimeout, setInterval, clearInterval);
}
(function(vue, shared) {
  "use strict";
  const UNI_STORAGE_LOCALE = "UNI_LOCALE";
  const I18N_JSON_DELIMITERS = ["%", "%"];
  const SCHEME_RE = /^([a-z-]+:)?\/\//i;
  const DATA_RE = /^data:.*,.*/;
  function hasLeadingSlash(str) {
    return str.indexOf("/") === 0;
  }
  function addLeadingSlash(str) {
    return hasLeadingSlash(str) ? str : "/" + str;
  }
  function once(fn, ctx = null) {
    let res;
    return (...args) => {
      if (fn) {
        res = fn.apply(ctx, args);
        fn = null;
      }
      return res;
    };
  }
  function formatAppLog(type, filename, ...args) {
    if (uni.__log__) {
      uni.__log__(type, filename, ...args);
    } else {
      console[type].apply(console, [...args, filename]);
    }
  }
  function resolveEasycom(component, easycom) {
    return typeof component === "string" ? easycom : component;
  }
  /*!
    * vue-router v4.4.4
    * (c) 2024 Eduardo San Martin Morote
    * @license MIT
    */
  var NavigationType;
  (function(NavigationType2) {
    NavigationType2["pop"] = "pop";
    NavigationType2["push"] = "push";
  })(NavigationType || (NavigationType = {}));
  var NavigationDirection;
  (function(NavigationDirection2) {
    NavigationDirection2["back"] = "back";
    NavigationDirection2["forward"] = "forward";
    NavigationDirection2["unknown"] = "";
  })(NavigationDirection || (NavigationDirection = {}));
  var NavigationFailureType;
  (function(NavigationFailureType2) {
    NavigationFailureType2[NavigationFailureType2["aborted"] = 4] = "aborted";
    NavigationFailureType2[NavigationFailureType2["cancelled"] = 8] = "cancelled";
    NavigationFailureType2[NavigationFailureType2["duplicated"] = 16] = "duplicated";
  })(NavigationFailureType || (NavigationFailureType = {}));
  const routeLocationKey = Symbol("route location");
  function useRoute(_name) {
    return vue.inject(routeLocationKey);
  }
  const isObject = (val) => val !== null && typeof val === "object";
  const defaultDelimiters = ["{", "}"];
  class BaseFormatter {
    constructor() {
      this._caches = /* @__PURE__ */ Object.create(null);
    }
    interpolate(message, values, delimiters = defaultDelimiters) {
      if (!values) {
        return [message];
      }
      let tokens = this._caches[message];
      if (!tokens) {
        tokens = parse(message, delimiters);
        this._caches[message] = tokens;
      }
      return compile(tokens, values);
    }
  }
  const RE_TOKEN_LIST_VALUE = /^(?:\d)+/;
  const RE_TOKEN_NAMED_VALUE = /^(?:\w)+/;
  function parse(format, [startDelimiter, endDelimiter]) {
    const tokens = [];
    let position = 0;
    let text = "";
    while (position < format.length) {
      let char = format[position++];
      if (char === startDelimiter) {
        if (text) {
          tokens.push({ type: "text", value: text });
        }
        text = "";
        let sub = "";
        char = format[position++];
        while (char !== void 0 && char !== endDelimiter) {
          sub += char;
          char = format[position++];
        }
        const isClosed = char === endDelimiter;
        const type = RE_TOKEN_LIST_VALUE.test(sub) ? "list" : isClosed && RE_TOKEN_NAMED_VALUE.test(sub) ? "named" : "unknown";
        tokens.push({ value: sub, type });
      } else {
        text += char;
      }
    }
    text && tokens.push({ type: "text", value: text });
    return tokens;
  }
  function compile(tokens, values) {
    const compiled = [];
    let index = 0;
    const mode = Array.isArray(values) ? "list" : isObject(values) ? "named" : "unknown";
    if (mode === "unknown") {
      return compiled;
    }
    while (index < tokens.length) {
      const token = tokens[index];
      switch (token.type) {
        case "text":
          compiled.push(token.value);
          break;
        case "list":
          compiled.push(values[parseInt(token.value, 10)]);
          break;
        case "named":
          if (mode === "named") {
            compiled.push(values[token.value]);
          } else {
            {
              console.warn(`Type of token '${token.type}' and format of value '${mode}' don't match!`);
            }
          }
          break;
        case "unknown":
          {
            console.warn(`Detect 'unknown' type of token!`);
          }
          break;
      }
      index++;
    }
    return compiled;
  }
  const LOCALE_ZH_HANS = "zh-Hans";
  const LOCALE_ZH_HANT = "zh-Hant";
  const LOCALE_EN = "en";
  const LOCALE_FR = "fr";
  const LOCALE_ES = "es";
  const hasOwnProperty = Object.prototype.hasOwnProperty;
  const hasOwn = (val, key) => hasOwnProperty.call(val, key);
  const defaultFormatter = new BaseFormatter();
  function include(str, parts) {
    return !!parts.find((part) => str.indexOf(part) !== -1);
  }
  function startsWith(str, parts) {
    return parts.find((part) => str.indexOf(part) === 0);
  }
  function normalizeLocale(locale, messages) {
    if (!locale) {
      return;
    }
    locale = locale.trim().replace(/_/g, "-");
    if (messages && messages[locale]) {
      return locale;
    }
    locale = locale.toLowerCase();
    if (locale === "chinese") {
      return LOCALE_ZH_HANS;
    }
    if (locale.indexOf("zh") === 0) {
      if (locale.indexOf("-hans") > -1) {
        return LOCALE_ZH_HANS;
      }
      if (locale.indexOf("-hant") > -1) {
        return LOCALE_ZH_HANT;
      }
      if (include(locale, ["-tw", "-hk", "-mo", "-cht"])) {
        return LOCALE_ZH_HANT;
      }
      return LOCALE_ZH_HANS;
    }
    let locales = [LOCALE_EN, LOCALE_FR, LOCALE_ES];
    if (messages && Object.keys(messages).length > 0) {
      locales = Object.keys(messages);
    }
    const lang = startsWith(locale, locales);
    if (lang) {
      return lang;
    }
  }
  class I18n {
    constructor({ locale, fallbackLocale, messages, watcher, formater: formater2 }) {
      this.locale = LOCALE_EN;
      this.fallbackLocale = LOCALE_EN;
      this.message = {};
      this.messages = {};
      this.watchers = [];
      if (fallbackLocale) {
        this.fallbackLocale = fallbackLocale;
      }
      this.formater = formater2 || defaultFormatter;
      this.messages = messages || {};
      this.setLocale(locale || LOCALE_EN);
      if (watcher) {
        this.watchLocale(watcher);
      }
    }
    setLocale(locale) {
      const oldLocale = this.locale;
      this.locale = normalizeLocale(locale, this.messages) || this.fallbackLocale;
      if (!this.messages[this.locale]) {
        this.messages[this.locale] = {};
      }
      this.message = this.messages[this.locale];
      if (oldLocale !== this.locale) {
        this.watchers.forEach((watcher) => {
          watcher(this.locale, oldLocale);
        });
      }
    }
    getLocale() {
      return this.locale;
    }
    watchLocale(fn) {
      const index = this.watchers.push(fn) - 1;
      return () => {
        this.watchers.splice(index, 1);
      };
    }
    add(locale, message, override = true) {
      const curMessages = this.messages[locale];
      if (curMessages) {
        if (override) {
          Object.assign(curMessages, message);
        } else {
          Object.keys(message).forEach((key) => {
            if (!hasOwn(curMessages, key)) {
              curMessages[key] = message[key];
            }
          });
        }
      } else {
        this.messages[locale] = message;
      }
    }
    f(message, values, delimiters) {
      return this.formater.interpolate(message, values, delimiters).join("");
    }
    t(key, locale, values) {
      let message = this.message;
      if (typeof locale === "string") {
        locale = normalizeLocale(locale, this.messages);
        locale && (message = this.messages[locale]);
      } else {
        values = locale;
      }
      if (!hasOwn(message, key)) {
        console.warn(`Cannot translate the value of keypath ${key}. Use the value of keypath as default.`);
        return key;
      }
      return this.formater.interpolate(message[key], values).join("");
    }
  }
  function watchAppLocale(appVm, i18n2) {
    if (appVm.$watchLocale) {
      appVm.$watchLocale((newLocale) => {
        i18n2.setLocale(newLocale);
      });
    } else {
      appVm.$watch(() => appVm.$locale, (newLocale) => {
        i18n2.setLocale(newLocale);
      });
    }
  }
  function getDefaultLocale() {
    if (typeof uni !== "undefined" && uni.getLocale) {
      return uni.getLocale();
    }
    if (typeof global !== "undefined" && global.getLocale) {
      return global.getLocale();
    }
    return LOCALE_EN;
  }
  function initVueI18n(locale, messages = {}, fallbackLocale, watcher) {
    if (typeof locale !== "string") {
      const options = [
        messages,
        locale
      ];
      locale = options[0];
      messages = options[1];
    }
    if (typeof locale !== "string") {
      locale = getDefaultLocale();
    }
    if (typeof fallbackLocale !== "string") {
      fallbackLocale = typeof __uniConfig !== "undefined" && __uniConfig.fallbackLocale || LOCALE_EN;
    }
    const i18n2 = new I18n({
      locale,
      fallbackLocale,
      messages,
      watcher
    });
    let t = (key, values) => {
      if (typeof getApp !== "function") {
        t = function(key2, values2) {
          return i18n2.t(key2, values2);
        };
      } else {
        let isWatchedAppLocale = false;
        t = function(key2, values2) {
          const appVm = getApp().$vm;
          if (appVm) {
            appVm.$locale;
            if (!isWatchedAppLocale) {
              isWatchedAppLocale = true;
              watchAppLocale(appVm, i18n2);
            }
          }
          return i18n2.t(key2, values2);
        };
      }
      return t(key, values);
    };
    return {
      i18n: i18n2,
      f(message, values, delimiters) {
        return i18n2.f(message, values, delimiters);
      },
      t(key, values) {
        return t(key, values);
      },
      add(locale2, message, override = true) {
        return i18n2.add(locale2, message, override);
      },
      watch(fn) {
        return i18n2.watchLocale(fn);
      },
      getLocale() {
        return i18n2.getLocale();
      },
      setLocale(newLocale) {
        return i18n2.setLocale(newLocale);
      }
    };
  }
  function isI18nStr(value, delimiters) {
    return value.indexOf(delimiters[0]) > -1;
  }
  const isEnableLocale = /* @__PURE__ */ once(
    () => typeof __uniConfig !== "undefined" && __uniConfig.locales && !!Object.keys(__uniConfig.locales).length
  );
  let i18n;
  function getLocaleMessage() {
    const locale = uni.getLocale();
    const locales = __uniConfig.locales;
    return locales[locale] || locales[__uniConfig.fallbackLocale] || locales.en || {};
  }
  function formatI18n(message) {
    if (isI18nStr(message, I18N_JSON_DELIMITERS)) {
      return useI18n().f(message, getLocaleMessage(), I18N_JSON_DELIMITERS);
    }
    return message;
  }
  function resolveJsonObj(jsonObj, names) {
    if (names.length === 1) {
      if (jsonObj) {
        const _isI18nStr = (value2) => shared.isString(value2) && isI18nStr(value2, I18N_JSON_DELIMITERS);
        const _name = names[0];
        let filterJsonObj = [];
        if (shared.isArray(jsonObj) && (filterJsonObj = jsonObj.filter((item) => _isI18nStr(item[_name]))).length) {
          return filterJsonObj;
        }
        const value = jsonObj[names[0]];
        if (_isI18nStr(value)) {
          return jsonObj;
        }
      }
      return;
    }
    const name = names.shift();
    return resolveJsonObj(jsonObj && jsonObj[name], names);
  }
  function defineI18nProperty(obj, names) {
    const jsonObj = resolveJsonObj(obj, names);
    if (!jsonObj) {
      return false;
    }
    const prop = names[names.length - 1];
    if (shared.isArray(jsonObj)) {
      jsonObj.forEach((item) => defineI18nProperty(item, [prop]));
    } else {
      let value = jsonObj[prop];
      Object.defineProperty(jsonObj, prop, {
        get() {
          return formatI18n(value);
        },
        set(v2) {
          value = v2;
        }
      });
    }
    return true;
  }
  function useI18n() {
    if (!i18n) {
      let locale;
      {
        {
          locale = navigator.cookieEnabled && window.localStorage && localStorage[UNI_STORAGE_LOCALE] || __uniConfig.locale || navigator.language;
        }
      }
      i18n = initVueI18n(locale);
      if (isEnableLocale()) {
        const localeKeys = Object.keys(__uniConfig.locales || {});
        if (localeKeys.length) {
          localeKeys.forEach(
            (locale2) => i18n.add(locale2, __uniConfig.locales[locale2])
          );
        }
        i18n.setLocale(locale);
      }
    }
    return i18n;
  }
  function initTabBarI18n(tabBar2) {
    if (isEnableLocale() && tabBar2.list) {
      tabBar2.list.forEach((item) => {
        defineI18nProperty(item, ["text"]);
      });
    }
    if (isEnableLocale() && tabBar2.midButton) {
      defineI18nProperty(tabBar2.midButton, ["text"]);
    }
    return tabBar2;
  }
  function getRealRoute(fromRoute, toRoute) {
    if (toRoute.indexOf("/") === 0) {
      return toRoute;
    }
    if (toRoute.indexOf("./") === 0) {
      return getRealRoute(fromRoute, toRoute.slice(2));
    }
    const toRouteArray = toRoute.split("/");
    const toRouteLength = toRouteArray.length;
    let i = 0;
    for (; i < toRouteLength && toRouteArray[i] === ".."; i++) {
    }
    toRouteArray.splice(0, i);
    toRoute = toRouteArray.join("/");
    const fromRouteArray = fromRoute.length > 0 ? fromRoute.split("/") : [];
    fromRouteArray.splice(fromRouteArray.length - i - 1, i + 1);
    return addLeadingSlash(fromRouteArray.concat(toRouteArray).join("/"));
  }
  let tabBar;
  function useTabBar() {
    if (!tabBar) {
      tabBar = __uniConfig.tabBar && vue.reactive(initTabBarI18n(__uniConfig.tabBar));
    }
    return tabBar;
  }
  const currentPagesMap = /* @__PURE__ */ new Map();
  function getPage$BasePage(page) {
    return page.$page;
  }
  function getCurrentBasePages() {
    const curPages = [];
    const pages = currentPagesMap.values();
    for (const page of pages) {
      if (page.$.__isTabBar) {
        if (page.$.__isActive) {
          curPages.push(page);
        }
      } else {
        curPages.push(page);
      }
    }
    return curPages;
  }
  function addBase(filePath) {
    const { base: baseUrl } = __uniConfig.router;
    if (addLeadingSlash(filePath).indexOf(baseUrl) === 0) {
      return addLeadingSlash(filePath);
    }
    return baseUrl + filePath;
  }
  function getRealPath(filePath) {
    const { base, assets } = __uniConfig.router;
    if (base === "./") {
      if (filePath.indexOf("./") === 0 && (filePath.includes("/static/") || filePath.indexOf("./" + (assets || "assets") + "/") === 0)) {
        filePath = filePath.slice(1);
      }
    }
    if (filePath.indexOf("/") === 0) {
      if (filePath.indexOf("//") === 0) {
        filePath = "https:" + filePath;
      } else {
        return addBase(filePath.slice(1));
      }
    }
    if (SCHEME_RE.test(filePath) || DATA_RE.test(filePath) || filePath.indexOf("blob:") === 0) {
      return filePath;
    }
    const pages = getCurrentBasePages();
    if (pages.length) {
      return addBase(
        getRealRoute(
          getPage$BasePage(pages[pages.length - 1]).route,
          filePath
        ).slice(1)
      );
    }
    return filePath;
  }
  const _export_sfc = (sfc, props) => {
    const target = sfc.__vccOpts || sfc;
    for (const [key, val] of props) {
      target[key] = val;
    }
    return target;
  };
  const _sfc_main$9 = {
    name: "CustomTabBar",
    props: {
      selected: {
        type: Number,
        default: 0
      },
      showIcon: {
        type: Boolean,
        default: true
      },
      direction: {
        type: String,
        default: "horizontal"
      }
    },
    setup(props, { emit }) {
      const tabBar2 = useTabBar();
      const route = useRoute();
      const hasTabBar = vue.computed(() => tabBar2.list && tabBar2.list.length);
      const selectedIndex = vue.ref(props.selected);
      vue.watch(() => props.selected, (value) => selectedIndex.value = value);
      vue.watch(() => selectedIndex.value, (value) => tabBar2.selectedIndex = value);
      vue.watch(() => {
        const meta = route.meta;
        return [meta.isTabBar, meta.route];
      }, ([isTabBar, pagePath]) => {
        if (isTabBar) {
          const index = tabBar2.list.findIndex((item) => pagePath === item.pagePath);
          if (index > -1) {
            selectedIndex.value = index;
          }
        }
      });
      function switchTab(item, index) {
        selectedIndex.value = index;
        const detail = {
          index,
          text: item.text,
          pagePath: item.pagePath
        };
        emit("onTabItemTap", detail);
      }
      return {
        tabBar: tabBar2,
        getRealPath,
        selectedIndex,
        hasTabBar,
        showTabBar: true,
        switchTab
      };
    }
  };
  function _sfc_render$9(_ctx, _cache, $props, $setup, $data, $options) {
    const _component_uni_tabbar = vue.resolveComponent("uni-tabbar");
    return $setup.hasTabBar ? vue.withDirectives((vue.openBlock(), vue.createBlock(
      _component_uni_tabbar,
      { key: 0 },
      {
        default: vue.withCtx(() => [
          vue.createElementVNode(
            "div",
            {
              style: vue.normalizeStyle({
                "flex-direction": $props.direction === "vertical" ? "column" : "row",
                backgroundColor: $setup.tabBar.backgroundColor
              }),
              class: "uni-tabbar"
            },
            [
              (vue.openBlock(true), vue.createElementBlock(
                vue.Fragment,
                null,
                vue.renderList($setup.tabBar.list, (item, index) => {
                  return vue.openBlock(), vue.createElementBlock(
                    vue.Fragment,
                    {
                      key: item.pagePath
                    },
                    [
                      item.visible !== false ? (vue.openBlock(), vue.createElementBlock("div", {
                        key: 0,
                        class: "uni-tabbar__item",
                        onClick: ($event) => $setup.switchTab(item, index)
                      }, [
                        vue.createElementVNode("div", { class: "uni-tabbar__bd" }, [
                          $props.showIcon && item.iconPath ? (vue.openBlock(), vue.createElementBlock(
                            "div",
                            {
                              key: 0,
                              class: vue.normalizeClass([{ "uni-tabbar__icon__diff": !item.text }, "uni-tabbar__icon"])
                            },
                            [
                              vue.createElementVNode("img", {
                                src: $setup.getRealPath(
                                  $setup.selectedIndex === index ? item.selectedIconPath : item.iconPath
                                )
                              }, null, 8, ["src"]),
                              item.redDot ? (vue.openBlock(), vue.createElementBlock(
                                "div",
                                {
                                  key: 0,
                                  class: vue.normalizeClass([{ "uni-tabbar__badge": !!item.badge }, "uni-tabbar__reddot"])
                                },
                                vue.toDisplayString(item.badge),
                                3
                                /* TEXT, CLASS */
                              )) : vue.createCommentVNode("v-if", true)
                            ],
                            2
                            /* CLASS */
                          )) : vue.createCommentVNode("v-if", true),
                          item.text ? (vue.openBlock(), vue.createElementBlock(
                            "div",
                            {
                              key: 1,
                              style: vue.normalizeStyle({
                                color: $setup.selectedIndex === index ? $setup.tabBar.selectedColor : $setup.tabBar.color,
                                fontSize: $props.showIcon && item.iconPath ? "10px" : "14px"
                              }),
                              class: "uni-tabbar__label"
                            },
                            [
                              vue.createTextVNode(
                                vue.toDisplayString(item.text) + " ",
                                1
                                /* TEXT */
                              ),
                              item.redDot && (!$props.showIcon || !item.iconPath) ? (vue.openBlock(), vue.createElementBlock(
                                "div",
                                {
                                  key: 0,
                                  class: vue.normalizeClass([{ "uni-tabbar__badge": !!item.badge }, "uni-tabbar__reddot"])
                                },
                                vue.toDisplayString(item.badge),
                                3
                                /* TEXT, CLASS */
                              )) : vue.createCommentVNode("v-if", true)
                            ],
                            4
                            /* STYLE */
                          )) : vue.createCommentVNode("v-if", true)
                        ])
                      ], 8, ["onClick"])) : vue.createCommentVNode("v-if", true)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  );
                }),
                128
                /* KEYED_FRAGMENT */
              ))
            ],
            4
            /* STYLE */
          )
        ]),
        _: 1
        /* STABLE */
      },
      512
      /* NEED_PATCH */
    )), [
      [vue.vShow, $setup.showTabBar]
    ]) : vue.createCommentVNode("v-if", true);
  }
  const __easycom_1 = /* @__PURE__ */ _export_sfc(_sfc_main$9, [["render", _sfc_render$9], ["__file", "D:/HBuilderX/plugins/uniapp-cli-vite/node_modules/@dcloudio/uni-components/lib/custom-tab-bar/custom-tab-bar.vue"]]);
  const APP_API_BASE_URL = "https://cloud1-5g7zed5883c10006-1414886556.ap-shanghai.app.tcloudbase.com/api-gateway";
  function getApiBaseUrl() {
    if (APP_API_BASE_URL.trim()) {
      return APP_API_BASE_URL.trim();
    }
    try {
      const stored = uni.getStorageSync("API_BASE_URL");
      if (typeof stored === "string" && stored.trim()) {
        return stored.trim();
      }
    } catch {
    }
    return "";
  }
  function joinUrl(base, pathname) {
    const b = base.replace(/\/$/, "");
    const p = pathname.startsWith("/") ? pathname : `/${pathname}`;
    return `${b}${p}`;
  }
  function requestApi({ pathname, method = "GET", data = null }) {
    const base = getApiBaseUrl();
    if (!base) {
      return Promise.reject(new Error("API_BASE_URL 未配置"));
    }
    const url = joinUrl(base, pathname);
    const header = { "Content-Type": "application/json" };
    return new Promise((resolve, reject) => {
      uni.request({
        url,
        method,
        data,
        header,
        success: (res) => {
          const status = res.statusCode;
          if (typeof status === "number" && (status < 200 || status >= 300)) {
            reject(new Error(`请求失败 HTTP ${status}`));
            return;
          }
          let body = res.data;
          if (typeof body === "string") {
            try {
              body = JSON.parse(body);
            } catch {
              reject(new Error(`无效响应 HTTP ${status || ""}`.trim()));
              return;
            }
          }
          if (!body || typeof body !== "object") {
            reject(new Error("无效响应"));
            return;
          }
          if (body.success === false) {
            reject(new Error(body.message || body.code || "请求失败"));
            return;
          }
          resolve(body.data);
        },
        fail: (err) => {
          const msg = err && err.errMsg ? String(err.errMsg) : "网络错误";
          reject(new Error(msg));
        }
      });
    });
  }
  function fetchSubjects() {
    return requestApi({
      pathname: "/knowledge/subjects",
      method: "GET"
    });
  }
  function fetchChaptersBySubjectId(subjectId) {
    return requestApi({
      pathname: `/knowledge/chapters?subjectId=${encodeURIComponent(String(subjectId))}`,
      method: "GET"
    });
  }
  function fetchPointsByChapterId(chapterId) {
    return requestApi({
      pathname: `/knowledge/points?chapterId=${encodeURIComponent(String(chapterId))}`,
      method: "GET"
    });
  }
  function fetchPointDetail({ kpId, kpIndexHint }) {
    const kpIndexHintPart = kpIndexHint === void 0 || kpIndexHint === null ? "" : `&kpIndexHint=${encodeURIComponent(String(kpIndexHint))}`;
    return requestApi({
      pathname: `/knowledge/point-detail?kpId=${encodeURIComponent(String(kpId))}${kpIndexHintPart}`,
      method: "GET"
    });
  }
  function fetchKnowledgePointsByKpIds(kpIds) {
    const list = Array.isArray(kpIds) ? kpIds.filter((x) => x) : [];
    if (list.length === 0) {
      return Promise.resolve([]);
    }
    const kpIdsParam = list.map((x) => encodeURIComponent(String(x))).join(",");
    return requestApi({
      pathname: `/knowledge/points-by-kp-ids?kpIds=${kpIdsParam}`,
      method: "GET"
    });
  }
  const SUBJECT_UI = {
    ds: {
      icon: "tree-round-dot",
      color: "#0052D9",
      bgColor: "rgba(0, 82, 217, 0.08)"
    },
    co: {
      icon: "cpu",
      color: "#00A870",
      bgColor: "rgba(0, 168, 112, 0.08)"
    },
    os: {
      icon: "desktop",
      color: "#E37318",
      bgColor: "rgba(227, 115, 24, 0.08)"
    },
    cn: {
      icon: "internet",
      color: "#8B5CF6",
      bgColor: "rgba(139, 92, 246, 0.08)"
    }
  };
  const SUBJECT_FALLBACK = {
    ds: {
      name: "数据结构",
      enName: "Data Structure",
      ...SUBJECT_UI.ds
    },
    co: {
      name: "计算机组成原理",
      enName: "Computer Organization",
      ...SUBJECT_UI.co
    },
    os: {
      name: "操作系统",
      enName: "Operating System",
      ...SUBJECT_UI.os
    },
    cn: {
      name: "计算机网络",
      enName: "Computer Network",
      ...SUBJECT_UI.cn
    }
  };
  function subjectIconUrl(iconBaseName) {
    const name = String(iconBaseName || "tree-round-dot").replace(/\.png$/i, "");
    return `/static/icons/${name}.png`;
  }
  const SUBJECT_SHORT = {
    ds: "DS",
    co: "CO",
    os: "OS",
    cn: "CN"
  };
  const SUBJECT_THEME = {
    ds: "primary",
    co: "success",
    os: "warning",
    cn: "danger"
  };
  const TAB_BAR_CONTENT_RPX = 110;
  function getTabBarTotalHeightPx(sys) {
    const rpxRatio = sys.screenWidth / 750;
    const corePx = Math.ceil(TAB_BAR_CONTENT_RPX * rpxRatio);
    const safeBottom = sys.safeAreaInsets && typeof sys.safeAreaInsets.bottom === "number" ? sys.safeAreaInsets.bottom : 0;
    return corePx + safeBottom;
  }
  const _imports_0$2 = "/static/icons/home.png";
  const _imports_1$2 = "/static/icons/user.png";
  const TAB_PAGE_URLS = ["/pages/home/home", "/pages/profile/profile"];
  const _sfc_main$8 = {
    props: {
      /** 当前 Tab 索引�� 首页�� 我的（由��在页面传入） */
      current: {
        type: Number,
        default: 0
      }
    },
    data() {
      return {
        tabBarContentRpx: TAB_BAR_CONTENT_RPX,
        /** 底部安全区（px），来自 uni.getSystemInfoSync().safeAreaInsets.bottom */
        safeBottomPx: 0
      };
    },
    mounted() {
      this.applySafeArea();
    },
    methods: {
      applySafeArea() {
        try {
          const sys = uni.getSystemInfoSync();
          const b = sys.safeAreaInsets && typeof sys.safeAreaInsets.bottom === "number" ? sys.safeAreaInsets.bottom : 0;
          this.safeBottomPx = b;
        } catch {
          this.safeBottomPx = 0;
        }
      },
      onTabTap(index) {
        if (index === this.current)
          return;
        const url = TAB_PAGE_URLS[index];
        if (!url)
          return;
        uni.switchTab({
          url,
          fail: () => {
            uni.reLaunch({ url });
          }
        });
      }
    }
  };
  function _sfc_render$8(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "tabbar-wrap" }, [
      vue.createElementVNode(
        "view",
        {
          class: "tabbar",
          style: vue.normalizeStyle({ height: $data.tabBarContentRpx + "rpx" })
        },
        [
          vue.createElementVNode("view", {
            class: "tab-item",
            "hover-class": "tab-item--hover",
            onClick: _cache[0] || (_cache[0] = ($event) => $options.onTabTap(0))
          }, [
            vue.createElementVNode(
              "image",
              {
                class: vue.normalizeClass(["tab-icon", { "tab-icon--active": $props.current === 0 }]),
                src: _imports_0$2,
                mode: "aspectFit"
              },
              null,
              2
              /* CLASS */
            ),
            vue.createElementVNode(
              "text",
              {
                class: vue.normalizeClass(["tab-text", { "tab-text--active": $props.current === 0 }])
              },
              "首页",
              2
              /* CLASS */
            )
          ]),
          vue.createElementVNode("view", {
            class: "tab-item",
            "hover-class": "tab-item--hover",
            onClick: _cache[1] || (_cache[1] = ($event) => $options.onTabTap(1))
          }, [
            vue.createElementVNode(
              "image",
              {
                class: vue.normalizeClass(["tab-icon", { "tab-icon--active": $props.current === 1 }]),
                src: _imports_1$2,
                mode: "aspectFit"
              },
              null,
              2
              /* CLASS */
            ),
            vue.createElementVNode(
              "text",
              {
                class: vue.normalizeClass(["tab-text", { "tab-text--active": $props.current === 1 }])
              },
              "我的",
              2
              /* CLASS */
            )
          ])
        ],
        4
        /* STYLE */
      ),
      vue.createElementVNode(
        "view",
        {
          class: "tabbar-safe-area",
          style: vue.normalizeStyle({ height: $data.safeBottomPx + "px" })
        },
        null,
        4
        /* STYLE */
      )
    ]);
  }
  const CustomTabBar = /* @__PURE__ */ _export_sfc(_sfc_main$8, [["render", _sfc_render$8], ["__scopeId", "data-v-8c8534df"], ["__file", "E:/Project/408_knowledge_share_v2/app/src/components/custom-tab-bar/index.vue"]]);
  const _imports_1$1 = "/static/icons/info-circle-filled.png";
  const _sfc_main$7 = {
    components: { CustomTabBar },
    data() {
      return {
        headerPaddingTop: "24px",
        scrollHeight: 0,
        subjects: []
      };
    },
    computed: {
      scrollViewStyle() {
        return this.scrollHeight > 0 ? `height: ${this.scrollHeight}px; width: 100%;` : "flex: 1; width: 100%;";
      }
    },
    onLoad() {
      try {
        const sys = uni.getSystemInfoSync();
        const h = sys.statusBarHeight || 0;
        this.headerPaddingTop = `${h + 16}px`;
      } catch {
        this.headerPaddingTop = "24px";
      }
      this.loadSubjects();
    },
    onReady() {
      try {
        const sys = uni.getSystemInfoSync();
        const query = uni.createSelectorQuery().in(this);
        query.select(".header").boundingClientRect();
        query.select(".tabbar-wrap").boundingClientRect();
        query.exec((res) => {
          const headerRect = res && res[0];
          const tabRect = res && res[1];
          const headerHeight = headerRect && headerRect.height ? headerRect.height : 80;
          const tabBarTotalPx = tabRect && tabRect.height > 0 ? tabRect.height : getTabBarTotalHeightPx(sys);
          this.scrollHeight = sys.windowHeight - headerHeight - tabBarTotalPx;
        });
      } catch (e) {
        formatAppLog("error", "at pages/home/home.vue:89", "[home] calc scrollHeight", e);
      }
    },
    methods: {
      mapRowToSubject(row) {
        const id = row.subject_id || row.id;
        const ui = SUBJECT_UI[id] || SUBJECT_UI.ds;
        const fb = SUBJECT_FALLBACK[id];
        return {
          id,
          name: row.name || fb && fb.name || id,
          enName: row.enName || fb && fb.enName || "",
          bgColor: ui.bgColor,
          iconUrl: subjectIconUrl(ui.icon)
        };
      },
      buildFallbackSubjects() {
        return Object.keys(SUBJECT_FALLBACK).map((key) => {
          const s = SUBJECT_FALLBACK[key];
          return {
            id: key,
            name: s.name,
            enName: s.enName,
            bgColor: s.bgColor,
            iconUrl: subjectIconUrl(s.icon)
          };
        });
      },
      async loadSubjects() {
        try {
          const list = await fetchSubjects();
          const rows = Array.isArray(list) ? list : [];
          if (rows.length === 0) {
            this.subjects = this.buildFallbackSubjects();
            return;
          }
          this.subjects = rows.map((r) => this.mapRowToSubject(r));
        } catch (err) {
          formatAppLog("error", "at pages/home/home.vue:127", "[home] fetchSubjects", err);
          this.subjects = this.buildFallbackSubjects();
        }
      },
      onSubjectTap(subjectId) {
        uni.navigateTo({
          url: `/pages/subject/subject?id=${encodeURIComponent(subjectId)}`
        });
      }
    }
  };
  function _sfc_render$7(_ctx, _cache, $props, $setup, $data, $options) {
    const _component_custom_tab_bar = resolveEasycom(vue.resolveDynamicComponent("custom-tab-bar"), __easycom_1);
    return vue.openBlock(), vue.createElementBlock("view", { class: "page-container" }, [
      vue.createElementVNode(
        "view",
        {
          class: "header",
          style: vue.normalizeStyle({ paddingTop: $data.headerPaddingTop })
        },
        [
          vue.createElementVNode("view", { class: "header-title" }, "408随身记"),
          vue.createElementVNode("view", { class: "header-subtitle" }, "计算机考研408·知识点速查")
        ],
        4
        /* STYLE */
      ),
      vue.createElementVNode(
        "scroll-view",
        {
          "scroll-y": "",
          class: "scroll-content",
          style: vue.normalizeStyle($options.scrollViewStyle),
          "enable-flex": ""
        },
        [
          vue.createElementVNode("view", { class: "subject-grid" }, [
            (vue.openBlock(true), vue.createElementBlock(
              vue.Fragment,
              null,
              vue.renderList($data.subjects, (s) => {
                return vue.openBlock(), vue.createElementBlock("view", {
                  key: s.id,
                  class: "subject-card",
                  "hover-class": "subject-card--active",
                  "hover-stay-time": 100,
                  onClick: ($event) => $options.onSubjectTap(s.id)
                }, [
                  vue.createElementVNode(
                    "view",
                    {
                      class: "subject-card__icon",
                      style: vue.normalizeStyle({ backgroundColor: s.bgColor })
                    },
                    [
                      vue.createElementVNode("image", {
                        class: "subject-card__icon-img",
                        src: s.iconUrl,
                        mode: "aspectFit"
                      }, null, 8, ["src"])
                    ],
                    4
                    /* STYLE */
                  ),
                  vue.createElementVNode(
                    "view",
                    { class: "subject-card__name" },
                    vue.toDisplayString(s.name),
                    1
                    /* TEXT */
                  ),
                  vue.createElementVNode(
                    "view",
                    { class: "subject-card__en" },
                    vue.toDisplayString(s.enName),
                    1
                    /* TEXT */
                  )
                ], 8, ["onClick"]);
              }),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          vue.createElementVNode("view", { class: "tips-card" }, [
            vue.createElementVNode("view", { class: "tips-card__icon" }, [
              vue.createElementVNode("image", {
                class: "tips-card__icon-img",
                src: _imports_1$1,
                mode: "aspectFit"
              })
            ]),
            vue.createElementVNode("view", { class: "tips-card__content" }, [
              vue.createElementVNode("view", { class: "tips-card__title" }, "学习小贴士"),
              vue.createElementVNode("view", { class: "tips-card__desc" }, " 选择一个科目开始复习吧！建议按照章节顺序逐步学习，遇到重要知识点可以收藏哦。 ")
            ])
          ]),
          vue.createElementVNode("view", { class: "bottom-placeholder" })
        ],
        4
        /* STYLE */
      ),
      vue.createVNode(_component_custom_tab_bar, { current: 0 })
    ]);
  }
  const PagesHomeHome = /* @__PURE__ */ _export_sfc(_sfc_main$7, [["render", _sfc_render$7], ["__scopeId", "data-v-07e72d3c"], ["__file", "E:/Project/408_knowledge_share_v2/app/src/pages/home/home.vue"]]);
  const NAVBAR_CONTENT_HEIGHT_PX = 44;
  let cache = null;
  function getSystemMeasure() {
    if (cache)
      return cache;
    const sys = uni.getSystemInfoSync();
    const statusBarHeight = sys.statusBarHeight ?? 20;
    const safeAreaBottom = sys.safeArea ? sys.screenHeight - sys.safeArea.bottom : 0;
    cache = {
      windowWidth: sys.windowWidth,
      windowHeight: sys.windowHeight,
      statusBarHeight,
      navbarTotalHeight: statusBarHeight + NAVBAR_CONTENT_HEIGHT_PX,
      safeAreaBottom,
      rpxRatio: sys.windowWidth / 750
    };
    return cache;
  }
  const _sfc_main$6 = {
    name: "NavBar",
    props: {
      title: { type: String, default: "" },
      showBack: { type: Boolean, default: true }
    },
    data() {
      return {
        statusBarHeight: 20
      };
    },
    created() {
      this.statusBarHeight = getSystemMeasure().statusBarHeight;
    },
    methods: {
      onBack() {
        this.$emit("back");
        uni.navigateBack({ fail: () => {
        } });
      }
    }
  };
  function _sfc_render$6(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock(
      "view",
      {
        class: "nav-bar",
        style: vue.normalizeStyle({ paddingTop: $data.statusBarHeight + "px" })
      },
      [
        vue.createElementVNode("view", { class: "nav-bar__row" }, [
          vue.createElementVNode("view", { class: "nav-bar__side nav-bar__side--left" }, [
            $props.showBack ? (vue.openBlock(), vue.createElementBlock("view", {
              key: 0,
              class: "nav-bar__back",
              onClick: _cache[0] || (_cache[0] = (...args) => $options.onBack && $options.onBack(...args))
            }, [
              vue.createElementVNode("text", { class: "nav-bar__back-icon" }, "‹")
            ])) : vue.createCommentVNode("v-if", true)
          ]),
          vue.createElementVNode("view", { class: "nav-bar__title-wrap" }, [
            vue.createElementVNode(
              "text",
              { class: "nav-bar__title" },
              vue.toDisplayString($props.title),
              1
              /* TEXT */
            )
          ]),
          vue.createElementVNode("view", { class: "nav-bar__side nav-bar__side--right" })
        ])
      ],
      4
      /* STYLE */
    );
  }
  const __easycom_0 = /* @__PURE__ */ _export_sfc(_sfc_main$6, [["render", _sfc_render$6], ["__scopeId", "data-v-e9345f2e"], ["__file", "E:/Project/408_knowledge_share_v2/app/src/components/nav-bar/nav-bar.vue"]]);
  var isVue2 = false;
  function set(target, key, val) {
    if (Array.isArray(target)) {
      target.length = Math.max(target.length, key);
      target.splice(key, 1, val);
      return val;
    }
    target[key] = val;
    return val;
  }
  function del(target, key) {
    if (Array.isArray(target)) {
      target.splice(key, 1);
      return;
    }
    delete target[key];
  }
  function getDevtoolsGlobalHook() {
    return getTarget().__VUE_DEVTOOLS_GLOBAL_HOOK__;
  }
  function getTarget() {
    return typeof navigator !== "undefined" && typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {};
  }
  const isProxyAvailable = typeof Proxy === "function";
  const HOOK_SETUP = "devtools-plugin:setup";
  const HOOK_PLUGIN_SETTINGS_SET = "plugin:settings:set";
  let supported;
  let perf;
  function isPerformanceSupported() {
    var _a;
    if (supported !== void 0) {
      return supported;
    }
    if (typeof window !== "undefined" && window.performance) {
      supported = true;
      perf = window.performance;
    } else if (typeof global !== "undefined" && ((_a = global.perf_hooks) === null || _a === void 0 ? void 0 : _a.performance)) {
      supported = true;
      perf = global.perf_hooks.performance;
    } else {
      supported = false;
    }
    return supported;
  }
  function now() {
    return isPerformanceSupported() ? perf.now() : Date.now();
  }
  class ApiProxy {
    constructor(plugin, hook) {
      this.target = null;
      this.targetQueue = [];
      this.onQueue = [];
      this.plugin = plugin;
      this.hook = hook;
      const defaultSettings = {};
      if (plugin.settings) {
        for (const id in plugin.settings) {
          const item = plugin.settings[id];
          defaultSettings[id] = item.defaultValue;
        }
      }
      const localSettingsSaveId = `__vue-devtools-plugin-settings__${plugin.id}`;
      let currentSettings = Object.assign({}, defaultSettings);
      try {
        const raw = localStorage.getItem(localSettingsSaveId);
        const data = JSON.parse(raw);
        Object.assign(currentSettings, data);
      } catch (e) {
      }
      this.fallbacks = {
        getSettings() {
          return currentSettings;
        },
        setSettings(value) {
          try {
            localStorage.setItem(localSettingsSaveId, JSON.stringify(value));
          } catch (e) {
          }
          currentSettings = value;
        },
        now() {
          return now();
        }
      };
      if (hook) {
        hook.on(HOOK_PLUGIN_SETTINGS_SET, (pluginId, value) => {
          if (pluginId === this.plugin.id) {
            this.fallbacks.setSettings(value);
          }
        });
      }
      this.proxiedOn = new Proxy({}, {
        get: (_target, prop) => {
          if (this.target) {
            return this.target.on[prop];
          } else {
            return (...args) => {
              this.onQueue.push({
                method: prop,
                args
              });
            };
          }
        }
      });
      this.proxiedTarget = new Proxy({}, {
        get: (_target, prop) => {
          if (this.target) {
            return this.target[prop];
          } else if (prop === "on") {
            return this.proxiedOn;
          } else if (Object.keys(this.fallbacks).includes(prop)) {
            return (...args) => {
              this.targetQueue.push({
                method: prop,
                args,
                resolve: () => {
                }
              });
              return this.fallbacks[prop](...args);
            };
          } else {
            return (...args) => {
              return new Promise((resolve) => {
                this.targetQueue.push({
                  method: prop,
                  args,
                  resolve
                });
              });
            };
          }
        }
      });
    }
    async setRealTarget(target) {
      this.target = target;
      for (const item of this.onQueue) {
        this.target.on[item.method](...item.args);
      }
      for (const item of this.targetQueue) {
        item.resolve(await this.target[item.method](...item.args));
      }
    }
  }
  function setupDevtoolsPlugin(pluginDescriptor, setupFn) {
    const descriptor = pluginDescriptor;
    const target = getTarget();
    const hook = getDevtoolsGlobalHook();
    const enableProxy = isProxyAvailable && descriptor.enableEarlyProxy;
    if (hook && (target.__VUE_DEVTOOLS_PLUGIN_API_AVAILABLE__ || !enableProxy)) {
      hook.emit(HOOK_SETUP, pluginDescriptor, setupFn);
    } else {
      const proxy = enableProxy ? new ApiProxy(descriptor, hook) : null;
      const list = target.__VUE_DEVTOOLS_PLUGINS__ = target.__VUE_DEVTOOLS_PLUGINS__ || [];
      list.push({
        pluginDescriptor: descriptor,
        setupFn,
        proxy
      });
      if (proxy)
        setupFn(proxy.proxiedTarget);
    }
  }
  /*!
   * pinia v2.1.7
   * (c) 2023 Eduardo San Martin Morote
   * @license MIT
   */
  let activePinia;
  const setActivePinia = (pinia) => activePinia = pinia;
  const piniaSymbol = Symbol("pinia");
  function isPlainObject(o) {
    return o && typeof o === "object" && Object.prototype.toString.call(o) === "[object Object]" && typeof o.toJSON !== "function";
  }
  var MutationType;
  (function(MutationType2) {
    MutationType2["direct"] = "direct";
    MutationType2["patchObject"] = "patch object";
    MutationType2["patchFunction"] = "patch function";
  })(MutationType || (MutationType = {}));
  const IS_CLIENT = typeof window !== "undefined";
  const USE_DEVTOOLS = IS_CLIENT;
  const _global = /* @__PURE__ */ (() => typeof window === "object" && window.window === window ? window : typeof self === "object" && self.self === self ? self : typeof global === "object" && global.global === global ? global : typeof globalThis === "object" ? globalThis : { HTMLElement: null })();
  function bom(blob, { autoBom = false } = {}) {
    if (autoBom && /^\s*(?:text\/\S*|application\/xml|\S*\/\S*\+xml)\s*;.*charset\s*=\s*utf-8/i.test(blob.type)) {
      return new Blob([String.fromCharCode(65279), blob], { type: blob.type });
    }
    return blob;
  }
  function download(url, name, opts) {
    const xhr = new XMLHttpRequest();
    xhr.open("GET", url);
    xhr.responseType = "blob";
    xhr.onload = function() {
      saveAs(xhr.response, name, opts);
    };
    xhr.onerror = function() {
      console.error("could not download file");
    };
    xhr.send();
  }
  function corsEnabled(url) {
    const xhr = new XMLHttpRequest();
    xhr.open("HEAD", url, false);
    try {
      xhr.send();
    } catch (e) {
    }
    return xhr.status >= 200 && xhr.status <= 299;
  }
  function click(node) {
    try {
      node.dispatchEvent(new MouseEvent("click"));
    } catch (e) {
      const evt = document.createEvent("MouseEvents");
      evt.initMouseEvent("click", true, true, window, 0, 0, 0, 80, 20, false, false, false, false, 0, null);
      node.dispatchEvent(evt);
    }
  }
  const _navigator = typeof navigator === "object" ? navigator : { userAgent: "" };
  const isMacOSWebView = /* @__PURE__ */ (() => /Macintosh/.test(_navigator.userAgent) && /AppleWebKit/.test(_navigator.userAgent) && !/Safari/.test(_navigator.userAgent))();
  const saveAs = !IS_CLIENT ? () => {
  } : (
    // Use download attribute first if possible (#193 Lumia mobile) unless this is a macOS WebView or mini program
    typeof HTMLAnchorElement !== "undefined" && "download" in HTMLAnchorElement.prototype && !isMacOSWebView ? downloadSaveAs : (
      // Use msSaveOrOpenBlob as a second approach
      "msSaveOrOpenBlob" in _navigator ? msSaveAs : (
        // Fallback to using FileReader and a popup
        fileSaverSaveAs
      )
    )
  );
  function downloadSaveAs(blob, name = "download", opts) {
    const a = document.createElement("a");
    a.download = name;
    a.rel = "noopener";
    if (typeof blob === "string") {
      a.href = blob;
      if (a.origin !== location.origin) {
        if (corsEnabled(a.href)) {
          download(blob, name, opts);
        } else {
          a.target = "_blank";
          click(a);
        }
      } else {
        click(a);
      }
    } else {
      a.href = URL.createObjectURL(blob);
      setTimeout(function() {
        URL.revokeObjectURL(a.href);
      }, 4e4);
      setTimeout(function() {
        click(a);
      }, 0);
    }
  }
  function msSaveAs(blob, name = "download", opts) {
    if (typeof blob === "string") {
      if (corsEnabled(blob)) {
        download(blob, name, opts);
      } else {
        const a = document.createElement("a");
        a.href = blob;
        a.target = "_blank";
        setTimeout(function() {
          click(a);
        });
      }
    } else {
      navigator.msSaveOrOpenBlob(bom(blob, opts), name);
    }
  }
  function fileSaverSaveAs(blob, name, opts, popup) {
    popup = popup || open("", "_blank");
    if (popup) {
      popup.document.title = popup.document.body.innerText = "downloading...";
    }
    if (typeof blob === "string")
      return download(blob, name, opts);
    const force = blob.type === "application/octet-stream";
    const isSafari = /constructor/i.test(String(_global.HTMLElement)) || "safari" in _global;
    const isChromeIOS = /CriOS\/[\d]+/.test(navigator.userAgent);
    if ((isChromeIOS || force && isSafari || isMacOSWebView) && typeof FileReader !== "undefined") {
      const reader = new FileReader();
      reader.onloadend = function() {
        let url = reader.result;
        if (typeof url !== "string") {
          popup = null;
          throw new Error("Wrong reader.result type");
        }
        url = isChromeIOS ? url : url.replace(/^data:[^;]*;/, "data:attachment/file;");
        if (popup) {
          popup.location.href = url;
        } else {
          location.assign(url);
        }
        popup = null;
      };
      reader.readAsDataURL(blob);
    } else {
      const url = URL.createObjectURL(blob);
      if (popup)
        popup.location.assign(url);
      else
        location.href = url;
      popup = null;
      setTimeout(function() {
        URL.revokeObjectURL(url);
      }, 4e4);
    }
  }
  function toastMessage(message, type) {
    const piniaMessage = "🍍 " + message;
    if (typeof __VUE_DEVTOOLS_TOAST__ === "function") {
      __VUE_DEVTOOLS_TOAST__(piniaMessage, type);
    } else if (type === "error") {
      console.error(piniaMessage);
    } else if (type === "warn") {
      console.warn(piniaMessage);
    } else {
      console.log(piniaMessage);
    }
  }
  function isPinia(o) {
    return "_a" in o && "install" in o;
  }
  function checkClipboardAccess() {
    if (!("clipboard" in navigator)) {
      toastMessage(`Your browser doesn't support the Clipboard API`, "error");
      return true;
    }
  }
  function checkNotFocusedError(error) {
    if (error instanceof Error && error.message.toLowerCase().includes("document is not focused")) {
      toastMessage('You need to activate the "Emulate a focused page" setting in the "Rendering" panel of devtools.', "warn");
      return true;
    }
    return false;
  }
  async function actionGlobalCopyState(pinia) {
    if (checkClipboardAccess())
      return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(pinia.state.value));
      toastMessage("Global state copied to clipboard.");
    } catch (error) {
      if (checkNotFocusedError(error))
        return;
      toastMessage(`Failed to serialize the state. Check the console for more details.`, "error");
      console.error(error);
    }
  }
  async function actionGlobalPasteState(pinia) {
    if (checkClipboardAccess())
      return;
    try {
      loadStoresState(pinia, JSON.parse(await navigator.clipboard.readText()));
      toastMessage("Global state pasted from clipboard.");
    } catch (error) {
      if (checkNotFocusedError(error))
        return;
      toastMessage(`Failed to deserialize the state from clipboard. Check the console for more details.`, "error");
      console.error(error);
    }
  }
  async function actionGlobalSaveState(pinia) {
    try {
      saveAs(new Blob([JSON.stringify(pinia.state.value)], {
        type: "text/plain;charset=utf-8"
      }), "pinia-state.json");
    } catch (error) {
      toastMessage(`Failed to export the state as JSON. Check the console for more details.`, "error");
      console.error(error);
    }
  }
  let fileInput;
  function getFileOpener() {
    if (!fileInput) {
      fileInput = document.createElement("input");
      fileInput.type = "file";
      fileInput.accept = ".json";
    }
    function openFile() {
      return new Promise((resolve, reject) => {
        fileInput.onchange = async () => {
          const files = fileInput.files;
          if (!files)
            return resolve(null);
          const file = files.item(0);
          if (!file)
            return resolve(null);
          return resolve({ text: await file.text(), file });
        };
        fileInput.oncancel = () => resolve(null);
        fileInput.onerror = reject;
        fileInput.click();
      });
    }
    return openFile;
  }
  async function actionGlobalOpenStateFile(pinia) {
    try {
      const open2 = getFileOpener();
      const result = await open2();
      if (!result)
        return;
      const { text, file } = result;
      loadStoresState(pinia, JSON.parse(text));
      toastMessage(`Global state imported from "${file.name}".`);
    } catch (error) {
      toastMessage(`Failed to import the state from JSON. Check the console for more details.`, "error");
      console.error(error);
    }
  }
  function loadStoresState(pinia, state) {
    for (const key in state) {
      const storeState = pinia.state.value[key];
      if (storeState) {
        Object.assign(storeState, state[key]);
      } else {
        pinia.state.value[key] = state[key];
      }
    }
  }
  function formatDisplay(display) {
    return {
      _custom: {
        display
      }
    };
  }
  const PINIA_ROOT_LABEL = "🍍 Pinia (root)";
  const PINIA_ROOT_ID = "_root";
  function formatStoreForInspectorTree(store) {
    return isPinia(store) ? {
      id: PINIA_ROOT_ID,
      label: PINIA_ROOT_LABEL
    } : {
      id: store.$id,
      label: store.$id
    };
  }
  function formatStoreForInspectorState(store) {
    if (isPinia(store)) {
      const storeNames = Array.from(store._s.keys());
      const storeMap = store._s;
      const state2 = {
        state: storeNames.map((storeId) => ({
          editable: true,
          key: storeId,
          value: store.state.value[storeId]
        })),
        getters: storeNames.filter((id) => storeMap.get(id)._getters).map((id) => {
          const store2 = storeMap.get(id);
          return {
            editable: false,
            key: id,
            value: store2._getters.reduce((getters, key) => {
              getters[key] = store2[key];
              return getters;
            }, {})
          };
        })
      };
      return state2;
    }
    const state = {
      state: Object.keys(store.$state).map((key) => ({
        editable: true,
        key,
        value: store.$state[key]
      }))
    };
    if (store._getters && store._getters.length) {
      state.getters = store._getters.map((getterName) => ({
        editable: false,
        key: getterName,
        value: store[getterName]
      }));
    }
    if (store._customProperties.size) {
      state.customProperties = Array.from(store._customProperties).map((key) => ({
        editable: true,
        key,
        value: store[key]
      }));
    }
    return state;
  }
  function formatEventData(events) {
    if (!events)
      return {};
    if (Array.isArray(events)) {
      return events.reduce((data, event) => {
        data.keys.push(event.key);
        data.operations.push(event.type);
        data.oldValue[event.key] = event.oldValue;
        data.newValue[event.key] = event.newValue;
        return data;
      }, {
        oldValue: {},
        keys: [],
        operations: [],
        newValue: {}
      });
    } else {
      return {
        operation: formatDisplay(events.type),
        key: formatDisplay(events.key),
        oldValue: events.oldValue,
        newValue: events.newValue
      };
    }
  }
  function formatMutationType(type) {
    switch (type) {
      case MutationType.direct:
        return "mutation";
      case MutationType.patchFunction:
        return "$patch";
      case MutationType.patchObject:
        return "$patch";
      default:
        return "unknown";
    }
  }
  let isTimelineActive = true;
  const componentStateTypes = [];
  const MUTATIONS_LAYER_ID = "pinia:mutations";
  const INSPECTOR_ID = "pinia";
  const { assign: assign$1 } = Object;
  const getStoreType = (id) => "🍍 " + id;
  function registerPiniaDevtools(app, pinia) {
    setupDevtoolsPlugin({
      id: "dev.esm.pinia",
      label: "Pinia 🍍",
      logo: "https://pinia.vuejs.org/logo.svg",
      packageName: "pinia",
      homepage: "https://pinia.vuejs.org",
      componentStateTypes,
      app
    }, (api) => {
      if (typeof api.now !== "function") {
        toastMessage("You seem to be using an outdated version of Vue Devtools. Are you still using the Beta release instead of the stable one? You can find the links at https://devtools.vuejs.org/guide/installation.html.");
      }
      api.addTimelineLayer({
        id: MUTATIONS_LAYER_ID,
        label: `Pinia 🍍`,
        color: 15064968
      });
      api.addInspector({
        id: INSPECTOR_ID,
        label: "Pinia 🍍",
        icon: "storage",
        treeFilterPlaceholder: "Search stores",
        actions: [
          {
            icon: "content_copy",
            action: () => {
              actionGlobalCopyState(pinia);
            },
            tooltip: "Serialize and copy the state"
          },
          {
            icon: "content_paste",
            action: async () => {
              await actionGlobalPasteState(pinia);
              api.sendInspectorTree(INSPECTOR_ID);
              api.sendInspectorState(INSPECTOR_ID);
            },
            tooltip: "Replace the state with the content of your clipboard"
          },
          {
            icon: "save",
            action: () => {
              actionGlobalSaveState(pinia);
            },
            tooltip: "Save the state as a JSON file"
          },
          {
            icon: "folder_open",
            action: async () => {
              await actionGlobalOpenStateFile(pinia);
              api.sendInspectorTree(INSPECTOR_ID);
              api.sendInspectorState(INSPECTOR_ID);
            },
            tooltip: "Import the state from a JSON file"
          }
        ],
        nodeActions: [
          {
            icon: "restore",
            tooltip: 'Reset the state (with "$reset")',
            action: (nodeId) => {
              const store = pinia._s.get(nodeId);
              if (!store) {
                toastMessage(`Cannot reset "${nodeId}" store because it wasn't found.`, "warn");
              } else if (typeof store.$reset !== "function") {
                toastMessage(`Cannot reset "${nodeId}" store because it doesn't have a "$reset" method implemented.`, "warn");
              } else {
                store.$reset();
                toastMessage(`Store "${nodeId}" reset.`);
              }
            }
          }
        ]
      });
      api.on.inspectComponent((payload, ctx) => {
        const proxy = payload.componentInstance && payload.componentInstance.proxy;
        if (proxy && proxy._pStores) {
          const piniaStores = payload.componentInstance.proxy._pStores;
          Object.values(piniaStores).forEach((store) => {
            payload.instanceData.state.push({
              type: getStoreType(store.$id),
              key: "state",
              editable: true,
              value: store._isOptionsAPI ? {
                _custom: {
                  value: vue.toRaw(store.$state),
                  actions: [
                    {
                      icon: "restore",
                      tooltip: "Reset the state of this store",
                      action: () => store.$reset()
                    }
                  ]
                }
              } : (
                // NOTE: workaround to unwrap transferred refs
                Object.keys(store.$state).reduce((state, key) => {
                  state[key] = store.$state[key];
                  return state;
                }, {})
              )
            });
            if (store._getters && store._getters.length) {
              payload.instanceData.state.push({
                type: getStoreType(store.$id),
                key: "getters",
                editable: false,
                value: store._getters.reduce((getters, key) => {
                  try {
                    getters[key] = store[key];
                  } catch (error) {
                    getters[key] = error;
                  }
                  return getters;
                }, {})
              });
            }
          });
        }
      });
      api.on.getInspectorTree((payload) => {
        if (payload.app === app && payload.inspectorId === INSPECTOR_ID) {
          let stores = [pinia];
          stores = stores.concat(Array.from(pinia._s.values()));
          payload.rootNodes = (payload.filter ? stores.filter((store) => "$id" in store ? store.$id.toLowerCase().includes(payload.filter.toLowerCase()) : PINIA_ROOT_LABEL.toLowerCase().includes(payload.filter.toLowerCase())) : stores).map(formatStoreForInspectorTree);
        }
      });
      api.on.getInspectorState((payload) => {
        if (payload.app === app && payload.inspectorId === INSPECTOR_ID) {
          const inspectedStore = payload.nodeId === PINIA_ROOT_ID ? pinia : pinia._s.get(payload.nodeId);
          if (!inspectedStore) {
            return;
          }
          if (inspectedStore) {
            payload.state = formatStoreForInspectorState(inspectedStore);
          }
        }
      });
      api.on.editInspectorState((payload, ctx) => {
        if (payload.app === app && payload.inspectorId === INSPECTOR_ID) {
          const inspectedStore = payload.nodeId === PINIA_ROOT_ID ? pinia : pinia._s.get(payload.nodeId);
          if (!inspectedStore) {
            return toastMessage(`store "${payload.nodeId}" not found`, "error");
          }
          const { path } = payload;
          if (!isPinia(inspectedStore)) {
            if (path.length !== 1 || !inspectedStore._customProperties.has(path[0]) || path[0] in inspectedStore.$state) {
              path.unshift("$state");
            }
          } else {
            path.unshift("state");
          }
          isTimelineActive = false;
          payload.set(inspectedStore, path, payload.state.value);
          isTimelineActive = true;
        }
      });
      api.on.editComponentState((payload) => {
        if (payload.type.startsWith("🍍")) {
          const storeId = payload.type.replace(/^🍍\s*/, "");
          const store = pinia._s.get(storeId);
          if (!store) {
            return toastMessage(`store "${storeId}" not found`, "error");
          }
          const { path } = payload;
          if (path[0] !== "state") {
            return toastMessage(`Invalid path for store "${storeId}":
${path}
Only state can be modified.`);
          }
          path[0] = "$state";
          isTimelineActive = false;
          payload.set(store, path, payload.state.value);
          isTimelineActive = true;
        }
      });
    });
  }
  function addStoreToDevtools(app, store) {
    if (!componentStateTypes.includes(getStoreType(store.$id))) {
      componentStateTypes.push(getStoreType(store.$id));
    }
    setupDevtoolsPlugin({
      id: "dev.esm.pinia",
      label: "Pinia 🍍",
      logo: "https://pinia.vuejs.org/logo.svg",
      packageName: "pinia",
      homepage: "https://pinia.vuejs.org",
      componentStateTypes,
      app,
      settings: {
        logStoreChanges: {
          label: "Notify about new/deleted stores",
          type: "boolean",
          defaultValue: true
        }
        // useEmojis: {
        //   label: 'Use emojis in messages ⚡️',
        //   type: 'boolean',
        //   defaultValue: true,
        // },
      }
    }, (api) => {
      const now2 = typeof api.now === "function" ? api.now.bind(api) : Date.now;
      store.$onAction(({ after, onError, name, args }) => {
        const groupId = runningActionId++;
        api.addTimelineEvent({
          layerId: MUTATIONS_LAYER_ID,
          event: {
            time: now2(),
            title: "🛫 " + name,
            subtitle: "start",
            data: {
              store: formatDisplay(store.$id),
              action: formatDisplay(name),
              args
            },
            groupId
          }
        });
        after((result) => {
          activeAction = void 0;
          api.addTimelineEvent({
            layerId: MUTATIONS_LAYER_ID,
            event: {
              time: now2(),
              title: "🛬 " + name,
              subtitle: "end",
              data: {
                store: formatDisplay(store.$id),
                action: formatDisplay(name),
                args,
                result
              },
              groupId
            }
          });
        });
        onError((error) => {
          activeAction = void 0;
          api.addTimelineEvent({
            layerId: MUTATIONS_LAYER_ID,
            event: {
              time: now2(),
              logType: "error",
              title: "💥 " + name,
              subtitle: "end",
              data: {
                store: formatDisplay(store.$id),
                action: formatDisplay(name),
                args,
                error
              },
              groupId
            }
          });
        });
      }, true);
      store._customProperties.forEach((name) => {
        vue.watch(() => vue.unref(store[name]), (newValue, oldValue) => {
          api.notifyComponentUpdate();
          api.sendInspectorState(INSPECTOR_ID);
          if (isTimelineActive) {
            api.addTimelineEvent({
              layerId: MUTATIONS_LAYER_ID,
              event: {
                time: now2(),
                title: "Change",
                subtitle: name,
                data: {
                  newValue,
                  oldValue
                },
                groupId: activeAction
              }
            });
          }
        }, { deep: true });
      });
      store.$subscribe(({ events, type }, state) => {
        api.notifyComponentUpdate();
        api.sendInspectorState(INSPECTOR_ID);
        if (!isTimelineActive)
          return;
        const eventData = {
          time: now2(),
          title: formatMutationType(type),
          data: assign$1({ store: formatDisplay(store.$id) }, formatEventData(events)),
          groupId: activeAction
        };
        if (type === MutationType.patchFunction) {
          eventData.subtitle = "⤵️";
        } else if (type === MutationType.patchObject) {
          eventData.subtitle = "🧩";
        } else if (events && !Array.isArray(events)) {
          eventData.subtitle = events.type;
        }
        if (events) {
          eventData.data["rawEvent(s)"] = {
            _custom: {
              display: "DebuggerEvent",
              type: "object",
              tooltip: "raw DebuggerEvent[]",
              value: events
            }
          };
        }
        api.addTimelineEvent({
          layerId: MUTATIONS_LAYER_ID,
          event: eventData
        });
      }, { detached: true, flush: "sync" });
      const hotUpdate = store._hotUpdate;
      store._hotUpdate = vue.markRaw((newStore) => {
        hotUpdate(newStore);
        api.addTimelineEvent({
          layerId: MUTATIONS_LAYER_ID,
          event: {
            time: now2(),
            title: "🔥 " + store.$id,
            subtitle: "HMR update",
            data: {
              store: formatDisplay(store.$id),
              info: formatDisplay(`HMR update`)
            }
          }
        });
        api.notifyComponentUpdate();
        api.sendInspectorTree(INSPECTOR_ID);
        api.sendInspectorState(INSPECTOR_ID);
      });
      const { $dispose } = store;
      store.$dispose = () => {
        $dispose();
        api.notifyComponentUpdate();
        api.sendInspectorTree(INSPECTOR_ID);
        api.sendInspectorState(INSPECTOR_ID);
        api.getSettings().logStoreChanges && toastMessage(`Disposed "${store.$id}" store 🗑`);
      };
      api.notifyComponentUpdate();
      api.sendInspectorTree(INSPECTOR_ID);
      api.sendInspectorState(INSPECTOR_ID);
      api.getSettings().logStoreChanges && toastMessage(`"${store.$id}" store installed 🆕`);
    });
  }
  let runningActionId = 0;
  let activeAction;
  function patchActionForGrouping(store, actionNames, wrapWithProxy) {
    const actions = actionNames.reduce((storeActions, actionName) => {
      storeActions[actionName] = vue.toRaw(store)[actionName];
      return storeActions;
    }, {});
    for (const actionName in actions) {
      store[actionName] = function() {
        const _actionId = runningActionId;
        const trackedStore = wrapWithProxy ? new Proxy(store, {
          get(...args) {
            activeAction = _actionId;
            return Reflect.get(...args);
          },
          set(...args) {
            activeAction = _actionId;
            return Reflect.set(...args);
          }
        }) : store;
        activeAction = _actionId;
        const retValue = actions[actionName].apply(trackedStore, arguments);
        activeAction = void 0;
        return retValue;
      };
    }
  }
  function devtoolsPlugin({ app, store, options }) {
    if (store.$id.startsWith("__hot:")) {
      return;
    }
    store._isOptionsAPI = !!options.state;
    patchActionForGrouping(store, Object.keys(options.actions), store._isOptionsAPI);
    const originalHotUpdate = store._hotUpdate;
    vue.toRaw(store)._hotUpdate = function(newStore) {
      originalHotUpdate.apply(this, arguments);
      patchActionForGrouping(store, Object.keys(newStore._hmrPayload.actions), !!store._isOptionsAPI);
    };
    addStoreToDevtools(
      app,
      // FIXME: is there a way to allow the assignment from Store<Id, S, G, A> to StoreGeneric?
      store
    );
  }
  function createPinia() {
    const scope = vue.effectScope(true);
    const state = scope.run(() => vue.ref({}));
    let _p = [];
    let toBeInstalled = [];
    const pinia = vue.markRaw({
      install(app) {
        setActivePinia(pinia);
        {
          pinia._a = app;
          app.provide(piniaSymbol, pinia);
          app.config.globalProperties.$pinia = pinia;
          if (USE_DEVTOOLS) {
            registerPiniaDevtools(app, pinia);
          }
          toBeInstalled.forEach((plugin) => _p.push(plugin));
          toBeInstalled = [];
        }
      },
      use(plugin) {
        if (!this._a && !isVue2) {
          toBeInstalled.push(plugin);
        } else {
          _p.push(plugin);
        }
        return this;
      },
      _p,
      // it's actually undefined here
      // @ts-expect-error
      _a: null,
      _e: scope,
      _s: /* @__PURE__ */ new Map(),
      state
    });
    if (USE_DEVTOOLS && typeof Proxy !== "undefined") {
      pinia.use(devtoolsPlugin);
    }
    return pinia;
  }
  function patchObject(newState, oldState) {
    for (const key in oldState) {
      const subPatch = oldState[key];
      if (!(key in newState)) {
        continue;
      }
      const targetValue = newState[key];
      if (isPlainObject(targetValue) && isPlainObject(subPatch) && !vue.isRef(subPatch) && !vue.isReactive(subPatch)) {
        newState[key] = patchObject(targetValue, subPatch);
      } else {
        {
          newState[key] = subPatch;
        }
      }
    }
    return newState;
  }
  const noop = () => {
  };
  function addSubscription(subscriptions, callback, detached, onCleanup = noop) {
    subscriptions.push(callback);
    const removeSubscription = () => {
      const idx = subscriptions.indexOf(callback);
      if (idx > -1) {
        subscriptions.splice(idx, 1);
        onCleanup();
      }
    };
    if (!detached && vue.getCurrentScope()) {
      vue.onScopeDispose(removeSubscription);
    }
    return removeSubscription;
  }
  function triggerSubscriptions(subscriptions, ...args) {
    subscriptions.slice().forEach((callback) => {
      callback(...args);
    });
  }
  const fallbackRunWithContext = (fn) => fn();
  function mergeReactiveObjects(target, patchToApply) {
    if (target instanceof Map && patchToApply instanceof Map) {
      patchToApply.forEach((value, key) => target.set(key, value));
    }
    if (target instanceof Set && patchToApply instanceof Set) {
      patchToApply.forEach(target.add, target);
    }
    for (const key in patchToApply) {
      if (!patchToApply.hasOwnProperty(key))
        continue;
      const subPatch = patchToApply[key];
      const targetValue = target[key];
      if (isPlainObject(targetValue) && isPlainObject(subPatch) && target.hasOwnProperty(key) && !vue.isRef(subPatch) && !vue.isReactive(subPatch)) {
        target[key] = mergeReactiveObjects(targetValue, subPatch);
      } else {
        target[key] = subPatch;
      }
    }
    return target;
  }
  const skipHydrateSymbol = Symbol("pinia:skipHydration");
  function shouldHydrate(obj) {
    return !isPlainObject(obj) || !obj.hasOwnProperty(skipHydrateSymbol);
  }
  const { assign } = Object;
  function isComputed(o) {
    return !!(vue.isRef(o) && o.effect);
  }
  function createOptionsStore(id, options, pinia, hot) {
    const { state, actions, getters } = options;
    const initialState = pinia.state.value[id];
    let store;
    function setup() {
      if (!initialState && !hot) {
        {
          pinia.state.value[id] = state ? state() : {};
        }
      }
      const localState = hot ? (
        // use ref() to unwrap refs inside state TODO: check if this is still necessary
        vue.toRefs(vue.ref(state ? state() : {}).value)
      ) : vue.toRefs(pinia.state.value[id]);
      return assign(localState, actions, Object.keys(getters || {}).reduce((computedGetters, name) => {
        if (name in localState) {
          console.warn(`[🍍]: A getter cannot have the same name as another state property. Rename one of them. Found with "${name}" in store "${id}".`);
        }
        computedGetters[name] = vue.markRaw(vue.computed(() => {
          setActivePinia(pinia);
          const store2 = pinia._s.get(id);
          return getters[name].call(store2, store2);
        }));
        return computedGetters;
      }, {}));
    }
    store = createSetupStore(id, setup, options, pinia, hot, true);
    return store;
  }
  function createSetupStore($id, setup, options = {}, pinia, hot, isOptionsStore) {
    let scope;
    const optionsForPlugin = assign({ actions: {} }, options);
    if (!pinia._e.active) {
      throw new Error("Pinia destroyed");
    }
    const $subscribeOptions = {
      deep: true
      // flush: 'post',
    };
    {
      $subscribeOptions.onTrigger = (event) => {
        if (isListening) {
          debuggerEvents = event;
        } else if (isListening == false && !store._hotUpdating) {
          if (Array.isArray(debuggerEvents)) {
            debuggerEvents.push(event);
          } else {
            console.error("🍍 debuggerEvents should be an array. This is most likely an internal Pinia bug.");
          }
        }
      };
    }
    let isListening;
    let isSyncListening;
    let subscriptions = [];
    let actionSubscriptions = [];
    let debuggerEvents;
    const initialState = pinia.state.value[$id];
    if (!isOptionsStore && !initialState && !hot) {
      {
        pinia.state.value[$id] = {};
      }
    }
    const hotState = vue.ref({});
    let activeListener;
    function $patch(partialStateOrMutator) {
      let subscriptionMutation;
      isListening = isSyncListening = false;
      {
        debuggerEvents = [];
      }
      if (typeof partialStateOrMutator === "function") {
        partialStateOrMutator(pinia.state.value[$id]);
        subscriptionMutation = {
          type: MutationType.patchFunction,
          storeId: $id,
          events: debuggerEvents
        };
      } else {
        mergeReactiveObjects(pinia.state.value[$id], partialStateOrMutator);
        subscriptionMutation = {
          type: MutationType.patchObject,
          payload: partialStateOrMutator,
          storeId: $id,
          events: debuggerEvents
        };
      }
      const myListenerId = activeListener = Symbol();
      vue.nextTick().then(() => {
        if (activeListener === myListenerId) {
          isListening = true;
        }
      });
      isSyncListening = true;
      triggerSubscriptions(subscriptions, subscriptionMutation, pinia.state.value[$id]);
    }
    const $reset = isOptionsStore ? function $reset2() {
      const { state } = options;
      const newState = state ? state() : {};
      this.$patch(($state) => {
        assign($state, newState);
      });
    } : (
      /* istanbul ignore next */
      () => {
        throw new Error(`🍍: Store "${$id}" is built using the setup syntax and does not implement $reset().`);
      }
    );
    function $dispose() {
      scope.stop();
      subscriptions = [];
      actionSubscriptions = [];
      pinia._s.delete($id);
    }
    function wrapAction(name, action) {
      return function() {
        setActivePinia(pinia);
        const args = Array.from(arguments);
        const afterCallbackList = [];
        const onErrorCallbackList = [];
        function after(callback) {
          afterCallbackList.push(callback);
        }
        function onError(callback) {
          onErrorCallbackList.push(callback);
        }
        triggerSubscriptions(actionSubscriptions, {
          args,
          name,
          store,
          after,
          onError
        });
        let ret;
        try {
          ret = action.apply(this && this.$id === $id ? this : store, args);
        } catch (error) {
          triggerSubscriptions(onErrorCallbackList, error);
          throw error;
        }
        if (ret instanceof Promise) {
          return ret.then((value) => {
            triggerSubscriptions(afterCallbackList, value);
            return value;
          }).catch((error) => {
            triggerSubscriptions(onErrorCallbackList, error);
            return Promise.reject(error);
          });
        }
        triggerSubscriptions(afterCallbackList, ret);
        return ret;
      };
    }
    const _hmrPayload = /* @__PURE__ */ vue.markRaw({
      actions: {},
      getters: {},
      state: [],
      hotState
    });
    const partialStore = {
      _p: pinia,
      // _s: scope,
      $id,
      $onAction: addSubscription.bind(null, actionSubscriptions),
      $patch,
      $reset,
      $subscribe(callback, options2 = {}) {
        const removeSubscription = addSubscription(subscriptions, callback, options2.detached, () => stopWatcher());
        const stopWatcher = scope.run(() => vue.watch(() => pinia.state.value[$id], (state) => {
          if (options2.flush === "sync" ? isSyncListening : isListening) {
            callback({
              storeId: $id,
              type: MutationType.direct,
              events: debuggerEvents
            }, state);
          }
        }, assign({}, $subscribeOptions, options2)));
        return removeSubscription;
      },
      $dispose
    };
    const store = vue.reactive(assign(
      {
        _hmrPayload,
        _customProperties: vue.markRaw(/* @__PURE__ */ new Set())
        // devtools custom properties
      },
      partialStore
      // must be added later
      // setupStore
    ));
    pinia._s.set($id, store);
    const runWithContext = pinia._a && pinia._a.runWithContext || fallbackRunWithContext;
    const setupStore = runWithContext(() => pinia._e.run(() => (scope = vue.effectScope()).run(setup)));
    for (const key in setupStore) {
      const prop = setupStore[key];
      if (vue.isRef(prop) && !isComputed(prop) || vue.isReactive(prop)) {
        if (hot) {
          set(hotState.value, key, vue.toRef(setupStore, key));
        } else if (!isOptionsStore) {
          if (initialState && shouldHydrate(prop)) {
            if (vue.isRef(prop)) {
              prop.value = initialState[key];
            } else {
              mergeReactiveObjects(prop, initialState[key]);
            }
          }
          {
            pinia.state.value[$id][key] = prop;
          }
        }
        {
          _hmrPayload.state.push(key);
        }
      } else if (typeof prop === "function") {
        const actionValue = hot ? prop : wrapAction(key, prop);
        {
          setupStore[key] = actionValue;
        }
        {
          _hmrPayload.actions[key] = prop;
        }
        optionsForPlugin.actions[key] = prop;
      } else {
        if (isComputed(prop)) {
          _hmrPayload.getters[key] = isOptionsStore ? (
            // @ts-expect-error
            options.getters[key]
          ) : prop;
          if (IS_CLIENT) {
            const getters = setupStore._getters || // @ts-expect-error: same
            (setupStore._getters = vue.markRaw([]));
            getters.push(key);
          }
        }
      }
    }
    {
      assign(store, setupStore);
      assign(vue.toRaw(store), setupStore);
    }
    Object.defineProperty(store, "$state", {
      get: () => hot ? hotState.value : pinia.state.value[$id],
      set: (state) => {
        if (hot) {
          throw new Error("cannot set hotState");
        }
        $patch(($state) => {
          assign($state, state);
        });
      }
    });
    {
      store._hotUpdate = vue.markRaw((newStore) => {
        store._hotUpdating = true;
        newStore._hmrPayload.state.forEach((stateKey) => {
          if (stateKey in store.$state) {
            const newStateTarget = newStore.$state[stateKey];
            const oldStateSource = store.$state[stateKey];
            if (typeof newStateTarget === "object" && isPlainObject(newStateTarget) && isPlainObject(oldStateSource)) {
              patchObject(newStateTarget, oldStateSource);
            } else {
              newStore.$state[stateKey] = oldStateSource;
            }
          }
          set(store, stateKey, vue.toRef(newStore.$state, stateKey));
        });
        Object.keys(store.$state).forEach((stateKey) => {
          if (!(stateKey in newStore.$state)) {
            del(store, stateKey);
          }
        });
        isListening = false;
        isSyncListening = false;
        pinia.state.value[$id] = vue.toRef(newStore._hmrPayload, "hotState");
        isSyncListening = true;
        vue.nextTick().then(() => {
          isListening = true;
        });
        for (const actionName in newStore._hmrPayload.actions) {
          const action = newStore[actionName];
          set(store, actionName, wrapAction(actionName, action));
        }
        for (const getterName in newStore._hmrPayload.getters) {
          const getter = newStore._hmrPayload.getters[getterName];
          const getterValue = isOptionsStore ? (
            // special handling of options api
            vue.computed(() => {
              setActivePinia(pinia);
              return getter.call(store, store);
            })
          ) : getter;
          set(store, getterName, getterValue);
        }
        Object.keys(store._hmrPayload.getters).forEach((key) => {
          if (!(key in newStore._hmrPayload.getters)) {
            del(store, key);
          }
        });
        Object.keys(store._hmrPayload.actions).forEach((key) => {
          if (!(key in newStore._hmrPayload.actions)) {
            del(store, key);
          }
        });
        store._hmrPayload = newStore._hmrPayload;
        store._getters = newStore._getters;
        store._hotUpdating = false;
      });
    }
    if (USE_DEVTOOLS) {
      const nonEnumerable = {
        writable: true,
        configurable: true,
        // avoid warning on devtools trying to display this property
        enumerable: false
      };
      ["_p", "_hmrPayload", "_getters", "_customProperties"].forEach((p) => {
        Object.defineProperty(store, p, assign({ value: store[p] }, nonEnumerable));
      });
    }
    pinia._p.forEach((extender) => {
      if (USE_DEVTOOLS) {
        const extensions = scope.run(() => extender({
          store,
          app: pinia._a,
          pinia,
          options: optionsForPlugin
        }));
        Object.keys(extensions || {}).forEach((key) => store._customProperties.add(key));
        assign(store, extensions);
      } else {
        assign(store, scope.run(() => extender({
          store,
          app: pinia._a,
          pinia,
          options: optionsForPlugin
        })));
      }
    });
    if (store.$state && typeof store.$state === "object" && typeof store.$state.constructor === "function" && !store.$state.constructor.toString().includes("[native code]")) {
      console.warn(`[🍍]: The "state" must be a plain object. It cannot be
	state: () => new MyClass()
Found in store "${store.$id}".`);
    }
    if (initialState && isOptionsStore && options.hydrate) {
      options.hydrate(store.$state, initialState);
    }
    isListening = true;
    isSyncListening = true;
    return store;
  }
  function defineStore(idOrOptions, setup, setupOptions) {
    let id;
    let options;
    const isSetupStore = typeof setup === "function";
    if (typeof idOrOptions === "string") {
      id = idOrOptions;
      options = isSetupStore ? setupOptions : setup;
    } else {
      options = idOrOptions;
      id = idOrOptions.id;
      if (typeof id !== "string") {
        throw new Error(`[🍍]: "defineStore()" must be passed a store id as its first argument.`);
      }
    }
    function useStore(pinia, hot) {
      const hasContext = vue.hasInjectionContext();
      pinia = // in test mode, ignore the argument provided as we can always retrieve a
      // pinia instance with getActivePinia()
      pinia || (hasContext ? vue.inject(piniaSymbol, null) : null);
      if (pinia)
        setActivePinia(pinia);
      if (!activePinia) {
        throw new Error(`[🍍]: "getActivePinia()" was called but there was no active Pinia. Are you trying to use a store before calling "app.use(pinia)"?
See https://pinia.vuejs.org/core-concepts/outside-component-usage.html for help.
This will fail in production.`);
      }
      pinia = activePinia;
      if (!pinia._s.has(id)) {
        if (isSetupStore) {
          createSetupStore(id, setup, options, pinia);
        } else {
          createOptionsStore(id, options, pinia);
        }
        {
          useStore._pinia = pinia;
        }
      }
      const store = pinia._s.get(id);
      if (hot) {
        const hotId = "__hot:" + id;
        const newStore = isSetupStore ? createSetupStore(hotId, setup, options, pinia, true) : createOptionsStore(hotId, assign({}, options), pinia, true);
        hot._hotUpdate(newStore);
        delete pinia.state.value[hotId];
        pinia._s.delete(hotId);
      }
      if (IS_CLIENT) {
        const currentInstance = vue.getCurrentInstance();
        if (currentInstance && currentInstance.proxy && // avoid adding stores that are just built for hot module replacement
        !hot) {
          const vm = currentInstance.proxy;
          const cache2 = "_pStores" in vm ? vm._pStores : vm._pStores = {};
          cache2[id] = store;
        }
      }
      return store;
    }
    useStore.$id = id;
    return useStore;
  }
  const STORAGE_USER_INFO = "userInfo";
  const STORAGE_FAVORITES = "favorites";
  const useAppStore = defineStore("app", {
    state: () => ({
      userInfo: null,
      favorites: []
    }),
    getters: {
      isFavorited: (state) => (kpId) => Array.isArray(state.favorites) && state.favorites.includes(kpId)
    },
    actions: {
      hydrateFromStorage() {
        try {
          const userInfo = uni.getStorageSync(STORAGE_USER_INFO);
          const favorites = uni.getStorageSync(STORAGE_FAVORITES);
          this.userInfo = userInfo && typeof userInfo === "object" ? userInfo : null;
          this.favorites = Array.isArray(favorites) ? favorites : [];
        } catch {
          this.userInfo = null;
          this.favorites = [];
        }
      },
      /** 本地昵称、头像（头像可为本地 savedFilePath 或网络 URL） */
      saveLocalProfile({ nickName, avatarUrl }) {
        const next = {
          nickName: nickName || "",
          avatarUrl: avatarUrl || ""
        };
        this.userInfo = next;
        uni.setStorageSync(STORAGE_USER_INFO, next);
      },
      /** 切换收藏并写入 uni.setStorage */
      toggleFavoriteKp(kpId) {
        const id = String(kpId || "").trim();
        if (!id) {
          return { isFavorited: false, favorites: this.favorites };
        }
        const set2 = new Set(Array.isArray(this.favorites) ? [...this.favorites] : []);
        let isFavorited;
        if (set2.has(id)) {
          set2.delete(id);
          isFavorited = false;
        } else {
          set2.add(id);
          isFavorited = true;
        }
        const next = [...set2];
        this.favorites = next;
        uni.setStorageSync(STORAGE_FAVORITES, next);
        return { isFavorited, favorites: next };
      },
      setFavorites(list) {
        const next = Array.isArray(list) ? [...list] : [];
        this.favorites = next;
        uni.setStorageSync(STORAGE_FAVORITES, next);
      }
    }
  });
  const defaultAvatarImg = "/assets/icon_day.d16fa55d.png";
  const _imports_0$1 = "/static/icons/star_filled.png";
  const _imports_2 = "/static/icons/edit.png";
  const ABOUT_DIALOG_CONTENT = "本应用中的知识点参考了王道408辅导书，加上本人的总结整理而成，用于辅助各位考研er复习。\n\n如有疑问请联系wx：blingc_l";
  const _sfc_main$5 = {
    components: { NavBar: __easycom_0, CustomTabBar },
    data() {
      return {
        nickName: "",
        /** 自定义头像本地路径；空字符串表示使用默认图（打包后的 icon_day） */
        avatarUrl: "",
        defaultAvatarUrl: defaultAvatarImg,
        showEditProfilePopup: false,
        editTempAvatarUrl: "",
        editNickName: "",
        editProfileLoading: false,
        showFeedbackPopup: false,
        feedbackText: "",
        feedbackSubmitting: false
      };
    },
    computed: {
      favoriteCountText() {
        const appStore = useAppStore();
        return `${appStore.favorites.length}个知识点`;
      },
      feedbackCharCount() {
        return String(this.feedbackText || "").length;
      },
      displayAvatar() {
        return this.avatarUrl ? this.avatarUrl : this.defaultAvatarUrl;
      },
      editDialogAvatar() {
        return this.editTempAvatarUrl || this.displayAvatar;
      }
    },
    onShow() {
      useAppStore().hydrateFromStorage();
      this.syncFromStore();
    },
    methods: {
      syncFromStore() {
        const appStore = useAppStore();
        if (appStore.userInfo) {
          const info = appStore.userInfo;
          this.nickName = info.nickName || "";
          const raw = info.avatarUrl ? String(info.avatarUrl) : "";
          if (!raw || raw === "/static/icons/icon_day.png") {
            this.avatarUrl = "";
          } else {
            this.avatarUrl = raw;
          }
        } else {
          this.nickName = "";
          this.avatarUrl = "";
        }
      },
      onOpenEditProfile() {
        this.showEditProfilePopup = true;
        this.editTempAvatarUrl = "";
        this.editNickName = this.nickName || "";
      },
      onEditPickAvatar() {
        uni.chooseImage({
          count: 1,
          sizeType: ["compressed"],
          sourceType: ["album", "camera"],
          success: (res) => {
            const path = res.tempFilePaths && res.tempFilePaths[0];
            if (path)
              this.editTempAvatarUrl = path;
          }
        });
      },
      onCancelEditProfile() {
        this.showEditProfilePopup = false;
        this.editTempAvatarUrl = "";
        this.editNickName = "";
        this.editProfileLoading = false;
      },
      async onSaveEditProfile() {
        const nick = (this.editNickName || "").trim();
        if (!nick) {
          uni.showToast({ title: "请输入昵称", icon: "none" });
          return;
        }
        this.editProfileLoading = true;
        uni.showLoading({ title: "保存中", mask: true });
        try {
          let avatarPath = "";
          if (this.editTempAvatarUrl) {
            if (this.editTempAvatarUrl.indexOf("http") === 0) {
              avatarPath = this.editTempAvatarUrl;
            } else {
              avatarPath = await this._saveAvatarToLocal(this.editTempAvatarUrl);
            }
          } else {
            avatarPath = this.avatarUrl || "";
          }
          const appStore = useAppStore();
          appStore.saveLocalProfile({ nickName: nick, avatarUrl: avatarPath });
          this.nickName = nick;
          this.avatarUrl = avatarPath;
          this.showEditProfilePopup = false;
          this.editTempAvatarUrl = "";
          uni.showToast({ title: "已保存到本机", icon: "none" });
        } catch (err) {
          uni.showToast({ title: err && err.message || "保存失败", icon: "none" });
        } finally {
          uni.hideLoading();
          this.editProfileLoading = false;
        }
      },
      _saveAvatarToLocal(tempFilePath) {
        return new Promise((resolve) => {
          if (!tempFilePath || tempFilePath.indexOf("http") === 0) {
            resolve(tempFilePath || "");
            return;
          }
          uni.saveFile({
            tempFilePath,
            success: (res) => resolve(res.savedFilePath || tempFilePath),
            fail: () => resolve(tempFilePath)
          });
        });
      },
      onFavoriteTap() {
        uni.navigateTo({ url: "/pages/favorites/favorites" });
      },
      onAboutTap() {
        uni.showModal({
          title: "说明",
          content: ABOUT_DIALOG_CONTENT,
          showCancel: false,
          confirmText: "我知道了"
        });
      },
      onFeedbackTap() {
        this.showFeedbackPopup = true;
        this.feedbackText = "";
      },
      onFeedbackCancel() {
        this.showFeedbackPopup = false;
        this.feedbackText = "";
        this.feedbackSubmitting = false;
      },
      onFeedbackSubmit() {
        const text = (this.feedbackText || "").trim();
        if (!text) {
          uni.showToast({ title: "请输入反馈内容", icon: "none" });
          return;
        }
        this.feedbackSubmitting = true;
        try {
          uni.setClipboardData({
            data: text,
            success: () => {
              this.showFeedbackPopup = false;
              this.feedbackText = "";
              uni.showToast({ title: "已复制到剪贴板", icon: "none" });
            },
            fail: () => {
              uni.showToast({ title: "复制失败", icon: "none" });
            }
          });
        } finally {
          this.feedbackSubmitting = false;
        }
      }
    }
  };
  function _sfc_render$5(_ctx, _cache, $props, $setup, $data, $options) {
    const _component_nav_bar = resolveEasycom(vue.resolveDynamicComponent("nav-bar"), __easycom_0);
    const _component_custom_tab_bar = resolveEasycom(vue.resolveDynamicComponent("custom-tab-bar"), __easycom_1);
    return vue.openBlock(), vue.createElementBlock("view", { class: "page-container profile-page" }, [
      vue.createVNode(_component_nav_bar, {
        title: "我的",
        "show-back": false
      }),
      vue.createElementVNode("view", { class: "profile-top" }, [
        vue.createElementVNode("view", {
          class: "section-user",
          "hover-class": "section-user--hover",
          onClick: _cache[0] || (_cache[0] = (...args) => $options.onOpenEditProfile && $options.onOpenEditProfile(...args))
        }, [
          vue.createElementVNode("view", { class: "user-avatar-ring" }, [
            vue.createElementVNode("image", {
              class: "user-avatar",
              src: $options.displayAvatar,
              mode: "aspectFill"
            }, null, 8, ["src"])
          ]),
          vue.createElementVNode(
            "text",
            { class: "user-name" },
            vue.toDisplayString($data.nickName || "未设置昵称"),
            1
            /* TEXT */
          ),
          vue.createElementVNode("text", { class: "user-edit-tip" }, "轻触编辑资料")
        ])
      ]),
      vue.createElementVNode("view", { class: "menu-section" }, [
        vue.createElementVNode("view", { class: "menu-group" }, [
          vue.createElementVNode("view", {
            class: "menu-cell",
            onClick: _cache[1] || (_cache[1] = (...args) => $options.onFavoriteTap && $options.onFavoriteTap(...args))
          }, [
            vue.createElementVNode("image", {
              class: "menu-icon menu-icon--star",
              src: _imports_0$1,
              mode: "aspectFit"
            }),
            vue.createElementVNode("text", { class: "menu-title menu-title--strong" }, " 我的收藏 "),
            vue.createElementVNode("view", { class: "menu-cell__tail" }, [
              vue.createElementVNode(
                "text",
                { class: "menu-note" },
                vue.toDisplayString($options.favoriteCountText),
                1
                /* TEXT */
              ),
              vue.createElementVNode("text", { class: "menu-arrow" }, "›")
            ])
          ]),
          vue.createElementVNode("view", {
            class: "menu-cell",
            onClick: _cache[2] || (_cache[2] = (...args) => $options.onAboutTap && $options.onAboutTap(...args))
          }, [
            vue.createElementVNode("image", {
              class: "menu-icon",
              src: _imports_1$1,
              mode: "aspectFit"
            }),
            vue.createElementVNode("text", { class: "menu-title menu-title--strong" }, "说明"),
            vue.createElementVNode("view", { class: "menu-cell__tail" }, [
              vue.createElementVNode("text", { class: "menu-arrow" }, "›")
            ])
          ]),
          vue.createElementVNode("view", {
            class: "menu-cell menu-cell--last",
            onClick: _cache[3] || (_cache[3] = (...args) => $options.onFeedbackTap && $options.onFeedbackTap(...args))
          }, [
            vue.createElementVNode("image", {
              class: "menu-icon menu-icon--feedback",
              src: _imports_2,
              mode: "aspectFit"
            }),
            vue.createElementVNode("text", { class: "menu-title menu-title--strong" }, " 反馈 "),
            vue.createElementVNode("view", { class: "menu-cell__tail" }, [
              vue.createElementVNode("text", { class: "menu-arrow" }, "›")
            ])
          ])
        ])
      ]),
      vue.createElementVNode("view", { class: "footer" }, [
        vue.createElementVNode("text", { class: "footer-text" }, "408随身记 · 考研加油")
      ]),
      $data.showEditProfilePopup ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "popup-mask",
        onClick: _cache[9] || (_cache[9] = vue.withModifiers((...args) => $options.onCancelEditProfile && $options.onCancelEditProfile(...args), ["self"]))
      }, [
        vue.createElementVNode("view", {
          class: "edit-profile-popup",
          onClick: _cache[8] || (_cache[8] = vue.withModifiers(() => {
          }, ["stop"]))
        }, [
          vue.createElementVNode("view", { class: "edit-profile-popup__title" }, "编辑资料"),
          vue.createElementVNode("view", { class: "edit-profile-popup__hint" }, "头像请使用相册选择"),
          vue.createElementVNode("view", {
            class: "edit-profile-avatar-outer",
            onClick: _cache[4] || (_cache[4] = (...args) => $options.onEditPickAvatar && $options.onEditPickAvatar(...args))
          }, [
            vue.createElementVNode("image", {
              class: "edit-profile-avatar-img",
              src: $options.editDialogAvatar,
              mode: "aspectFill"
            }, null, 8, ["src"]),
            vue.createElementVNode("view", { class: "edit-profile-avatar-label" }, "点击更换头像")
          ]),
          vue.createElementVNode("view", { class: "edit-profile-nickname" }, [
            vue.createElementVNode("view", { class: "edit-profile-label" }, "昵称"),
            vue.withDirectives(vue.createElementVNode(
              "input",
              {
                "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => $data.editNickName = $event),
                class: "edit-profile-input",
                placeholder: "请输入昵称",
                maxlength: "20"
              },
              null,
              512
              /* NEED_PATCH */
            ), [
              [vue.vModelText, $data.editNickName]
            ])
          ]),
          vue.createElementVNode("view", { class: "edit-profile-popup__actions" }, [
            vue.createElementVNode("button", {
              class: "edit-btn edit-btn--light",
              onClick: _cache[6] || (_cache[6] = (...args) => $options.onCancelEditProfile && $options.onCancelEditProfile(...args))
            }, "取消"),
            vue.createElementVNode("button", {
              class: "edit-btn edit-btn--primary",
              loading: $data.editProfileLoading,
              onClick: _cache[7] || (_cache[7] = (...args) => $options.onSaveEditProfile && $options.onSaveEditProfile(...args))
            }, " 保存 ", 8, ["loading"])
          ])
        ])
      ])) : vue.createCommentVNode("v-if", true),
      $data.showFeedbackPopup ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 1,
        class: "popup-mask",
        onClick: _cache[14] || (_cache[14] = vue.withModifiers((...args) => $options.onFeedbackCancel && $options.onFeedbackCancel(...args), ["self"]))
      }, [
        vue.createElementVNode("view", {
          class: "feedback-popup",
          onClick: _cache[13] || (_cache[13] = vue.withModifiers(() => {
          }, ["stop"]))
        }, [
          vue.createElementVNode("view", { class: "feedback-popup__title" }, "意见反馈"),
          vue.withDirectives(vue.createElementVNode(
            "textarea",
            {
              "onUpdate:modelValue": _cache[10] || (_cache[10] = ($event) => $data.feedbackText = $event),
              class: "feedback-popup__textarea",
              maxlength: "100",
              placeholder: "请输入您的建议或问题（最多100字）",
              "placeholder-class": "feedback-placeholder"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [vue.vModelText, $data.feedbackText]
          ]),
          vue.createElementVNode(
            "view",
            { class: "feedback-popup__count" },
            vue.toDisplayString($options.feedbackCharCount) + "/100",
            1
            /* TEXT */
          ),
          vue.createElementVNode("view", { class: "feedback-popup__actions" }, [
            vue.createElementVNode("button", {
              class: "edit-btn edit-btn--light",
              onClick: _cache[11] || (_cache[11] = (...args) => $options.onFeedbackCancel && $options.onFeedbackCancel(...args))
            }, "取消"),
            vue.createElementVNode("button", {
              class: "edit-btn edit-btn--primary",
              loading: $data.feedbackSubmitting,
              onClick: _cache[12] || (_cache[12] = (...args) => $options.onFeedbackSubmit && $options.onFeedbackSubmit(...args))
            }, " 提交 ", 8, ["loading"])
          ])
        ])
      ])) : vue.createCommentVNode("v-if", true),
      vue.createVNode(_component_custom_tab_bar, { current: 1 })
    ]);
  }
  const PagesProfileProfile = /* @__PURE__ */ _export_sfc(_sfc_main$5, [["render", _sfc_render$5], ["__scopeId", "data-v-dd383ca2"], ["__file", "E:/Project/408_knowledge_share_v2/app/src/pages/profile/profile.vue"]]);
  const _sfc_main$4 = {
    components: { NavBar: __easycom_0 },
    data() {
      return {
        subjectId: "",
        subjectName: "",
        subjectEnName: "",
        subjectIcon: "",
        subjectColor: "",
        subjectBgColor: "",
        chapters: []
      };
    },
    computed: {
      subjectIconUrl() {
        return subjectIconUrl(this.subjectIcon);
      }
    },
    async onLoad(options) {
      const subjectId = (options.id || options.subjectId || "ds").trim();
      const ui = SUBJECT_UI[subjectId] || SUBJECT_UI.ds;
      const fb = SUBJECT_FALLBACK[subjectId];
      uni.showLoading({ title: "加载中" });
      try {
        const [subjects, chapters] = await Promise.all([
          fetchSubjects(),
          fetchChaptersBySubjectId(subjectId)
        ]);
        const list = Array.isArray(subjects) ? subjects : [];
        const row = list.find((s) => (s.subject_id || s.id) === subjectId);
        this.subjectId = subjectId;
        this.subjectName = row && row.name || fb && fb.name || subjectId;
        this.subjectEnName = row && row.enName || fb && fb.enName || "";
        this.subjectIcon = ui.icon;
        this.subjectColor = ui.color;
        this.subjectBgColor = ui.bgColor;
        const ch = Array.isArray(chapters) ? chapters : [];
        this.chapters = ch.map((c) => ({
          id: c.chapter_id || c.id,
          name: c.name || c.chapter_id
        }));
      } catch (err) {
        formatAppLog("error", "at pages/subject/subject.vue:92", "[subject] load", err);
        uni.showToast({ title: "章节加载失败", icon: "none" });
        this.subjectId = subjectId;
        this.subjectName = fb && fb.name || subjectId;
        this.subjectEnName = fb && fb.enName || "";
        this.subjectIcon = ui.icon;
        this.subjectColor = ui.color;
        this.subjectBgColor = ui.bgColor;
        this.chapters = [];
      } finally {
        uni.hideLoading();
      }
    },
    methods: {
      onChapterTap(chapterId, chapterIndex) {
        uni.navigateTo({
          url: `/pages/chapter/chapter?subjectId=${encodeURIComponent(
            this.subjectId
          )}&chapterId=${encodeURIComponent(chapterId)}&chapterIndex=${chapterIndex}`
        });
      }
    }
  };
  function _sfc_render$4(_ctx, _cache, $props, $setup, $data, $options) {
    const _component_nav_bar = resolveEasycom(vue.resolveDynamicComponent("nav-bar"), __easycom_0);
    return vue.openBlock(), vue.createElementBlock("view", { class: "page-container" }, [
      vue.createVNode(_component_nav_bar, { title: $data.subjectName }, null, 8, ["title"]),
      vue.createElementVNode("view", { class: "subject-header" }, [
        vue.createElementVNode(
          "view",
          {
            class: "subject-header__icon",
            style: vue.normalizeStyle({ backgroundColor: $data.subjectBgColor })
          },
          [
            vue.createElementVNode("image", {
              class: "subject-header__icon-img",
              src: $options.subjectIconUrl,
              mode: "aspectFit"
            }, null, 8, ["src"])
          ],
          4
          /* STYLE */
        ),
        vue.createElementVNode("view", { class: "subject-header__info" }, [
          vue.createElementVNode(
            "view",
            { class: "subject-header__en" },
            vue.toDisplayString($data.subjectEnName),
            1
            /* TEXT */
          ),
          vue.createElementVNode(
            "view",
            { class: "subject-header__meta" },
            "共" + vue.toDisplayString($data.chapters.length) + "章 · 点击章节查看知识点",
            1
            /* TEXT */
          )
        ])
      ]),
      vue.createElementVNode("scroll-view", {
        "scroll-y": "",
        class: "scroll-content",
        "enable-flex": ""
      }, [
        vue.createElementVNode("view", { class: "section-title" }, "章节目录"),
        vue.createElementVNode("view", { class: "chapter-list" }, [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($data.chapters, (item, index) => {
              return vue.openBlock(), vue.createElementBlock("view", {
                key: item.id,
                class: vue.normalizeClass(["cell", { "cell--bordered": index < $data.chapters.length - 1 }]),
                "hover-class": "cell--hover",
                onClick: ($event) => $options.onChapterTap(item.id, index)
              }, [
                vue.createElementVNode("view", { class: "cell__left" }, [
                  vue.createElementVNode(
                    "view",
                    {
                      class: "chapter-index",
                      style: vue.normalizeStyle({ backgroundColor: $data.subjectBgColor, color: $data.subjectColor })
                    },
                    vue.toDisplayString(index + 1),
                    5
                    /* TEXT, STYLE */
                  )
                ]),
                vue.createElementVNode(
                  "text",
                  { class: "cell__title" },
                  vue.toDisplayString(item.name),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode("text", { class: "cell__arrow" }, "›")
              ], 10, ["onClick"]);
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])
    ]);
  }
  const PagesSubjectSubject = /* @__PURE__ */ _export_sfc(_sfc_main$4, [["render", _sfc_render$4], ["__scopeId", "data-v-6db47ac1"], ["__file", "E:/Project/408_knowledge_share_v2/app/src/pages/subject/subject.vue"]]);
  const PENDING_KNOWLEDGE_HINT_TEXT = "知识点还未更新，请先复习前面的内容哦！";
  const _sfc_main$3 = {
    components: { NavBar: __easycom_0 },
    data() {
      return {
        subjectId: "",
        subjectName: "",
        subjectColor: "",
        subjectBgColor: "",
        chapterId: "",
        chapterName: "",
        chapterNum: 0,
        knowledgePoints: [],
        emptyHintText: PENDING_KNOWLEDGE_HINT_TEXT
      };
    },
    computed: {
      navTitle() {
        return `第${this.chapterNum}章 · ${this.chapterName || "章节"}`;
      }
    },
    async onLoad(options) {
      const subjectId = (options.subjectId || "ds").trim();
      const chapterId = (options.chapterId || "").trim();
      const chapterIndex = parseInt(options.chapterIndex || "0", 10) || 0;
      const colors = SUBJECT_UI[subjectId] || SUBJECT_UI.ds;
      uni.showLoading({ title: "加载中" });
      try {
        const chList = await fetchChaptersBySubjectId(subjectId);
        const sorted = Array.isArray(chList) ? chList : [];
        const ch = sorted.find((c) => (c.chapter_id || c.id) === chapterId);
        const idx = sorted.findIndex((c) => (c.chapter_id || c.id) === chapterId);
        const chapterNum = ch && ch.chapter_number || (chapterId.includes("-") ? parseInt(chapterId.split("-")[1] || "1", 10) : chapterIndex + 1);
        const pts = await fetchPointsByChapterId(chapterId);
        const list = Array.isArray(pts) ? pts : [];
        this.subjectId = subjectId;
        this.subjectColor = colors.color;
        this.subjectBgColor = colors.bgColor;
        this.chapterId = chapterId;
        this.chapterName = ch && ch.name || "";
        this.chapterNum = Number.isFinite(chapterNum) ? chapterNum : chapterIndex + 1;
        this.subjectName = ch && ch.subject_name || "";
        this.knowledgePoints = list.map((kp) => ({
          kp_id: kp.kp_id,
          name: kp.name,
          content_id: kp.content_id
        }));
        if (!this.subjectName && list[0] && list[0].subject_name) {
          this.subjectName = list[0].subject_name;
        }
      } catch (err) {
        formatAppLog("error", "at pages/chapter/chapter.vue:107", "[chapter] load", err);
        uni.showToast({ title: "知识点加载失败", icon: "none" });
        this.subjectId = subjectId;
        this.subjectColor = colors.color;
        this.subjectBgColor = colors.bgColor;
        this.chapterId = chapterId;
        this.chapterName = "章节";
        this.chapterNum = chapterIndex + 1;
        this.knowledgePoints = [];
      } finally {
        uni.hideLoading();
      }
    },
    methods: {
      onKnowledgeTap(kpId, kpIndex) {
        const { subjectId, chapterId } = this;
        uni.navigateTo({
          url: `/pages/detail/detail?subjectId=${encodeURIComponent(
            subjectId
          )}&chapterId=${encodeURIComponent(chapterId)}&kpId=${encodeURIComponent(
            kpId
          )}&kpIndex=${kpIndex}`
        });
      }
    }
  };
  function _sfc_render$3(_ctx, _cache, $props, $setup, $data, $options) {
    const _component_nav_bar = resolveEasycom(vue.resolveDynamicComponent("nav-bar"), __easycom_0);
    return vue.openBlock(), vue.createElementBlock("view", { class: "page-container" }, [
      vue.createVNode(_component_nav_bar, { title: $options.navTitle }, null, 8, ["title"]),
      vue.createElementVNode("view", { class: "chapter-header" }, [
        vue.createElementVNode(
          "view",
          {
            class: "chapter-header__icon",
            style: vue.normalizeStyle({ backgroundColor: $data.subjectBgColor })
          },
          [
            vue.createElementVNode(
              "text",
              {
                class: "chapter-header__num",
                style: vue.normalizeStyle({ color: $data.subjectColor })
              },
              vue.toDisplayString($data.chapterNum),
              5
              /* TEXT, STYLE */
            )
          ],
          4
          /* STYLE */
        ),
        vue.createElementVNode("view", { class: "chapter-header__info" }, [
          vue.createElementVNode(
            "view",
            { class: "chapter-header__name" },
            vue.toDisplayString($data.chapterName),
            1
            /* TEXT */
          ),
          vue.createElementVNode(
            "view",
            { class: "chapter-header__meta" },
            "共" + vue.toDisplayString($data.knowledgePoints.length) + "个知识点 · " + vue.toDisplayString($data.subjectName),
            1
            /* TEXT */
          )
        ])
      ]),
      vue.createElementVNode("scroll-view", {
        "scroll-y": "",
        class: "scroll-content",
        "enable-flex": ""
      }, [
        vue.createElementVNode("view", { class: "section-title" }, "知识点列表"),
        $data.knowledgePoints.length === 0 ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 0,
          class: "chapter-empty"
        }, [
          vue.createElementVNode(
            "text",
            { class: "chapter-empty__text" },
            vue.toDisplayString($data.emptyHintText),
            1
            /* TEXT */
          )
        ])) : (vue.openBlock(), vue.createElementBlock("view", {
          key: 1,
          class: "knowledge-list"
        }, [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($data.knowledgePoints, (item, index) => {
              return vue.openBlock(), vue.createElementBlock("view", {
                key: item.kp_id,
                class: vue.normalizeClass(["cell", { "cell--bordered": index < $data.knowledgePoints.length - 1 }]),
                "hover-class": "cell--hover",
                onClick: ($event) => $options.onKnowledgeTap(item.kp_id, index)
              }, [
                vue.createElementVNode("view", { class: "cell__left" }, [
                  vue.createElementVNode("view", { class: "knowledge-dot-wrap" }, [
                    vue.createElementVNode(
                      "view",
                      {
                        class: "knowledge-dot",
                        style: vue.normalizeStyle({ backgroundColor: $data.subjectColor })
                      },
                      null,
                      4
                      /* STYLE */
                    )
                  ])
                ]),
                vue.createElementVNode(
                  "text",
                  { class: "cell__title" },
                  vue.toDisplayString(item.name),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode("text", { class: "cell__arrow" }, "›")
              ], 10, ["onClick"]);
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ]))
      ])
    ]);
  }
  const PagesChapterChapter = /* @__PURE__ */ _export_sfc(_sfc_main$3, [["render", _sfc_render$3], ["__scopeId", "data-v-93e31b51"], ["__file", "E:/Project/408_knowledge_share_v2/app/src/pages/chapter/chapter.vue"]]);
  const _imports_0 = "/static/icons/chevron-left.png";
  const _imports_1 = "/static/icons/chevron-right.png";
  const pendingHintText = "知识点还未更新，请先复习前面的内容哦！";
  const _sfc_main$2 = {
    components: { NavBar: __easycom_0 },
    data() {
      return {
        loading: false,
        errorMessage: "",
        subjectId: "",
        subjectName: "",
        chapterId: "",
        chapterName: "",
        chapterNum: 0,
        kpId: "",
        knowledgeName: "",
        kpIndex: 0,
        renderMode: "pending",
        contentHtml: "",
        contentBlocks: [],
        contentImageUrls: [],
        isFavorited: false,
        hasPrev: false,
        hasNext: false,
        knowledgeList: [],
        pendingHintText
      };
    },
    async onLoad(options) {
      const kpId = options.kpId || "";
      const kpIndexHint = options.kpIndex !== void 0 && options.kpIndex !== "" ? parseInt(options.kpIndex, 10) : -1;
      if (!kpId) {
        uni.showToast({ title: "缺少知识点参数", icon: "none" });
        this.errorMessage = "缺少知识点参数";
        return;
      }
      uni.showLoading({ title: "加载中" });
      try {
        await this.loadByKpId(kpId, kpIndexHint);
      } catch (e) {
        formatAppLog("error", "at pages/detail/detail.vue:121", "[detail] onLoad", e);
        this.errorMessage = e && e.message || "加载失败";
      } finally {
        uni.hideLoading();
      }
    },
    methods: {
      headingClassList(b, blockIndex) {
        const level = Math.min(3, Math.max(1, Number(b.level) || 2));
        const classes = ["detail-heading", `detail-heading--${level}`];
        if (level === 2 && b.h2First)
          classes.push("detail-heading--2-first");
        if (level === 1 && blockIndex === 0)
          classes.push("detail-heading--1-first");
        return classes;
      },
      async loadByKpId(kpId, kpIndexHint) {
        this.loading = true;
        this.errorMessage = "";
        try {
          const result = await fetchPointDetail({ kpId, kpIndexHint });
          this.subjectId = result.subjectId || "";
          this.subjectName = result.subjectName || "";
          this.chapterId = result.chapterId || "";
          this.chapterName = result.chapterName || "";
          this.chapterNum = result.chapterNum || 0;
          this.kpId = result.kpId || "";
          this.knowledgeName = result.knowledgeName || "";
          this.kpIndex = result.kpIndex || 0;
          this.renderMode = result.renderMode || "pending";
          this.contentHtml = result.contentHtml || "";
          this.contentBlocks = Array.isArray(result.contentBlocks) ? result.contentBlocks : [];
          this.contentImageUrls = Array.isArray(result.contentImageUrls) ? result.contentImageUrls : [];
          const appStore = useAppStore();
          this.isFavorited = appStore.isFavorited(this.kpId);
          this.hasPrev = Boolean(result.hasPrev);
          this.hasNext = Boolean(result.hasNext);
          this.knowledgeList = Array.isArray(result.knowledgeList) ? result.knowledgeList : [];
        } catch (e) {
          this.errorMessage = e && e.message || "加载失败";
        } finally {
          this.loading = false;
        }
      },
      onToggleFavorite() {
        const appStore = useAppStore();
        const { isFavorited } = appStore.toggleFavoriteKp(this.kpId);
        this.isFavorited = isFavorited;
        uni.showToast({ title: this.isFavorited ? "已收藏" : "已取消收藏", icon: "none" });
      },
      async onPrev() {
        if (!this.hasPrev)
          return;
        const newIndex = this.kpIndex - 1;
        const next = this.knowledgeList[newIndex];
        if (!next)
          return;
        await this.switchKnowledge(newIndex);
      },
      async onNext() {
        if (!this.hasNext)
          return;
        const newIndex = this.kpIndex + 1;
        const next = this.knowledgeList[newIndex];
        if (!next)
          return;
        await this.switchKnowledge(newIndex);
      },
      async switchKnowledge(newIndex) {
        const { knowledgeList } = this;
        if (newIndex < 0 || newIndex >= knowledgeList.length)
          return;
        const next = knowledgeList[newIndex];
        uni.showLoading({ title: "加载中", mask: true });
        try {
          await this.loadByKpId(next.kp_id, newIndex);
          const appStore = useAppStore();
          this.isFavorited = appStore.isFavorited(next.kp_id);
        } catch (e) {
          uni.showToast({ title: "加载失败", icon: "none" });
        } finally {
          uni.hideLoading();
        }
      },
      onPreviewImage(src) {
        const urls = this.contentImageUrls && this.contentImageUrls.length > 0 ? this.contentImageUrls : [src];
        uni.previewImage({ current: src, urls });
      }
    }
  };
  function _sfc_render$2(_ctx, _cache, $props, $setup, $data, $options) {
    const _component_nav_bar = resolveEasycom(vue.resolveDynamicComponent("nav-bar"), __easycom_0);
    return vue.openBlock(), vue.createElementBlock("view", { class: "page-wrap" }, [
      vue.createVNode(_component_nav_bar, { title: "知识点详情" }),
      $data.loading ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "status-block"
      }, [
        vue.createElementVNode("text", { class: "status-text" }, "加载中...")
      ])) : $data.errorMessage ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 1,
        class: "status-block"
      }, [
        vue.createElementVNode(
          "text",
          { class: "status-text error" },
          vue.toDisplayString($data.errorMessage),
          1
          /* TEXT */
        )
      ])) : (vue.openBlock(), vue.createElementBlock("view", {
        key: 2,
        class: "page-inner"
      }, [
        vue.createElementVNode("view", { class: "detail-header" }, [
          vue.createElementVNode("view", { class: "detail-header__tags" }, [
            vue.createElementVNode(
              "view",
              { class: "tag tag--primary" },
              vue.toDisplayString($data.subjectName || "科目"),
              1
              /* TEXT */
            ),
            vue.createElementVNode(
              "view",
              { class: "tag tag--outline" },
              "第" + vue.toDisplayString($data.chapterNum) + "章 · " + vue.toDisplayString($data.chapterName),
              1
              /* TEXT */
            )
          ]),
          vue.createElementVNode("view", { class: "detail-header__title-row" }, [
            vue.createElementVNode(
              "view",
              { class: "detail-header__title" },
              vue.toDisplayString($data.knowledgeName),
              1
              /* TEXT */
            ),
            vue.createElementVNode("view", {
              class: "detail-header__star",
              onClick: _cache[0] || (_cache[0] = (...args) => $options.onToggleFavorite && $options.onToggleFavorite(...args))
            }, [
              vue.createElementVNode("image", {
                class: "detail-header__star-img",
                src: $data.isFavorited ? "/static/icons/star_filled.png" : "/static/icons/star.png",
                mode: "aspectFit"
              }, null, 8, ["src"])
            ])
          ])
        ]),
        vue.createElementVNode("scroll-view", {
          "scroll-y": "",
          class: "scroll-content",
          "enable-flex": ""
        }, [
          vue.createElementVNode("view", { class: "detail-content" }, [
            $data.renderMode === "blocks" ? (vue.openBlock(), vue.createElementBlock("view", {
              key: 0,
              class: "detail-blocks"
            }, [
              (vue.openBlock(true), vue.createElementBlock(
                vue.Fragment,
                null,
                vue.renderList($data.contentBlocks, (b, index) => {
                  return vue.openBlock(), vue.createElementBlock(
                    vue.Fragment,
                    { key: index },
                    [
                      b.type === "heading" ? (vue.openBlock(), vue.createElementBlock(
                        "view",
                        {
                          key: 0,
                          class: vue.normalizeClass($options.headingClassList(b, index))
                        },
                        [
                          b.level === 1 ? (vue.openBlock(), vue.createElementBlock("text", {
                            key: 0,
                            class: "detail-h1-mark"
                          }, "▍")) : vue.createCommentVNode("v-if", true),
                          vue.createElementVNode(
                            "text",
                            { class: "detail-heading-text" },
                            vue.toDisplayString(b.text),
                            1
                            /* TEXT */
                          )
                        ],
                        2
                        /* CLASS */
                      )) : b.type === "paragraph" ? (vue.openBlock(), vue.createElementBlock(
                        "text",
                        {
                          key: 1,
                          class: "detail-para"
                        },
                        vue.toDisplayString(b.text),
                        1
                        /* TEXT */
                      )) : b.type === "image" ? (vue.openBlock(), vue.createElementBlock("image", {
                        key: 2,
                        src: b.src,
                        mode: "widthFix",
                        class: "detail-img",
                        onClick: ($event) => $options.onPreviewImage(b.src)
                      }, null, 8, ["src", "onClick"])) : vue.createCommentVNode("v-if", true)
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  );
                }),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : $data.contentHtml ? (vue.openBlock(), vue.createElementBlock("rich-text", {
              key: 1,
              nodes: $data.contentHtml
            }, null, 8, ["nodes"])) : (vue.openBlock(), vue.createElementBlock(
              "view",
              {
                key: 2,
                class: "pending-hint"
              },
              vue.toDisplayString($data.pendingHintText),
              1
              /* TEXT */
            ))
          ]),
          vue.createElementVNode("view", { class: "scroll-spacer" })
        ]),
        vue.createElementVNode("view", { class: "nav-btns" }, [
          vue.createElementVNode(
            "view",
            {
              class: vue.normalizeClass(["nav-btn nav-btn--prev", { "nav-btn--disabled": !$data.hasPrev }]),
              onClick: _cache[1] || (_cache[1] = (...args) => $options.onPrev && $options.onPrev(...args))
            },
            [
              vue.createElementVNode("image", {
                class: "nav-btn__img",
                src: _imports_0,
                mode: "aspectFit"
              })
            ],
            2
            /* CLASS */
          ),
          vue.createElementVNode(
            "view",
            {
              class: vue.normalizeClass(["nav-btn nav-btn--next", { "nav-btn--disabled": !$data.hasNext }]),
              onClick: _cache[2] || (_cache[2] = (...args) => $options.onNext && $options.onNext(...args))
            },
            [
              vue.createElementVNode("image", {
                class: "nav-btn__img nav-btn__img--next",
                src: _imports_1,
                mode: "aspectFit"
              })
            ],
            2
            /* CLASS */
          )
        ])
      ]))
    ]);
  }
  const PagesDetailDetail = /* @__PURE__ */ _export_sfc(_sfc_main$2, [["render", _sfc_render$2], ["__scopeId", "data-v-eca06f3c"], ["__file", "E:/Project/408_knowledge_share_v2/app/src/pages/detail/detail.vue"]]);
  const _sfc_main$1 = {
    components: { NavBar: __easycom_0 },
    data() {
      return {
        favoriteItems: []
      };
    },
    onShow() {
      useAppStore().hydrateFromStorage();
      this.loadFavorites();
    },
    methods: {
      async loadFavorites() {
        const appStore = useAppStore();
        const favorites = appStore.favorites || [];
        if (favorites.length === 0) {
          this.favoriteItems = [];
          return;
        }
        try {
          const kpDocs = await fetchKnowledgePointsByKpIds(favorites);
          const byKpId = new Map((kpDocs || []).map((k) => [k.kp_id, k]));
          this.favoriteItems = favorites.map((kpId) => {
            const kp = byKpId.get(kpId);
            if (!kp) {
              return {
                kpId,
                name: kpId,
                subjectId: "",
                subjectShort: "",
                chapterId: "",
                chapterLabel: "",
                tagTheme: "primary"
              };
            }
            const parts = String(kp.chapter_id || "").split("-");
            const chapterNum = parts.length > 1 ? parts[1] : "";
            const chapterName = kp.chapter_name || "";
            return {
              kpId: kp.kp_id,
              name: kp.name,
              subjectId: kp.subject_id,
              subjectShort: SUBJECT_SHORT[kp.subject_id] || kp.subject_name || kp.subject_id,
              chapterId: kp.chapter_id,
              chapterLabel: chapterNum ? `第${chapterNum}章 · ${chapterName}` : chapterName,
              tagTheme: SUBJECT_THEME[kp.subject_id] || "primary"
            };
          });
        } catch (err) {
          formatAppLog("error", "at pages/favorites/favorites.vue:98", "[favorites] load", err);
          uni.showToast({ title: "收藏列表加载失败", icon: "none" });
          this.favoriteItems = [];
        }
      },
      onFavItemTap(item) {
        uni.navigateTo({
          url: `/pages/detail/detail?kpId=${encodeURIComponent(item.kpId)}`
        });
      }
    }
  };
  function _sfc_render$1(_ctx, _cache, $props, $setup, $data, $options) {
    const _component_nav_bar = resolveEasycom(vue.resolveDynamicComponent("nav-bar"), __easycom_0);
    return vue.openBlock(), vue.createElementBlock("view", { class: "page-container" }, [
      vue.createVNode(_component_nav_bar, { title: "我的收藏" }),
      $data.favoriteItems.length > 0 ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "fav-stats"
      }, [
        vue.createElementVNode("text", null, "共收藏 "),
        vue.createElementVNode(
          "text",
          { class: "fav-stats__count" },
          vue.toDisplayString($data.favoriteItems.length),
          1
          /* TEXT */
        ),
        vue.createElementVNode("text", null, " 个知识点")
      ])) : vue.createCommentVNode("v-if", true),
      $data.favoriteItems.length > 0 ? (vue.openBlock(), vue.createElementBlock("scroll-view", {
        key: 1,
        "scroll-y": "",
        class: "scroll-content",
        "enable-flex": ""
      }, [
        vue.createElementVNode("view", { class: "fav-list" }, [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($data.favoriteItems, (item) => {
              return vue.openBlock(), vue.createElementBlock("view", {
                key: item.kpId,
                class: "fav-item",
                "hover-class": "fav-item--active",
                onClick: ($event) => $options.onFavItemTap(item)
              }, [
                vue.createElementVNode("view", { class: "fav-item__content" }, [
                  vue.createElementVNode("view", { class: "fav-item__tags" }, [
                    vue.createElementVNode(
                      "view",
                      {
                        class: vue.normalizeClass(["fav-tag", "fav-tag--" + (item.tagTheme || "primary")])
                      },
                      vue.toDisplayString(item.subjectShort),
                      3
                      /* TEXT, CLASS */
                    ),
                    vue.createElementVNode(
                      "text",
                      { class: "fav-item__chapter" },
                      vue.toDisplayString(item.chapterLabel),
                      1
                      /* TEXT */
                    )
                  ]),
                  vue.createElementVNode(
                    "view",
                    { class: "fav-item__name" },
                    vue.toDisplayString(item.name),
                    1
                    /* TEXT */
                  )
                ]),
                vue.createElementVNode("image", {
                  class: "fav-item__icon",
                  src: _imports_0$1,
                  mode: "aspectFit"
                })
              ], 8, ["onClick"]);
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])) : (vue.openBlock(), vue.createElementBlock("view", {
        key: 2,
        class: "empty-wrapper"
      }, [
        vue.createElementVNode("view", { class: "empty-icon-wrap" }, [
          vue.createElementVNode("image", {
            class: "empty-icon",
            src: _imports_0$1,
            mode: "aspectFit"
          })
        ]),
        vue.createElementVNode("text", { class: "empty-title" }, "暂无收藏"),
        vue.createElementVNode("view", { class: "empty-tip" }, "浏览知识点时点击星号即可收藏")
      ]))
    ]);
  }
  const PagesFavoritesFavorites = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["render", _sfc_render$1], ["__scopeId", "data-v-da3e0273"], ["__file", "E:/Project/408_knowledge_share_v2/app/src/pages/favorites/favorites.vue"]]);
  __definePage("pages/home/home", PagesHomeHome);
  __definePage("pages/profile/profile", PagesProfileProfile);
  __definePage("pages/subject/subject", PagesSubjectSubject);
  __definePage("pages/chapter/chapter", PagesChapterChapter);
  __definePage("pages/detail/detail", PagesDetailDetail);
  __definePage("pages/favorites/favorites", PagesFavoritesFavorites);
  const _sfc_main = {
    onLaunch() {
      try {
        useAppStore().hydrateFromStorage();
      } catch (err) {
        formatAppLog("error", "at App.vue:13", "[App] hydrateFromStorage", err);
      }
    },
    onShow() {
    },
    onHide() {
    }
  };
  function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view");
  }
  const App = /* @__PURE__ */ _export_sfc(_sfc_main, [["render", _sfc_render], ["__file", "E:/Project/408_knowledge_share_v2/app/src/App.vue"]]);
  function createApp() {
    const app = vue.createVueApp(App);
    app.use(createPinia());
    return {
      app
    };
  }
  const { app: __app__, Vuex: __Vuex__, Pinia: __Pinia__ } = createApp();
  uni.Vuex = __Vuex__;
  uni.Pinia = __Pinia__;
  __app__.provide("__globalStyles", __uniConfig.styles);
  __app__._component.mpType = "app";
  __app__._component.render = () => {
  };
  __app__.mount("#app");
})(Vue, uni.VueShared);
