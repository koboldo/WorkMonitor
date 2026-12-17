import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { AppComponent } from './app.component';
import {
  AuthenticationService,
  AutoLogoutService,
  ClientDeviceService,
  DictService,
  WorkTypeService
} from './_services/index';
import { SharedTestModule } from './_testing/shared-test.module';
import {
  AlertStubComponent,
  AppVersionStubComponent,
  ProgressStubComponent,
  UserAttendanceRegisterStubComponent
} from './_testing/child-stubs';
import {
  createAuthServiceMock,
  createAutoLogoutServiceSpy,
  createClientDeviceServiceSpy,
  createDictServiceSpy,
  createMockUser,
  createWorkTypeServiceSpy
} from './_testing/service-mocks';

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let authMock: ReturnType<typeof createAuthServiceMock>;
  let dictServiceSpy: jasmine.SpyObj<DictService>;
  let workTypeServiceSpy: jasmine.SpyObj<WorkTypeService>;
  let autoLogoutServiceSpy: jasmine.SpyObj<AutoLogoutService>;
  let clientDeviceServiceSpy: Partial<ClientDeviceService>;

  beforeEach(waitForAsync(() => {
    authMock = createAuthServiceMock(createMockUser());
    dictServiceSpy = createDictServiceSpy();
    workTypeServiceSpy = createWorkTypeServiceSpy();
    autoLogoutServiceSpy = createAutoLogoutServiceSpy();
    clientDeviceServiceSpy = createClientDeviceServiceSpy(false);

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [
        AppComponent,
        AlertStubComponent,
        AppVersionStubComponent,
        ProgressStubComponent,
        UserAttendanceRegisterStubComponent
      ],
      providers: [
        { provide: AuthenticationService, useValue: authMock.spy },
        { provide: DictService, useValue: dictServiceSpy },
        { provide: WorkTypeService, useValue: workTypeServiceSpy },
        { provide: AutoLogoutService, useValue: autoLogoutServiceSpy },
        { provide: ClientDeviceService, useValue: clientDeviceServiceSpy }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
  });

  it('should create and initialize work types and user metadata', fakeAsync(() => {
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    expect(component).toBeTruthy();
    expect(component.logoPath).toBe('assets/bot.jpg');
    expect(component.bannerPath).toBe('assets/projects-banner-m2.png');
    expect(document.body.style.backgroundColor).toBe('orange');
    expect(workTypeServiceSpy.init).toHaveBeenCalled();
    expect(component.user).toBeTruthy();
    expect(dictServiceSpy.getRoleObs).toHaveBeenCalledWith(component.user.roleCode);
    expect(dictServiceSpy.getOfficeObs).toHaveBeenCalledWith(component.user.officeCode);
  }));

  it('should delegate getMinutesBeforeLogout to AutoLogoutService', fakeAsync(() => {
    fixture.detectChanges();
    tick();

    let minutes: number;
    component.getMinutesBeforeLogout().subscribe(m => minutes = m);
    expect(minutes).toBe(30);
    expect(autoLogoutServiceSpy.getMinutesBeforeLogout).toHaveBeenCalled();
  }));
});
