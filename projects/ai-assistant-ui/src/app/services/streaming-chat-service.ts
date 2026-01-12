import { Injectable } from '@angular/core';
import { chat_stream_completions } from 'ng-ai-wasm-lib';

@Injectable({
    providedIn: 'root',
})
export class StreamingChatService {
    private streamReader: ReadableStreamDefaultReader | null = null;
    private streamController: AbortController | null = null;

    async processStreamWithCallback(jsonBody: any, onChunk: (chunk: string) => void): Promise<void> {
        try {
            //setup abort signal to cancel the stream
            this.streamController = new AbortController();

            // Start the streaming process
            let streamResponse = await chat_stream_completions(jsonBody, this.streamController.signal);
            this.streamReader = streamResponse.getReader();
            const decoder = new TextDecoder();

            try {
                while (true) {
                    const { done, value } = await this.streamReader.read();

                    if (done) {
                        break;
                    }

                    if (value) {
                        const chunkText = decoder.decode(value, { stream: true });
                        onChunk(chunkText);
                    }
                }
            } finally {
                this.streamReader.releaseLock();
            }
        } catch (error) {
            if (error instanceof Error) {
                if (error.name === 'AbortError') {
                    console.log('Stream cancelled');
                } else {
                    console.error('Stream processing error:', error);
                    throw error;
                }
            }
            else {
                console.log('An unknown error occurred:', error);
            }
        }
    }

    cancelStream(): void {
        if (this.streamController) {
            this.streamController.abort();
        }
        if (this.streamReader) {
            this.streamReader.releaseLock();
        }
    }
} 
