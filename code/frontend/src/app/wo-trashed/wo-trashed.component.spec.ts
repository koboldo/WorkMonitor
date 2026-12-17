import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { WoTrashedComponent } from './wo-trashed.component';
import { SharedTestModule } from '../_testing/shared-test.module';
import { WoStoppedListStubComponent } from '../_testing/child-stubs';

describe('WoTrashedComponent', () => {
  let component: WoTrashedComponent;
  let fixture: ComponentFixture<WoTrashedComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [WoTrashedComponent, WoStoppedListStubComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WoTrashedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and pass TR status with allowRecover=true to app-wo-stopped-list', () => {
    expect(component).toBeTruthy();
    const child = fixture.debugElement.query(By.directive(WoStoppedListStubComponent)).componentInstance as WoStoppedListStubComponent;
    expect(child.orderStatus).toBe('TR');
    expect(child.allowRecover).toBeTrue();
  });
});
