use ai_wasm_rs_lib::{ChatCompletionRequest, ChatMessage};
use wasm_bindgen_test::*;


#[cfg(test)]
#[wasm_bindgen_test]
async fn chat_completion_request_structure() {
    // Test that the struct can be created properly
    let payload = ChatCompletionRequest {
        model: "model-name".to_string(),
        messages: vec![ChatMessage {
            role: "user".to_string(),
            content: "what is wasm?".to_string(),
        }],
        stream: Some(true),
    };

    // Verify the structure is correct
    assert_eq!(payload.model, "model-name");
    assert_eq!(payload.messages.len(), 1);
    assert_eq!(payload.messages[0].role, "user");
    assert_eq!(payload.messages[0].content, "what is wasm?");
    assert_eq!(payload.stream, Some(true));
}


