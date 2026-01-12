import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NgAiWasmLib } from './ng-ai-wasm-lib';

describe('NgAiWasmLib', () => {
  let component: NgAiWasmLib;
  let fixture: ComponentFixture<NgAiWasmLib>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NgAiWasmLib]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NgAiWasmLib);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
