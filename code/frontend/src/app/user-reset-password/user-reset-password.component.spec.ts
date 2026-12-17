import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { UserResetPasswordComponent } from './user-reset-password.component';
import { AlertService, AuthenticationService, UserService } from '../_services/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import {
  createAlertServiceSpy,
  createAuthServiceMock,
  createUserServiceSpy
} from '../_testing/service-mocks';

describe('UserResetPasswordComponent', () => {
  let component: UserResetPasswordComponent;
  let fixture: ComponentFixture<UserResetPasswordComponent>;
  let userServiceSpy: jasmine.SpyObj<UserService>;
  let alertServiceSpy: jasmine.SpyObj<AlertService>;
  let router: Router;

  beforeEach(waitForAsync(() => {
    userServiceSpy = createUserServiceSpy();
    alertServiceSpy = createAlertServiceSpy();

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [UserResetPasswordComponent],
      providers: [
        { provide: UserService, useValue: userServiceSpy },
        { provide: AuthenticationService, useValue: createAuthServiceMock().spy },
        { provide: AlertService, useValue: alertServiceSpy },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParams: { hash: 'abc', id: '12' } } }
        }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
  }));

  beforeEach(() => {
    spyOn(router, 'navigate');
    fixture = TestBed.createComponent(UserResetPasswordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and read query parameters', () => {
    expect(component).toBeTruthy();
    expect(component.hash).toBe('abc');
    expect(component.userId).toBe('12');
  });

  it('should send reset email and notify on success/failure', () => {
    component.sendToEmailAddress = 'user@example.com';
    userServiceSpy.sendResetEmail.and.returnValue(of({ success: 1 }));
    component.sendResetMail();
    expect(alertServiceSpy.info).toHaveBeenCalled();

    userServiceSpy.sendResetEmail.and.returnValue(of({ success: 0 }));
    component.sendResetMail();
    expect(alertServiceSpy.error).toHaveBeenCalled();
  });

  it('should reset password and navigate to login on success', () => {
    component.newPassword = 'newSecret123';
    userServiceSpy.resetPassword.and.returnValue(of({ success: 1 }));
    component.resetPassword();

    expect(userServiceSpy.resetPassword).toHaveBeenCalledWith('12', 'abc', 'newSecret123');
    expect(alertServiceSpy.success).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/logme']);
  });
});
