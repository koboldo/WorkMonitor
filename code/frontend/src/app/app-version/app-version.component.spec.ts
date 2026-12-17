import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { AppVersionComponent } from './app-version.component';
import { VersionService } from '../_services/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import { createVersionServiceSpy } from '../_testing/service-mocks';

describe('AppVersionComponent', () => {
  let component: AppVersionComponent;
  let fixture: ComponentFixture<AppVersionComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [AppVersionComponent],
      providers: [
        { provide: VersionService, useValue: createVersionServiceSpy() }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AppVersionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and initialize history columns', () => {
    expect(component).toBeTruthy();
    expect(component.cols.length).toBe(2);
    expect(component.showHistory).toBeFalse();
  });

  it('should open history dialog on showHistoryDialog()', () => {
    component.showHistoryDialog();
    fixture.detectChanges();

    expect(component.showHistory).toBeTrue();
  });
});
