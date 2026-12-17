import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { UsersDisplayComponent } from './users-display.component';
import {
  AlertService,
  AuthenticationService,
  DictService,
  UserService
} from '../_services/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import { UserHistoryStubComponent } from '../_testing/child-stubs';
import {
  createAlertServiceSpy,
  createAuthServiceMock,
  createDictServiceSpy,
  createMockUser,
  createUserServiceSpy
} from '../_testing/service-mocks';

describe('UsersDisplayComponent', () => {
  let component: UsersDisplayComponent;
  let fixture: ComponentFixture<UsersDisplayComponent>;
  let userServiceSpy: jasmine.SpyObj<UserService>;
  let router: Router;

  beforeEach(waitForAsync(() => {
    userServiceSpy = createUserServiceSpy();
    userServiceSpy.getStaff.and.returnValue(of([
      createMockUser({ id: 1, excelId: 100, isEmployed: 'Y', isActive: 'Y', isFromPool: 'Y', rankCode: 'SEN' }),
      createMockUser({ id: 2, excelId: 600, isEmployed: 'Y', isActive: 'N', isFromPool: 'N', rankCode: 'REG' })
    ]));

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [UsersDisplayComponent, UserHistoryStubComponent],
      providers: [
        { provide: UserService, useValue: userServiceSpy },
        { provide: AlertService, useValue: createAlertServiceSpy() },
        { provide: DictService, useValue: createDictServiceSpy() },
        { provide: AuthenticationService, useValue: createAuthServiceMock().spy }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
  }));

  beforeEach(() => {
    spyOn(router, 'navigate');
    fixture = TestBed.createComponent(UsersDisplayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create, filter employed staff with excelId < 500, and compute summary', () => {
    expect(component).toBeTruthy();
    expect(component.users.length).toBe(1);
    expect(component.summary.totalEmployees).toBe(1);
    expect(component.summary.totalActiveUsers).toBe(1);
    expect(component.summary.totalUsersFromPool).toBe(1);
    expect(component.summary.totalSENRank).toBe(1);
  });

  it('should show all users when ALL filter is selected', () => {
    component.filter('ALL');
    expect(component.users.length).toBe(2);
    expect(component.summary.totalREGRank).toBe(1);
  });

  it('should navigate to add and edit person routes', () => {
    component.add();
    expect(router.navigate).toHaveBeenCalledWith(['/addPerson']);

    const u = createMockUser({ id: 7 });
    component.onRowDblclick(u);
    expect(router.navigate).toHaveBeenCalledWith(['/changePerson', 7]);
  });
});
