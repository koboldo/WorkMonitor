import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { Router } from '@angular/router';
import { UserRegisterComponent } from './user-register.component';
import {
  AlertService,
  AuthenticationService,
  DictService,
  UserService
} from '../_services/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import {
  createAlertServiceSpy,
  createAuthServiceMock,
  createDictServiceSpy,
  createMockUser,
  createUserServiceSpy
} from '../_testing/service-mocks';

describe('UserRegisterComponent', () => {
  let component: UserRegisterComponent;
  let fixture: ComponentFixture<UserRegisterComponent>;
  let userServiceSpy: jasmine.SpyObj<UserService>;
  let alertServiceSpy: jasmine.SpyObj<AlertService>;
  let router: Router;

  beforeEach(waitForAsync(() => {
    userServiceSpy = createUserServiceSpy();
    alertServiceSpy = createAlertServiceSpy();

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [UserRegisterComponent],
      providers: [
        { provide: UserService, useValue: userServiceSpy },
        { provide: AlertService, useValue: alertServiceSpy },
        { provide: DictService, useValue: createDictServiceSpy() },
        { provide: AuthenticationService, useValue: createAuthServiceMock(createMockUser({ roleCode: ['OP'] })).spy }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
  }));

  beforeEach(() => {
    spyOn(router, 'navigate');
    fixture = TestBed.createComponent(UserRegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create with default engineer settings and filter out PR role for OP operator', () => {
    expect(component).toBeTruthy();
    expect(component.user.roleCode).toEqual(['EN']);
    expect(component.roles.some(r => r.value === 'PR')).toBeFalse();
  });

  it('should enforce single role when CN is selected', () => {
    component.user.roleCode = ['EN', 'CN'];
    component.checkSelect();

    expect(component.user.roleCode).toEqual(['CN']);
    expect(component.show).toBeFalse();
    expect(alertServiceSpy.warn).toHaveBeenCalled();
  });

  it('should set default pool factor for non-PR operator and register user', () => {
    component.user.email = 'new@example.com';
    component.user.isFromPool = 'Y';
    component.company = 'TestCorp';

    component.register();

    expect(component.user.projectFactor).toBe(0.8);
    expect(userServiceSpy.create).toHaveBeenCalledWith(component.user);
    expect(router.navigate).toHaveBeenCalledWith(['']);
  });
});
