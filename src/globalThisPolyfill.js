(function () {
  if (typeof globalThis === "undefined") {
    var getGlobal = function () {
      // if (typeof self !== "undefined") return self;
      if (typeof window !== "undefined") return window;
      if (typeof global !== "undefined") return global;
      throw new Error("Unable to locate global object");
    };
    Object.defineProperty(getGlobal(), "globalThis", {
      value: getGlobal(),
      configurable: true,
      enumerable: true,
      writable: true,
    });
  }
})();
