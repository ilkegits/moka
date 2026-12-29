export * from 'three';
export class WebGLRenderer { constructor() { this.shadowMap = {}; this.capabilities = { getMaxAnisotropy: () => 1 }; this.info = { render: {}, memory: {} }; return new Proxy(this, { get: (t, k) => k in t ? t[k] : () => { }, set: (t, k, v) => (t[k] = v, true) }); } }
