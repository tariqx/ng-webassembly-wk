import { TestBed } from '@angular/core/testing';

import { StreamingChatService } from './streaming-chat-service';

describe('StreamingChatService', () => {
  let service: StreamingChatService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StreamingChatService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
