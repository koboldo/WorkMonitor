import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { WoSuspendedComponent } from './wo-suspended.component';
import { SharedTestModule } from '../_testing/shared-test.module';
import { WoStoppedListStubComponent } from '../_testing/child-stubs';

describe('WoSuspendedComponent', () => {
  let component: WoSuspendedComponent;
  let fixture: ComponentFixture<WoSuspendedComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [WoSuspendedComponent, WoStoppedListStubComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WoSuspendedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and pass SU status with allowRecover=true to app-wo-stopped-list', () => {
    expect(component).toBeTruthy();
    const child = fixture.debugElement.query(By.directive(WoStoppedListStubComponent)).componentInstance as WoStoppedListStubComponent;
    expect(child.orderStatus).toBe('SU');
    expect(child.allowRecover).toBeTrue();
  });
});
