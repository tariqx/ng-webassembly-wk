use serde::{Deserialize, Serialize};
use wasm_bindgen::prelude::*;
use wasm_bindgen_futures::JsFuture;
use web_sys::{Request, 
    RequestInit, Response, ReadableStream
};

use wasm_bindgen::JsCast;
use js_sys::{ArrayBuffer, Uint8Array};
use futures::stream::{
    Stream
};
use web_sys::{AbortSignal}; 

#[derive(Serialize, Deserialize, Clone)]
pub struct ChatCompletionRequest {
    pub model: String,
    pub messages: Vec<ChatMessage>,
    pub stream: Option<bool>
}

#[derive(Serialize, Deserialize, Clone)]
pub struct ChatMessage {
    pub role: String,
    pub content: String,
}

#[wasm_bindgen]
pub async fn chat_stream_completions(payload: JsValue, abort_signal: AbortSignal) -> Result<ReadableStream, JsValue> {

    let payload_struct: ChatCompletionRequest = serde_wasm_bindgen::from_value(payload)?;
    stream_completion(&payload_struct, abort_signal).await
}

// stream
pub async fn stream_completion(payload: &ChatCompletionRequest, abort_signal: AbortSignal) -> Result<ReadableStream, JsValue> {
    
    let json_body = serde_json::to_string(&payload).expect("Failed to deserialize");

    let opts = RequestInit::new();
    opts.set_method("POST");
    opts.set_body(&JsValue::from_str(&json_body));
    opts.set_signal(Some(&abort_signal));

    let api_key = "NONE".to_string(); 
    let base_url = option_env!("BASE_URL").expect("BASE_URL must be set");
    let url = format!("{}/v1/chat/completions", base_url);

    let request = Request::new_with_str_and_init(&url, &opts)?;
    request
        .headers()
        .set("Authorization", format!("Bearer {}", api_key).as_str())?;
    request
        .headers()
        .set("Accept", "text/event-stream")?;
    request
        .headers()
        .set("Cache-Control", "no-cache")?;

    let window = web_sys::window().unwrap();
    let resp_value = JsFuture::from(window.fetch_with_request(&request))
        .await
        .map_err(|e| JsValue::from_str(&format!("Failed POST: {:?}", e)))?;

    assert!(resp_value.is_instance_of::<Response>());
    let resp: Response = resp_value.dyn_into()?;

    // Get the readable stream from the response
    let stream: ReadableStream = resp.body().unwrap();

    Ok(stream)
}