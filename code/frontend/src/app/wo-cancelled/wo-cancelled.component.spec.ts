import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { WoCancelledComponent } from './wo-cancelled.component';
import { SharedTestModule } from '../_testing/shared-test.module';
import { WoStoppedListStubComponent } from '../_testing/child-stubs';

describe('WoCancelledComponent', () => {
  let component: WoCancelledComponent;
  let fixture: ComponentFixture<WoCancelledComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [WoCancelledComponent, WoStoppedListStubComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WoCancelledComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and pass CA status with allowRecover=false to app-wo-stopped-list', () => {
    expect(component).toBeTruthy();
    const child = fixture.debugElement.query(By.directive(WoStoppedListStubComponent)).componentInstance as WoStoppedListStubComponent;
    expect(child.orderStatus).toBe('CA');
    expect(child.allowRecover).toBeFalse();
  });
});
