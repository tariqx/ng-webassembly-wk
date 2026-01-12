/*
 * Public API Surface of ng-ai-wasm-lib
 */

export * from './lib/ng-ai-wasm-lib';
import init from './lib/ai-wasm-rs-lib/pkg';
export { chat_stream_completions } from './lib/ai-wasm-rs-lib/pkg';
export { init as initAIWasmLib};
