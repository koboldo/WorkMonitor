import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { ProgressComponent } from './progress.component';
import { AuthenticationService, ProgressService } from '../_services/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import { createAuthServiceMock, createProgressServiceMock } from '../_testing/service-mocks';

describe('ProgressComponent', () => {
  let component: ProgressComponent;
  let fixture: ComponentFixture<ProgressComponent>;
  let progressMock: ReturnType<typeof createProgressServiceMock>;
  let authMock: ReturnType<typeof createAuthServiceMock>;

  beforeEach(waitForAsync(() => {
    progressMock = createProgressServiceMock();
    authMock = createAuthServiceMock();

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [ProgressComponent],
      providers: [
        { provide: ProgressService, useValue: progressMock.spy },
        { provide: AuthenticationService, useValue: authMock.spy }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProgressComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and clean progress on init', () => {
    expect(component).toBeTruthy();
    expect(component.isInProgress).toBeFalse();
    expect(progressMock.spy.cleanProgress).toHaveBeenCalled();
  });

  it('should reflect active progress map updates', fakeAsync(() => {
    const active = new Map<string, number>([['GET:/api', 1]]);
    progressMock.subject.next(active);
    tick();
    fixture.detectChanges();

    expect(component.isInProgress).toBeTrue();

    progressMock.subject.next(new Map<string, number>());
    tick();
    fixture.detectChanges();

    expect(component.isInProgress).toBeFalse();
  }));
});
