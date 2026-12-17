import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { Router } from '@angular/router';
import { HomeComponent } from './home.component';
import { AlertService, AuthenticationService } from '../_services/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import {
  createAlertServiceSpy,
  createAuthServiceMock,
  createMockUser
} from '../_testing/service-mocks';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let authMock: ReturnType<typeof createAuthServiceMock>;
  let alertServiceSpy: jasmine.SpyObj<AlertService>;
  let router: Router;

  beforeEach(waitForAsync(() => {
    authMock = createAuthServiceMock(null);
    alertServiceSpy = createAlertServiceSpy();

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [HomeComponent],
      providers: [
        { provide: AuthenticationService, useValue: authMock.spy },
        { provide: AlertService, useValue: alertServiceSpy }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
  }));

  beforeEach(() => {
    spyOn(router, 'navigate');
    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should redirect OP/PR users to workOrders', () => {
    authMock.userSubject.next(createMockUser({ roleCode: ['OP'] }));
    expect(router.navigate).toHaveBeenCalledWith(['workOrders']);
  });

  it('should redirect EN/MG users to myWorkOrders', () => {
    authMock.userSubject.next(createMockUser({ roleCode: ['EN'] }));
    expect(router.navigate).toHaveBeenCalledWith(['myWorkOrders']);
  });

  it('should alert and redirect unknown role to logme', () => {
    authMock.userSubject.next(createMockUser({ roleCode: ['UNKNOWN'] }));
    expect(alertServiceSpy.error).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['logme']);
  });
});
