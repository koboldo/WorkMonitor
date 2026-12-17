import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { ContractorsComponent } from './contractors.component';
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

describe('ContractorsComponent', () => {
  let component: ContractorsComponent;
  let fixture: ComponentFixture<ContractorsComponent>;
  let userServiceSpy: jasmine.SpyObj<UserService>;
  let router: Router;

  beforeEach(waitForAsync(() => {
    userServiceSpy = createUserServiceSpy();
    userServiceSpy.getContractors.and.returnValue(of([
      createMockUser({ id: 10, isEmployed: 'Y' }),
      createMockUser({ id: 11, isEmployed: 'N' })
    ]));

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [ContractorsComponent, UserHistoryStubComponent],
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
    fixture = TestBed.createComponent(ContractorsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load contractors', () => {
    expect(component).toBeTruthy();
    expect(userServiceSpy.getContractors).toHaveBeenCalled();
    expect(component.users.length).toBe(2);
  });

  it('should filter employed contractors only', () => {
    component.filter('EMPLOYED_ONLY');
    expect(component.users.length).toBe(1);
    expect(component.users[0].id).toBe(10);

    component.filter('ALL');
    expect(component.users.length).toBe(2);
  });

  it('should navigate to edit contractor on double click and open history dialog', () => {
    const contractor = createMockUser({ id: 42 });
    component.onRowDblclick(contractor);
    expect(router.navigate).toHaveBeenCalledWith(['/changePerson', 42]);

    component.showUserHistory({}, contractor);
    expect(component.displayUserHistoryDialog).toBeTrue();
    expect(component.selectedUser).toEqual(contractor);
  });
});
