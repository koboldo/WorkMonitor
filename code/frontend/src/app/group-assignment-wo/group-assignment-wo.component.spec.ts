import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { GroupAssignmentWoComponent } from './group-assignment-wo.component';
import {
  AlertService,
  ToolsService,
  UserService,
  WOService,
  WorkTypeService
} from '../_services/index';
import { SearchUser } from '../_models/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import {
  createAlertServiceSpy,
  createMockOrder,
  createMockUser,
  createToolsServiceSpy,
  createUserServiceSpy,
  createWOServiceSpy,
  createWorkTypeServiceSpy
} from '../_testing/service-mocks';

describe('GroupAssignmentWoComponent', () => {
  let component: GroupAssignmentWoComponent;
  let fixture: ComponentFixture<GroupAssignmentWoComponent>;
  let userServiceSpy: jasmine.SpyObj<UserService>;
  let woServiceSpy: jasmine.SpyObj<WOService>;
  let alertServiceSpy: jasmine.SpyObj<AlertService>;
  let parentSpy: any;

  beforeEach(waitForAsync(() => {
    userServiceSpy = createUserServiceSpy();
    woServiceSpy = createWOServiceSpy();
    alertServiceSpy = createAlertServiceSpy();
    parentSpy = jasmine.createSpyObj('WoComponent', ['refresh']);

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [GroupAssignmentWoComponent],
      providers: [
        { provide: ToolsService, useValue: createToolsServiceSpy() },
        { provide: WorkTypeService, useValue: createWorkTypeServiceSpy() },
        { provide: UserService, useValue: userServiceSpy },
        { provide: AlertService, useValue: alertServiceSpy },
        { provide: WOService, useValue: woServiceSpy }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GroupAssignmentWoComponent);
    component = fixture.componentInstance;
    component.parent = parentSpy;
    fixture.detectChanges();
  });

  it('should create and filter only unassigned OP orders from listToDisplay', () => {
    expect(component).toBeTruthy();
    const openUnassigned = createMockOrder({ id: 1, workNo: 'WO-1', statusCode: 'OP' });
    const assigned = createMockOrder({ id: 2, workNo: 'WO-2', statusCode: 'AS', assignee: ['a@b.pl'] });

    component.listToDisplay = [openUnassigned, assigned];
    expect(component.copyOrdersToAssign.length).toBe(1);
    expect(component.copyOrdersToAssign[0].id).toBe(1);
  });

  it('should assign selected orders and emit closeModalEvent', () => {
    const engineer = createMockUser({ id: 3, email: 'eng@example.com' });
    const order = createMockOrder({ id: 1, workNo: 'WO-1', typeCode: '1.1', statusCode: 'OP' });
    component.assignedEngineer = new SearchUser('Jan Kowalski', engineer);
    component.selectedOrders = [order];
    userServiceSpy.assignWorkOrder.and.returnValue(of({}));
    woServiceSpy.updateOrder.and.returnValue(of(order));

    spyOn(component.closeModalEvent, 'emit');
    component.assignOrders();

    expect(userServiceSpy.assignWorkOrder).toHaveBeenCalledWith(engineer, order, true);
    expect(woServiceSpy.updateOrder).toHaveBeenCalled();
    expect(alertServiceSpy.success).toHaveBeenCalled();
    expect(parentSpy.refresh).toHaveBeenCalled();
    expect(component.closeModalEvent.emit).toHaveBeenCalledWith(false);
  });
});
