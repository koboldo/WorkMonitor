import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { UserChangeComponent } from './user-change.component';
import {
  AlertService,
  AuthenticationService,
  DictService,
  ToolsService,
  UserService,
  WorkTypeService
} from '../_services/index';
import { SearchUser } from '../_models/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import { UserHistoryStubComponent } from '../_testing/child-stubs';
import {
  createAlertServiceSpy,
  createAuthServiceMock,
  createDictServiceSpy,
  createMockUser,
  createToolsServiceSpy,
  createUserServiceSpy,
  createWorkTypeServiceSpy
} from '../_testing/service-mocks';

describe('UserChangeComponent', () => {
  let component: UserChangeComponent;
  let fixture: ComponentFixture<UserChangeComponent>;
  let userServiceSpy: jasmine.SpyObj<UserService>;
  let alertServiceSpy: jasmine.SpyObj<AlertService>;
  let router: Router;

  beforeEach(waitForAsync(() => {
    userServiceSpy = createUserServiceSpy();
    userServiceSpy.getAll.and.returnValue(of([
      createMockUser({ id: 5, firstName: 'Anna', lastName: 'Nowak', company: 'Acme', roleCode: ['EN'] })
    ]));
    alertServiceSpy = createAlertServiceSpy();

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [UserChangeComponent, UserHistoryStubComponent],
      providers: [
        { provide: UserService, useValue: userServiceSpy },
        { provide: AlertService, useValue: alertServiceSpy },
        { provide: DictService, useValue: createDictServiceSpy() },
        { provide: WorkTypeService, useValue: createWorkTypeServiceSpy() },
        { provide: AuthenticationService, useValue: createAuthServiceMock().spy },
        { provide: ToolsService, useValue: createToolsServiceSpy() },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => '5' } } }
        }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
  }));

  beforeEach(() => {
    spyOn(router, 'navigate');
    fixture = TestBed.createComponent(UserChangeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and preselect user from route id', () => {
    expect(component).toBeTruthy();
    expect(component.selectedUser).toBeTruthy();
    expect(component.selectedUser.user.id).toBe(5);
    expect(component.company).toBe('Acme');
  });

  it('should recalculate salary and leave rates when pool factor changes', () => {
    component.changeSalaryAndLeaveRate(1.2);
    expect(component.selectedUser.user.salaryRate).toBe(27);
    expect(component.selectedUser.user.leaveRate).toBe(27);
  });

  it('should suggest matching users and submit update', () => {
    component.suggestUser({ query: 'anna' });
    expect(component.suggestedUsers.length).toBe(1);

    component.selectedUser = new SearchUser('Anna Nowak', createMockUser({ id: 5, roleCode: ['EN'] }));
    component.changeUser();

    expect(userServiceSpy.update).toHaveBeenCalled();
    expect(alertServiceSpy.success).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['employees']);
  });
});
