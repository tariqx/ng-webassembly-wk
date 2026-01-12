import { ChangeDetectionStrategy, Component, OnInit, signal, AfterViewInit, ElementRef, ViewChild, NgModule, WritableSignal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { initAIWasmLib } from 'ng-ai-wasm-lib';
import { environment } from '../environments/environment';
import { StreamingChatService } from './services/streaming-chat-service'

interface Message {
  id: number;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule, FormsModule],
  standalone: true,
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App implements OnInit, AfterViewInit {
  protected readonly title = signal('ai-assistant-ui');
  @ViewChild('messagesContainer', { static: true }) messagesContainer!: ElementRef;
  @ViewChild('inputBox', { static: true }) inputBox!: ElementRef;

  constructor(private streamingChatService: StreamingChatService) { }

  public messages: WritableSignal<Message[]> = signal<Message[]>([
    { id: 1, text: 'Hello! How can I help you today?', isUser: false, timestamp: new Date() }
  ]);

  // track if stream is active                                                                                                   
  isStreaming = false;
  inputText = '';
  isLoading = false;

  scrollToBottom(): void {
    try {
      this.messagesContainer.nativeElement.scrollTop = this.messagesContainer.nativeElement.scrollHeight;
    } catch (error) {
      console.error('Error scrolling to bottom:', error);
    }
  }

  ngAfterViewInit() {
    this.scrollToBottom();
  }

  ngOnInit() {
    initAIWasmLib();
  }

  async onSubmit() {
    if (this.inputText.trim() === '') return;

    // Add user message
    const userMessage: Message = {
      id: this.messages().length + 1,
      text: this.inputText,
      isUser: true,
      timestamp: new Date()
    };

    this.messages.update(currentItem => [...currentItem, userMessage]);
    this.inputText = '';
    this.isStreaming = true;
    this.isLoading = true;
    this.scrollToBottom();

    //Add another message as a placeholder for AI response
    const aiMessage: Message = {
      id: this.messages().length + 1,
      text: '',
      isUser: false,
      timestamp: new Date()
    };

    this.messages.update(currentItem => [...currentItem, aiMessage]);

    const payload = {
      model: environment.modelName,
      messages: [
        {
          role: "user",
          content: userMessage.text,
        },
        { role: 'system', content: 'You are a helpful assistant.' }
      ],
      stream: true
    };

    await this.streamingChatService.processStreamWithCallback(payload, async (chunk: string) => {
      // Handle each chunk as it arrives
      //console.log('Received chunk:', chunk);
      // Update UI in real-time
      try {
        const lines = chunk.split('\n');
        // select the last AI element                                                                                                                  
        const lastMessage = this.messages().at(this.messages().length - 1);

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);

            if (data === '[DONE]') {
              return;
            }

            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content;

              if (content) {
                // @ts-ignore
                //Update the last AI message with new content
                this.updateItemText(lastMessage?.id, content);
                await this.delay(5000);
                this.scrollToBottom();
              }
            } catch (e) {
              continue;
            }
          }
        }

      } catch (e) {
        console.error('Error parsing chunk:', e);
      }
    });
    this.isLoading = false;
  }

  updateItemText(id: number, text: string): void {
    this.messages.update(currentItems => {
      // Create a shallow copy of the array to maintain immutability
      const updatedItems = [...currentItems];
      const itemIndex = updatedItems.findIndex(item => item.id === id);

      if (itemIndex > -1) {
        // Create a new object for the specific item to ensure reactivity
        updatedItems[itemIndex] = { ...updatedItems[itemIndex], text: updatedItems[itemIndex].text + text };
      }
      return updatedItems; // Return the new array
    });
  }

  handleKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.onSubmit();
    }
  }

  private delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Add a cancel method                                                                                                                           
  cancelStream(): void {
    this.streamingChatService.cancelStream();
    this.isStreaming = false;
    this.isLoading = false;
  }
}

