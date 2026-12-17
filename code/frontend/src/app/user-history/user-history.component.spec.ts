import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { UserHistoryComponent } from './user-history.component';
import { AuthenticationService, ToolsService, UserService } from '../_services/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import {
  createAuthServiceMock,
  createMockUser,
  createToolsServiceSpy,
  createUserServiceSpy
} from '../_testing/service-mocks';

describe('UserHistoryComponent', () => {
  let component: UserHistoryComponent;
  let fixture: ComponentFixture<UserHistoryComponent>;
  let userServiceSpy: jasmine.SpyObj<UserService>;

  beforeEach(waitForAsync(() => {
    userServiceSpy = createUserServiceSpy();

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [UserHistoryComponent],
      providers: [
        { provide: ToolsService, useValue: createToolsServiceSpy() },
        { provide: AuthenticationService, useValue: createAuthServiceMock().spy },
        { provide: UserService, useValue: userServiceSpy }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UserHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and configure columns', () => {
    expect(component).toBeTruthy();
    expect(component.cols.length).toBeGreaterThan(0);
  });

  it('should load history and append current user record with modifier link', () => {
    const modifier = createMockUser({ id: 99, firstName: 'Admin' });
    const historical = createMockUser({ id: 5, modifiedBy: 99 });
    const current = createMockUser({ id: 5, modifiedBy: 99 });
    userServiceSpy.getHistoryById.and.returnValue(of([historical]));

    component.staff = [modifier];
    component.selectedUser = current;
    fixture.detectChanges();

    expect(userServiceSpy.getHistoryById).toHaveBeenCalledWith(5);
    expect(component.userHistory.length).toBe(2);
    expect(component.userHistory[1].histCreationDate).toBe(component.CURRENT_EOF);
    expect(component.userHistory[0].modifiedByUser).toEqual(modifier);
  });
});
