// 本機測試用：在 8790 開一台轉送伺服器
import { Miniflare } from 'miniflare';
const mf = new Miniflare({ modules: true, scriptPath: 'src/index.js', compatibilityDate: '2025-06-01', port: 8790, durableObjects: { ROOM: { className: 'Room', useSQLite: true } } });
await mf.ready; console.log('ready');
